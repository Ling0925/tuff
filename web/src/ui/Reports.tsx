import type { Report, ReportPerson, ReportTask } from '@tracker/shared-schema'
import { useEffect, useRef, useState } from 'react'
import { ahead, known, reportsReads, whenRead } from '../data/ahead.js'
import { api } from '../data/api.js'
import { today as todayHere } from '../data/calendar.js'
import { numbered, REPORT_LENSES, type ReportLens } from '../data/route.js'
import { PLACES } from '../data/words.js'
import { REPORTS as W } from '../words/reports.js'
import { Icon } from './glyphs.jsx'
import { Avatar, Dot, EmptyState, Hairline, PageTitle, Panel, ProjectChip, Segments, useListKeys } from './kit.jsx'
import { short } from './MyTasks.jsx'
import { readPerson } from './Stats.jsx'
import { near, seen, taskReady } from './TaskDetail.jsx'

/** A face the screen can draw: who is in the workspace, from the shell. */
type Face = { actor_id: string; name: string; avatar_url?: string | null | undefined }

/** What a lens reads — the first page of it, kept for the next visit. */
export const lensPath = (lens: ReportLens, who?: string): string => reportsReads(lens, who)[0]!

/**
 * Reports — the open work of everybody across every project, by four lenses
 * of one answer.
 *
 * The design's "one screen with a switchable view, not four sections of
 * reporting": People counts what is open and overdue on each person, with
 * the work nobody has as its own row; Overdue, Upcoming and Unassigned are
 * the tasks themselves, across every project, by due date. Every number
 * leads somewhere — a person to their page, their overdue count to the
 * Overdue list narrowed to them, a task to the task.
 *
 * A sum of what the reader can already open: the server reads as them.
 */
export function Reports({
  lens,
  who,
  people,
  everywhere,
  onLens,
  onPerson,
  onTask,
}: {
  lens: ReportLens
  /** One person's, on Overdue and Upcoming — from the address. */
  who?: string | undefined
  /** Everybody in the workspace, for their faces. */
  people: readonly Face[]
  /** Whether the reader sees every project — the owner. Anybody else reads
      a slice, and the screen says so. */
  everywhere: boolean
  onLens: (lens: ReportLens, who?: string) => void
  onPerson: (actorId: string) => void
  onTask: (projectId: string, taskId: string) => void
}) {
  const path = lensPath(lens, who)
  /*
   * What the address asks, drawn from the last answer to it and replaced in
   * place by the fresh one: a screen opens on what it showed last. Decided
   * while drawing, by the path — the answer kept in state belongs to the
   * path it was read for, and a lens drawn in the frame before its fresh
   * answer lands draws the kept one, never the lens it came from or nothing.
   */
  const [fresh, setFresh] = useState<{ path: string; report: Report } | null>(null)
  const answer = fresh?.path === path ? fresh.report : known<Report>(path)
  /* Pages after the first, read by Load more — this lens's only. */
  const [more, setMore] = useState<{ path: string; tasks: ReportTask[]; next: string | null } | null>(null)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    void ahead<Report>(path, true)
      .then((r) => {
        if (!live) return
        numbered(r.tasks ?? [], undefined, 'task')
        for (const t of r.tasks ?? []) seen(t)
        setFresh({ path, report: r })
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [path])

  /* And the other lenses read ahead as the screen opens, so a press on one
     draws it whole. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: once per visit to the screen, not on every lens
  useEffect(() => {
    for (const l of REPORT_LENSES) if (l !== lens) void ahead(lensPath(l)).catch(() => {})
  }, [])

  /*
   * A lens is changed when it can be drawn: the press waits for its read —
   * up to 400 ms, and usually not at all, since it was read ahead — with
   * this one still on the screen. The last press is the one that goes.
   */
  const going = useRef<string | null>(null)
  const go = (next: ReportLens, nextWho?: string) => {
    const p = lensPath(next, nextWho)
    going.current = p
    void whenRead([p]).then(() => {
      if (going.current !== p) return
      going.current = null
      onLens(next, nextWho)
    })
  }
  useEffect(
    () => () => {
      going.current = null
    },
    [],
  )

  const faces = new Map(people.map((p) => [p.actor_id, p]))
  const nameOf = (id: string) => faces.get(id)?.name ?? answer?.people?.find((p) => p.actor_id === id)?.name ?? ''

  const tasks = answer?.view === lens && answer.tasks ? [...answer.tasks, ...(more?.path === path ? more.tasks : [])] : []
  const next = more?.path === path ? more.next : (answer?.next_cursor ?? null)
  /* A page that did not come is said under the list, which keeps what it
     showed; the button stays, to try again. */
  const loadMore = async () => {
    if (!next || loading) return
    setLoading(true)
    setFailed(null)
    try {
      const page = await api<Report>(`${path}${path.includes('?') ? '&' : '?'}cursor=${encodeURIComponent(next)}`)
      numbered(page.tasks ?? [], undefined, 'task')
      for (const t of page.tasks ?? []) seen(t)
      setMore((m) => ({ path, tasks: [...(m?.path === path ? m.tasks : []), ...(page.tasks ?? [])], next: page.next_cursor ?? null }))
    } catch {
      setFailed(path)
    } finally {
      setLoading(false)
    }
  }

  /* The people, and the work nobody has at their foot. */
  type Line = { kind: 'person'; person: ReportPerson } | { kind: 'nobody'; open: number; overdue: number }
  const lines: Line[] =
    lens === 'people' && answer?.people
      ? [
          ...answer.people.map((person) => ({ kind: 'person' as const, person })),
          { kind: 'nobody' as const, open: answer.unassigned?.open ?? 0, overdue: answer.unassigned?.overdue ?? 0 },
        ]
      : []

  /* Opened when it can be drawn, as My Tasks opens one. */
  const opening = useRef<string | null>(null)
  const openTask = (t: ReportTask) => {
    if (opening.current === t.id) return
    opening.current = t.id
    void taskReady(t.id).then(() => {
      if (opening.current !== t.id) return
      opening.current = null
      onTask(t.project_id, t.id)
    })
  }
  useEffect(
    () => () => {
      opening.current = null
    },
    [],
  )
  const openLine = (l: Line) => (l.kind === 'person' ? onPerson(l.person.actor_id) : go('unassigned'))

  const people_ = useListKeys(lens === 'people' ? lines : [], openLine)
  const list_ = useListKeys(lens === 'people' ? [] : tasks, openTask)
  const at = lens === 'people' ? people_.at : list_.at
  const setAt = lens === 'people' ? people_.setAt : list_.setAt
  useEffect(() => {
    if (lens === 'people') return
    const t = at >= 0 ? tasks[at] : undefined
    if (t) near(t.id)
  }, [at, tasks, lens])

  const day = todayHere()
  const empty =
    lens === 'overdue'
      ? { title: W.noneOverdue, body: W.noneOverdueBody }
      : lens === 'upcoming'
        ? { title: W.noneUpcoming, body: W.noneUpcomingBody }
        : { title: W.noneUnassigned, body: W.noneUnassignedBody }

  return (
    <div className="flex h-full flex-col">
      <div
        data-reports
        data-reads-down
        data-steady
        data-foot
        className="min-h-0 flex-1 overflow-y-auto px-[var(--gutter)] pt-7 pb-6 max-sm:pt-3"
        onPointerLeave={() => setAt(-1)}
      >
        <div className="mx-auto w-full max-w-[800px]">
          {/* The same word the column says to get here. */}
          <PageTitle>{PLACES.reports}</PageTitle>
          <div className="flex items-center gap-3 overflow-x-auto pt-5 [scrollbar-width:none] max-sm:pt-0">
            <Segments items={REPORT_LENSES.map((l) => ({ key: l, label: W[l], testId: `lens-${l}` }))} value={lens} onPick={(l) => go(l)} />
          </div>
          {!everywhere && (
            /* A slice, and it says so: a colleague at 0 here may be busy on
               a project this reader is not on. */
            <p data-reports-slice className="pt-3 text-sm text-ink-3">
              {W.onlyYours}
            </p>
          )}
        </div>

        <div data-reports-list={who ? `${lens}:${who}` : lens} className="mx-auto max-w-[800px] pt-5">
          {lens === 'people' && answer?.people && (
            <>
              {/* The two numbers' names, over their columns. */}
              <div aria-hidden className="flex h-8 items-center justify-end pr-4 text-sm text-ink-3">
                <span className="w-[72px] text-right">{W.open}</span>
                <span className="w-[72px] text-right">{W.overdue}</span>
              </div>
              <Panel also="[data-lit]">
                {lines.map((l, i) => {
                  const id = l.kind === 'person' ? l.person.actor_id : 'nobody'
                  const name = l.kind === 'person' ? (faces.get(id)?.name ?? l.person.name) : W.unassigned
                  const open = l.kind === 'person' ? l.person.open : l.open
                  const overdue = l.kind === 'person' ? l.person.overdue : l.overdue
                  return (
                    <div key={id} className="contents">
                      {i > 0 && <Hairline inset={56} away={at === i || at === i - 1} />}
                      <div
                        data-report-person={l.kind === 'person' ? id : undefined}
                        data-report-nobody={l.kind === 'nobody' ? '' : undefined}
                        data-row
                        data-selected={i === at || undefined}
                        data-lit={i === at ? '' : undefined}
                        onPointerEnter={() => {
                          setAt(i)
                          /* Their page, read on the way to it. */
                          if (l.kind === 'person') void readPerson(id).catch(() => {})
                        }}
                        onClick={(e) => {
                          if ((e.target as Element).closest('button')) return
                          openLine(l)
                        }}
                        className="flex items-center gap-3 py-3 pr-4"
                        style={{ paddingLeft: 16 }}
                      >
                        <span className="flex size-6 shrink-0 items-center justify-center">
                          {l.kind === 'person' ? (
                            <Avatar name={name} id={id} url={faces.get(id)?.avatar_url ?? null} size={24} on="var(--panel)" />
                          ) : (
                            <span
                              className="flex size-6 items-center justify-center rounded-full text-ink-3"
                              style={{ background: 'var(--track)' }}
                            >
                              <Icon name="person" size={14} />
                            </span>
                          )}
                        </span>
                        <button
                          data-open-line
                          onClick={() => openLine(l)}
                          className="min-w-px flex-1 truncate text-left text-base text-ink"
                          style={{ letterSpacing: 'var(--track-body)' }}
                        >
                          {name}
                        </button>
                        <span
                          data-open={open}
                          aria-label={W.openCount(open)}
                          className="w-[72px] shrink-0 text-right text-base tabular-nums"
                          style={{ color: open ? 'var(--ink)' : 'var(--ink-3)' }}
                        >
                          {open}
                        </span>
                        <span className="flex w-[72px] shrink-0 justify-end">
                          {overdue > 0 ? (
                            /* The one number here that is a problem, and the
                               way to what it counts. */
                            <button
                              data-overdue={overdue}
                              aria-label={
                                l.kind === 'person'
                                  ? `${W.overdueCount(overdue)} · ${W.showOverdue(name)}`
                                  : `${W.overdueCount(overdue)} · ${W.unassigned}`
                              }
                              onClick={() => (l.kind === 'person' ? go('overdue', id) : go('unassigned'))}
                              className="-mr-2 rounded-[var(--r-row)] px-2 text-base tabular-nums mouse:hover:bg-[var(--hover)]"
                              style={{ color: 'var(--due)' }}
                            >
                              {overdue}
                            </button>
                          ) : (
                            <span data-overdue={0} aria-label={W.overdueCount(0)} className="text-base tabular-nums text-ink-3">
                              0
                            </span>
                          )}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </Panel>
            </>
          )}

          {lens !== 'people' && answer?.view === lens && (
            <>
              {who && (
                /* Narrowed to one person, said, and undone in one press. */
                <div className="flex pb-4">
                  <button
                    data-report-who={who}
                    onClick={() => go(lens)}
                    title={W.showEveryone}
                    className="flex h-8 items-center gap-2 rounded-full pr-2 pl-1 text-base text-ink mouse:hover:bg-[var(--hover)]"
                    style={{ background: 'var(--track)' }}
                  >
                    <Avatar name={nameOf(who)} id={who} url={faces.get(who)?.avatar_url ?? null} size={24} on="var(--track)" />
                    <span>{W.assignedTo(nameOf(who))}</span>
                    <span className="flex text-ink-3" aria-label={W.showEveryone}>
                      <Icon name="close" size={14} />
                    </span>
                  </button>
                </div>
              )}
              {tasks.length === 0 &&
                (who ? (
                  <EmptyState art="inbox" title={W.noneForThem(nameOf(who))} />
                ) : (
                  <EmptyState art="inbox" title={empty.title}>
                    {empty.body}
                  </EmptyState>
                ))}
              <Panel also="[data-lit]">
                {tasks.map((t, i) => (
                  <div key={t.id} className="contents">
                    {i > 0 && <Hairline away={at === i || at === i - 1} />}
                    <div
                      data-report-task={t.id}
                      data-row
                      data-selected={i === at || undefined}
                      data-lit={i === at ? '' : undefined}
                      onPointerEnter={() => {
                        setAt(i)
                        near(t.id)
                      }}
                      onPointerDown={() => near(t.id)}
                      onClick={(e) => {
                        if ((e.target as Element).closest('button,a')) return
                        openTask(t)
                      }}
                      /* The row My Tasks draws, to the pixel, with who has it
                         where My Tasks needs no column for it. */
                      className="flex items-center gap-3 py-3 pr-4"
                      style={{ paddingLeft: 16 }}
                    >
                      <span className="flex size-5 shrink-0 items-center justify-center">
                        <Dot icon={t.icon ?? null} color={t.color} />
                      </span>
                      <button
                        data-open-task
                        onClick={() => openTask(t)}
                        className="flex min-w-px flex-1 flex-col text-left text-base text-ink"
                        style={{ letterSpacing: 'var(--track-body)' }}
                      >
                        <span className="truncate">{t.title}</span>
                        <span className="truncate text-xs text-ink-3 sm:hidden">
                          {t.project_key}-{t.number} · {t.project_name}
                        </span>
                      </button>
                      <span data-id className="w-[72px] shrink-0 font-mono text-sm text-ink-3 max-sm:hidden">
                        {t.project_key}-{t.number}
                      </span>
                      {lens !== 'unassigned' && (
                        /* Who has it — the question this screen is asked. */
                        <span className="flex w-[56px] shrink-0 items-center justify-end">
                          {t.assignee_ids.slice(0, 3).map((a, n) => (
                            <span key={a} className="flex" style={{ marginLeft: n ? -8 : 0 }} title={nameOf(a)}>
                              <Avatar name={nameOf(a)} id={a} url={faces.get(a)?.avatar_url ?? null} size={20} on="var(--panel)" />
                            </span>
                          ))}
                        </span>
                      )}
                      <span className="flex h-5 w-[104px] shrink-0 items-center justify-end max-sm:w-auto">
                        {t.due_on && (
                          <span
                            data-due={t.due_on}
                            className="flex items-center gap-1 whitespace-nowrap text-base tabular-nums"
                            style={{ color: t.due_on <= day ? 'var(--due)' : 'var(--ink-3)' }}
                          >
                            <Icon name="cal" size={14} />
                            {short(t.due_on)}
                          </span>
                        )}
                      </span>
                      <span className="flex w-auto shrink-0 items-center overflow-hidden max-sm:hidden sm:w-[148px]">
                        <ProjectChip id={t.project_id} name={t.project_name} />
                      </span>
                    </div>
                  </div>
                ))}
              </Panel>
              {next && (
                <div className="flex flex-col items-center gap-2 pt-4">
                  {failed === path && (
                    <p data-load-failed role="status" className="text-sm text-ink-3">
                      {W.loadFailed}
                    </p>
                  )}
                  <button
                    data-load-more
                    onClick={() => void loadMore()}
                    disabled={loading}
                    className="h-8 rounded-full px-4 text-base text-ink-2 mouse:hover:bg-[var(--hover)]"
                  >
                    {W.loadMore}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
