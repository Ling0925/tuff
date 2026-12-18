import { useEffect, useMemo, useState } from 'react'
import type { EventInList, ProjectHome as Home } from '@tracker/shared-schema'
import { unlessOffline } from '../../data/api.js'
import { ahead, known, whenRead } from '../../data/ahead.js'
import { daysAfter, today } from '../../data/calendar.js'
import { drawnOf } from '../../data/events.js'
import { homePath } from '../../data/home.js'
import { goTo, numbered } from '../../data/route.js'
import { LABEL, TOOL_ICON, toolsOf } from '../../data/tools.js'
import { useWeek, weekOrder, isoDayOf, leadOf } from '../../data/week.js'
import { monthName, weekday } from '../../data/words.js'
import { PROJECT_SAID as W } from '../../words/project.js'
import { ago } from '../chat/messageRow.jsx'
import { Icon, type IconName } from '../glyphs.jsx'
import type { ProjectProps } from '../Project.jsx'
import { Avatar, Dot, DocMark, PageTitle, Toolbar, folderColor, writtenDay } from '../kit.jsx'

/**
 * A project's home.
 *
 * A card for each tool the project has on, in the project's own order: the
 * head of a card opens its tool, and a row in it opens the thing it names
 * at its own address. One read answers every card (`GET
 * /api/projects/:id/home`), asked ahead when the pointer is on the
 * project's row and kept on the device, so the page opens whole on what it
 * showed last and the server's answer replaces it in place. Each card's
 * body has a height of its own whatever it holds, so nothing under it
 * moves when an answer lands.
 */

type HomeFile = NonNullable<Home['files']>[number]
type Project = ProjectProps['project']
type Navigate = (to: { tool?: string; objectId?: string | null; kind?: string | null }) => void

export function ProjectHome({
  project,
  canReadActivity,
  revision,
  onNavigate,
}: {
  project: Project
  canReadActivity: boolean
  /** Changes when the project says something in it changed: read again. */
  revision: number
  onNavigate: Navigate
}) {
  const path = homePath(project.id)
  const [home, setHome] = useState<Home | null>(() => known<Home>(path))
  /* Drawn once the answer is in hand or four hundred milliseconds have
     gone by, whichever comes first: a frame that fills a moment later is
     what "opens whole" rules out. */
  const [ready, setReady] = useState(() => known(path) !== null)
  useEffect(() => {
    let live = true
    setHome(known<Home>(path))
    if (known(path) === null) {
      setReady(false)
      void whenRead([path]).then(() => live && setReady(true))
    }
    return () => {
      live = false
    }
  }, [path])
  // biome-ignore lint/correctness/useExhaustiveDependencies: revision is the trigger: the cards are read again when the project says something changed
  useEffect(() => {
    let live = true
    ahead<Home>(path, true)
      .then((h) => {
        if (!live) return
        numberAll(h, project.id)
        setHome(h)
        setReady(true)
      })
      .catch(
        unlessOffline(() => {
          if (live) setReady(true)
        }),
      )
    return () => {
      live = false
    }
  }, [path, revision])

  const tools = toolsOf(project)
  const head = (
    <Toolbar>
      <span className="mr-auto flex min-w-px items-center gap-3">
        <PageTitle>{project.name}</PageTitle>
      </span>
      {home && home.faces.length > 0 && (
        <span className="flex shrink-0 items-center -space-x-1" data-testid="home-faces" title={W.activeLately}>
          {home.faces.map((f) => (
            <span
              key={f.id}
              className="flex size-6 shrink-0 items-center justify-center rounded-full"
              style={{ boxShadow: '0 0 0 2px var(--chrome)' }}
            >
              <Avatar name={f.name} id={f.id} url={f.avatar_url} size={24} />
            </span>
          ))}
        </span>
      )}
      {canReadActivity && (
        <button
          type="button"
          data-testid="home-activity"
          onClick={() => onNavigate({ tool: 'activity', objectId: null })}
          className="flex h-8 shrink-0 items-center gap-2 rounded-[var(--r-row)] px-3 text-base text-ink-2 transition-colors mouse:hover:bg-[var(--hover)] mouse:hover:text-ink"
        >
          <Icon name="history" size={16} />
          {W.viewActivity}
        </button>
      )}
    </Toolbar>
  )

  return (
    <div data-testid="project-home" className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto" data-foot>
      {head}
      {project.description && <p className="shrink-0 text-base text-ink-2">{project.description}</p>}
      {ready && (
        <div className="grid shrink-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {tools.map((t) => (
            <HomeCard key={t} tool={t} onOpen={() => onNavigate({ tool: t, objectId: null, kind: null })}>
              {t === 'tasks' && <TasksCard home={home} onNavigate={onNavigate} />}
              {t === 'messages' && <ChatCard home={home} onNavigate={onNavigate} />}
              {t === 'calendar' && <CalendarCard home={home} projectId={project.id} onNavigate={onNavigate} />}
              {t === 'files' && <FilesCard home={home} onNavigate={onNavigate} />}
              {t === 'posts' && <PostsCard home={home} onNavigate={onNavigate} />}
            </HomeCard>
          ))}
        </div>
      )}
    </div>
  )
}

/** Each kind's rows given their numbers, so the address a row opens reads as one. */
function numberAll(h: Home, projectId: string) {
  if (h.tasks) numbered(h.tasks.next, projectId, 'task')
  if (h.posts) numbered(h.posts, projectId, 'post')
  if (h.files) numbered(h.files, projectId, 'file')
  if (h.calendar) numbered(h.calendar.events, projectId, 'event')
}

/* ------------------------------------------------------------- a card */

/**
 * A card: flat, as every content surface is (`glass.md`), its head the
 * tool's own icon and name, and a body of one height whatever is in it.
 */
function HomeCard({ tool, onOpen, children }: { tool: string; onOpen: () => void; children: React.ReactNode }) {
  return (
    <section
      data-testid={`home-card-${tool}`}
      aria-label={LABEL[tool]}
      className="flex min-w-0 flex-col overflow-hidden border border-[var(--line)]"
      style={{ background: 'var(--card)', borderRadius: 'var(--r-card)' }}
    >
      <button
        type="button"
        data-testid={`home-card-head-${tool}`}
        onClick={onOpen}
        className="group flex h-12 shrink-0 items-center gap-2 px-4 text-left text-md font-medium text-ink transition-colors mouse:hover:bg-[var(--hover)]"
        style={{ letterSpacing: 'var(--track-body)' }}
      >
        <Icon name={TOOL_ICON[tool] ?? 'doc'} size={16} tone="quiet" />
        <span className="min-w-0 flex-1 truncate">{LABEL[tool]}</span>
        <Icon name="chevR" size={14} tone="quiet" className="opacity-0 transition-opacity mouse:group-hover:opacity-100" />
      </button>
      <div data-home-body className="flex h-[288px] flex-col overflow-hidden px-2 pb-2">
        {children}
      </div>
    </section>
  )
}

/** A row in a card: the whole line opens what it names. */
function Row({ onOpen, children, tall = false }: { onOpen: () => void; children: React.ReactNode; tall?: boolean }) {
  return (
    <button
      type="button"
      data-testid="home-row"
      onClick={onOpen}
      className={`flex w-full min-w-0 shrink-0 items-center gap-3 rounded-[var(--r-row)] px-2 text-left transition-colors mouse:hover:bg-[var(--hover)] ${tall ? 'py-2' : 'h-10'}`}
    >
      {children}
    </button>
  )
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="px-2 py-2 text-base text-ink-3">{children}</p>
}

/* ------------------------------------------------------------- the cards */

function TasksCard({ home, onNavigate }: { home: Home | null; onNavigate: Navigate }) {
  const part = home?.tasks
  if (!part) return null
  if (part.next.length === 0 && part.lists.every((l) => l.tasks === 0)) return <Empty>{W.homeNoTasks}</Empty>
  const listOf = new Map(part.lists.map((l) => [l.id, l]))
  const now = today()
  return (
    <>
      {part.next.map((t) => {
        const list = t.list_id ? listOf.get(t.list_id) : undefined
        return (
          <Row key={t.id} onOpen={() => onNavigate({ tool: 'tasks', objectId: t.id })}>
            <span className="flex size-5 shrink-0 items-center justify-center">
              <Dot icon={list?.icon ?? null} color={list?.color ?? null} />
            </span>
            <span className="min-w-0 flex-1 truncate text-base text-ink">{t.title}</span>
            {t.due_on && (
              <span className={`shrink-0 text-sm tabular-nums ${t.due_on < now ? 'text-danger' : 'text-ink-3'}`}>
                {writtenDay(t.due_on)}
              </span>
            )}
          </Row>
        )
      })}
      {part.lists.length > 0 && (
        <div className="mt-auto flex max-h-[64px] flex-wrap gap-2 overflow-hidden border-t border-[var(--line)] px-2 pt-3">
          {part.lists.map((l) => (
            <button
              key={l.id}
              type="button"
              data-testid="home-list"
              onClick={() => onNavigate({ tool: 'tasks', objectId: null })}
              className="flex h-6 min-w-0 max-w-full items-center gap-1 rounded-[var(--r-row)] px-2 text-sm text-ink-2 transition-colors mouse:hover:bg-[var(--hover)]"
            >
              <span className="min-w-0 truncate">{l.name}</span>
              <span className="shrink-0 tabular-nums text-ink-3">{l.tasks}</span>
            </button>
          ))}
        </div>
      )}
    </>
  )
}

function ChatCard({ home, onNavigate }: { home: Home | null; onNavigate: Navigate }) {
  const part = home?.messages
  if (!part) return null
  const room = part.room
  if (!room || part.messages.length === 0) return <Empty>{W.homeNoMessages}</Empty>
  /* Oldest at the top, as a room reads: the newest line is the last. */
  const lines = [...part.messages].reverse()
  return (
    <div className="mt-auto flex flex-col">
      {lines.map((m) => (
        <Row
          key={m.id}
          tall
          onOpen={() => (room ? goTo({ view: 'chat', roomId: room.id, messageId: m.id }) : onNavigate({ tool: 'messages' }))}
        >
          <Avatar
            name={m.author_name ?? ''}
            {...(m.author_id ? { id: m.author_id } : {})}
            url={m.author_avatar_url}
            size={24}
            on="var(--card)"
          />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="flex min-w-0 items-baseline gap-2">
              <span className="min-w-0 truncate text-sm font-medium text-ink">{m.author_name ?? ''}</span>
              <span className="shrink-0 text-sm text-ink-3">{ago(m.created_at)}</span>
            </span>
            <span className="min-w-0 truncate text-base text-ink-2">{m.excerpt ?? W.homeAttachment}</span>
          </span>
        </Row>
      ))}
    </div>
  )
}

function CalendarCard({ home, projectId, onNavigate }: { home: Home | null; projectId: string; onNavigate: Navigate }) {
  const week = useWeek(projectId)
  const now = today()
  const part = home?.calendar
  /* The days with something on them: open tasks due, and every day an
     event is drawn across. */
  const { marked, next } = useMemo(() => {
    const marked = new Set<string>(part?.due.map((d) => d.day) ?? [])
    const coming: { event: EventInList; first: string; time: string | null; key: string }[] = []
    for (const e of part?.events ?? [])
      for (const o of e.occurrences) {
        const d = drawnOf(e, o)
        if (!d) continue
        for (let day = d.first; day <= d.last; day = daysAfter(day, 1)) marked.add(day)
        if (d.last >= now) coming.push({ event: e, first: d.first < now ? now : d.first, time: d.time, key: d.key })
      }
    coming.sort((a, b) => (a.first === b.first ? (a.time ?? '').localeCompare(b.time ?? '') : a.first < b.first ? -1 : 1))
    return { marked, next: coming.slice(0, 3) }
  }, [part, now])
  if (!part) return null

  const first = `${now.slice(0, 8)}01`
  const [y, m] = [Number(now.slice(0, 4)), Number(now.slice(5, 7))]
  const lead = leadOf(isoDayOf(new Date(y, m - 1, 1)), week.starts)
  const length = new Date(y, m, 0).getDate()
  const cells = Array.from({ length: Math.ceil((lead + length) / 7) * 7 }, (_, i) => i - lead)
  const order = weekOrder(week.starts)
  /* A Monday — 2024-01-01 was one — and the days after it, for each weekday's letter. */
  const letter = (iso: number) => weekday(new Date(2024, 0, iso), 'narrow')

  return (
    <div className="flex h-full flex-col gap-2 px-2">
      <div className="flex h-6 shrink-0 items-center text-sm font-medium text-ink-2">{monthName(new Date(y, m - 1, 1))}</div>
      <div className="grid shrink-0 grid-cols-7" role="grid" aria-label={monthName(new Date(y, m - 1, 1))}>
        {order.map((iso) => (
          <span key={iso} className="flex h-6 items-center justify-center text-xs text-ink-3">
            {letter(iso)}
          </span>
        ))}
        {cells.map((n) => {
          if (n < 0 || n >= length) return <span key={n} className="h-6" />
          const day = daysAfter(first, n)
          const on = day === now
          return (
            <button
              key={n}
              type="button"
              data-home-day={day}
              onClick={() => onNavigate({ tool: 'calendar', objectId: null })}
              className={`relative flex h-6 items-center justify-center rounded-full text-sm tabular-nums transition-colors mouse:hover:bg-[var(--hover)] ${on ? 'font-medium text-accent' : 'text-ink-2'}`}
            >
              {n + 1}
              {marked.has(day) && (
                <span aria-hidden className="absolute bottom-0 left-1/2 size-1 -translate-x-1/2 rounded-full bg-[var(--accent)]" />
              )}
            </button>
          )
        })}
      </div>
      <div className="-mx-2 mt-auto flex flex-col">
        {next.length === 0 ? (
          <Empty>{W.homeNoEvents}</Empty>
        ) : (
          next.map((n) => (
            <Row key={n.key} onOpen={() => onNavigate({ tool: 'events', objectId: n.event.id })}>
              <span className="w-16 shrink-0 text-sm tabular-nums text-ink-3">{writtenDay(n.first)}</span>
              <span className="min-w-0 flex-1 truncate text-base text-ink">{n.event.title}</span>
              {n.time && <span className="shrink-0 text-sm tabular-nums text-ink-3">{n.time}</span>}
            </Row>
          ))
        )}
      </div>
    </div>
  )
}

/** A file's mark on its row: a folder's, a document's own, or what kind of upload it is. */
function FileMark({ f }: { f: HomeFile }) {
  if (f.kind === 'document') return <DocMark icon={f.mark_icon} tint={f.mark_tint} size={24} />
  const glyph: IconName =
    f.kind === 'folder' ? 'folder' : f.kind === 'link' ? 'link' : f.content_type?.startsWith('image/') ? 'image' : 'upload'
  return (
    <span
      className="flex size-6 shrink-0 items-center justify-center"
      style={f.kind === 'folder' ? { color: folderColor(f.mark_tint) } : undefined}
    >
      <Icon name={glyph} size={18} {...(f.kind === 'folder' ? {} : { tone: 'quiet' as const })} />
    </span>
  )
}

function FilesCard({ home, onNavigate }: { home: Home | null; onNavigate: Navigate }) {
  const part = home?.files
  if (!part) return null
  if (part.length === 0) return <Empty>{W.homeNoFiles}</Empty>
  return (
    <>
      {part.map((f) => (
        <Row
          key={f.id}
          onOpen={() =>
            f.kind === 'folder' && f.number
              ? onNavigate({ tool: 'files', objectId: null, kind: `folder:${f.number}` })
              : onNavigate({ tool: 'files', objectId: f.id })
          }
        >
          <FileMark f={f} />
          <span className="min-w-0 flex-1 truncate text-base text-ink">{f.name}</span>
          <span className="shrink-0 text-sm text-ink-3">{ago(f.updated_at)}</span>
        </Row>
      ))}
    </>
  )
}

function PostsCard({ home, onNavigate }: { home: Home | null; onNavigate: Navigate }) {
  const part = home?.posts
  if (!part) return null
  if (part.length === 0) return <Empty>{W.homeNoPosts}</Empty>
  return (
    <>
      {part.map((p) => (
        <Row key={p.id} tall onOpen={() => onNavigate({ tool: 'posts', objectId: p.id })}>
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="min-w-0 truncate text-base font-medium text-ink">{p.title}</span>
            {p.excerpt && <span className="line-clamp-2 text-sm text-ink-2">{p.excerpt}</span>}
            <span className="flex min-w-0 items-center gap-2 text-sm text-ink-3">
              <Avatar
                name={p.author_name ?? ''}
                {...(p.author_id ? { id: p.author_id } : {})}
                url={p.author_avatar_url}
                size={16}
                on="var(--card)"
              />
              <span className="min-w-0 truncate">{p.author_name ?? ''}</span>
              <span className="shrink-0">{ago(p.created_at)}</span>
            </span>
          </span>
        </Row>
      ))}
    </>
  )
}
