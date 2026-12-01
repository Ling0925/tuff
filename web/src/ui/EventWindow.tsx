import { useEffect, useMemo, useRef, useState } from 'react'
import { type Repeat, eventLinkOk, momentAt, wallClock } from '@tracker/shared-schema'
import { api } from '../data/api.js'
import { daysAfter, today } from '../data/calendar.js'
import { keptEvent, readEvent, type EventInDetail } from '../data/events.js'
import { offerUndo } from '../data/undo.js'
import { MORE } from '../data/words.js'
import { myZone } from '../data/zone.js'
import { EVENTS } from '../words/events.js'
import { zones } from './account/sessions.jsx'
import { Icon } from './glyphs.jsx'
import { Avatar, Button, DateButton, RepeatMark, Switch, WhoPick, usePhone, writtenDay } from './kit.jsx'
import { type Made, type What, Where, Writing, useOffered, useProjects } from './New.jsx'
import { ProjectMark, markOf } from './icons.jsx'
import { Fact } from './TaskDetail.jsx'

/**
 * An event's window.
 *
 * The new-task window's shape (`New.tsx`, `Writing`): the place at the head,
 * the name as tall as it says, the facts under it with their own controls,
 * and the notes in the editor a task's description has, files and all.
 * Basecamp's new event window is the model, without its *Circle event* and
 * *Private to our team*: a name, a start and an end — dates, and times
 * unless it is all day — in its zone, who it is for, where to join, how it
 * repeats, and notes. The same window opens an event to read and change it,
 * with Save and Delete in place of Add event.
 */

/** What the window holds while it is written. */
export type EventDraft = {
  title: string
  doc?: unknown
  sending?: boolean
  allDay: boolean
  startDay: string
  startTime: string
  endDay: string
  endTime: string
  zone: string
  people: string[]
  link: string
  repeat: Repeat | null
}

type Asked = Extract<What, { kind: 'event' }>

/** The hour after this one, for a new event: `10:00` at ten past nine. */
function nextHour(): string {
  const h = (new Date().getHours() + 1) % 24
  return `${String(h).padStart(2, '0')}:00`
}
const plusHour = (time: string) => `${String((Number(time.slice(0, 2)) + 1) % 24).padStart(2, '0')}${time.slice(2)}`

/** A draft from what was asked: the event opened, or the days drawn. */
function draftOf(asked: Asked, title: string, me: string | null): EventDraft {
  const e = asked.event
  if (e) {
    const zone = e.time_zone
    const a = e.starts_at ? wallClock(e.starts_at, zone) : null
    const b = e.ends_at ? wallClock(e.ends_at, zone) : null
    return {
      title: e.title,
      doc: e.body ?? undefined,
      allDay: e.all_day,
      startDay: e.all_day ? (e.starts_on ?? today()) : (a?.day ?? today()),
      startTime: a?.time ?? '09:00',
      endDay: e.all_day ? (e.ends_on ?? e.starts_on ?? today()) : (b?.day ?? today()),
      endTime: b?.time ?? '10:00',
      zone,
      people: e.participant_ids,
      link: e.link ?? '',
      repeat: e.repeat ?? null,
    }
  }
  const first = asked.starts ?? today()
  const last = asked.due ?? first
  const start = nextHour()
  return {
    title,
    allDay: last > first,
    startDay: first,
    startTime: start,
    endDay: last,
    endTime: plusHour(start),
    zone: myZone(),
    people: me ? [me] : [],
    link: '',
    repeat: null,
  }
}

/** What the server is sent, or why not. */
function sendable(d: EventDraft): { body: Record<string, unknown> } | { refused: string } {
  const link = d.link.trim()
  if (link && !eventLinkOk(link)) return { refused: EVENTS.badLink }
  const base = {
    title: d.title.trim(),
    all_day: d.allDay,
    time_zone: d.zone,
    participant_ids: d.people,
    link: link || null,
    repeat: d.repeat,
    ...(d.doc ? { body: d.doc } : {}),
  }
  if (d.allDay) {
    if (d.endDay < d.startDay) return { refused: EVENTS.endBeforeStart }
    return { body: { ...base, starts_on: d.startDay, ends_on: d.endDay, starts_at: null, ends_at: null } }
  }
  const a = momentAt(d.startDay, d.startTime, d.zone)
  const b = momentAt(d.endDay, d.endTime, d.zone)
  if (b < a) return { refused: EVENTS.endBeforeStart }
  return { body: { ...base, starts_at: a.toISOString(), ends_at: b.toISOString(), starts_on: null, ends_on: null } }
}

/** Days apart, `b - a`. */
const between = (a: string, b: string) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86_400_000)

export function EventMaker({
  what,
  title,
  onTitle,
  tabs,
  onClose,
  onMade,
}: {
  what: Asked
  /** The name typed so far under the Task tab, carried over. */
  title: string
  onTitle?: ((title: string) => void) | undefined
  tabs: React.ReactNode
  onClose: () => void
  onMade: (made: Made) => Promise<void> | void
}) {
  const projectId = what.projectId
  const chips = usePhone()
  const projects = useProjects()
  const { people } = useOffered(projectId)
  const me = what.me ?? null
  const existing = what.event
  const [d, setD] = useState<EventDraft>(() => draftOf(what, title, me))
  /* The notes, read whole when the event was opened from the calendar with
     what its row carried: the window was drawn at once, and its words land
     in place. */
  const [notesAt, setNotesAt] = useState(existing?.body !== undefined ? 'read' : 'waiting')
  useEffect(() => {
    if (!existing || existing.body !== undefined) return
    let live = true
    void readEvent(existing.id)
      .then((e) => {
        if (!live) return
        setD((was) => ({ ...was, doc: e.body ?? undefined }))
        setNotesAt('read')
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [existing])
  const set = (part: Partial<EventDraft>) => {
    setD((was) => ({ ...was, ...part }))
    if (part.title !== undefined) onTitle?.(part.title)
  }
  const mayEdit = !existing || existing.may_edit
  const [busy, setBusy] = useState(false)
  const [said, setSaid] = useState<string | null>(null)
  const sent = sendable(d)
  const ready = Boolean(d.title.trim()) && !('refused' in sent) && !d.sending && mayEdit

  const submit = async (draft: EventDraft) => {
    const out = sendable(draft)
    if (!draft.title.trim() || busy || !mayEdit) return
    if ('refused' in out) return setSaid(out.refused)
    setBusy(true)
    setSaid(null)
    try {
      if (existing) {
        await api(`/events/${existing.id}`, { method: 'PATCH', body: JSON.stringify(out.body) })
        onClose()
        void Promise.resolve(onMade({ id: existing.id, projectId })).catch(() => {})
      } else {
        const made = await api<{ id: string; number: number }>(`/projects/${projectId}/events`, {
          method: 'POST',
          body: JSON.stringify(out.body),
        })
        onClose()
        void Promise.resolve(onMade({ id: made.id, projectId })).catch(() => {})
      }
    } catch (e) {
      setSaid((e as { message?: string }).message || EVENTS.couldntSave)
    } finally {
      setBusy(false)
    }
  }

  /* Deleted from its window: gone at once, and Undo in the toast. */
  const remove = () => {
    if (!existing) return
    onClose()
    const deleting = api(`/events/${existing.id}`, { method: 'DELETE' })
    void deleting.then(() => onMade({ id: existing.id, projectId })).catch(() => {})
    offerUndo(
      EVENTS.deleted,
      deleting,
      () => api(`/events/${existing.id}/restore`, { method: 'POST' }),
      () => onMade({ id: existing.id, projectId }),
    )
  }

  /* A start moved takes its end with it, so the event keeps its length. */
  const setStartDay = (to: string | null) => {
    if (!to) return
    const by = between(d.startDay, to)
    set({ startDay: to, endDay: daysAfter(d.endDay, by) })
  }
  const setStartTime = (to: string) => {
    if (!to) return
    if (d.startDay === d.endDay && d.endTime <= to) set({ startTime: to, endTime: plusHour(to) })
    else set({ startTime: to })
  }

  const project = projects.find((p) => p.id === projectId)
  const place = project ? (
    <span className="flex min-w-px items-center gap-2">
      <ProjectMark {...markOf(project)} size={16} />
      <span className="truncate text-ink">{project.name}</span>
    </span>
  ) : null
  const zoneList = useMemo(() => zones(d.zone), [d.zone])
  const field = 'h-8 shrink-0 rounded-[var(--r-row)] px-2 text-base tabular-nums bg-track text-ink disabled:opacity-60'
  const named = d.title || EVENTS.event

  return (
    <Writing<EventDraft>
      what={what}
      testId="new-event"
      head={
        <>
          {tabs}
          <Where making={existing ? EVENTS.event : EVENTS.newEvent} place={place} />
        </>
      }
      d={d}
      set={set}
      submit={submit}
      busy={busy}
      onClose={onClose}
      projectId={projectId}
      titleSaid={EVENTS.name}
      bodySaid={EVENTS.notes}
      bodyTestId="new-event-body"
      bodyKey={notesAt}
      people={people}
      footer={
        <>
          <span className="min-w-0 truncate text-sm text-ink-3 max-sm:hidden" data-testid="event-said">
            {said ??
              ('refused' in sent
                ? sent.refused
                : !mayEdit
                  ? EVENTS.readOnly
                  : d.repeat && existing
                    ? EVENTS.series
                    : existing
                      ? EVENTS.toSave
                      : EVENTS.toAdd)}
          </span>
          <div className="flex-1" />
          {existing?.may_delete && (
            <span className="mr-2 inline-flex">
              <Button data-testid="event-delete" onClick={remove}>
                {EVENTS.delete}
              </Button>
            </span>
          )}
          <span className="mr-2 inline-flex max-sm:hidden">
            <Button data-testid="event-cancel" onClick={onClose}>
              {MORE.cancel}
            </Button>
          </span>
          <Button tone="primary" data-testid="make" disabled={!ready || busy} onClick={() => void submit(d)}>
            {existing ? EVENTS.save : EVENTS.add}
          </Button>
        </>
      }
    >
      <div
        data-event-facts
        data-chips={chips || undefined}
        className={`shrink-0 ${chips ? 'flex flex-wrap gap-2 py-1' : 'grid grid-cols-1 gap-x-8 py-1 sm:grid-cols-2'}`}
      >
        <Fact chip={chips} icon="cal" label={EVENTS.starts} testId="event-starts">
          <DateButton
            project={projectId}
            testId="event-start-day"
            said={EVENTS.startDate}
            clearable={false}
            disabled={!mayEdit}
            value={d.startDay}
            onPick={setStartDay}
          />
          {!d.allDay && (
            <input
              data-testid="event-start-time"
              type="time"
              aria-label={EVENTS.startTime}
              disabled={!mayEdit}
              value={d.startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className={`${field} w-[96px]`}
            />
          )}
        </Fact>
        <Fact chip={chips} icon="cal" label={EVENTS.ends} testId="event-ends">
          <DateButton
            project={projectId}
            testId="event-end-day"
            said={EVENTS.endDate}
            clearable={false}
            disabled={!mayEdit}
            value={d.endDay}
            onPick={(to) => to && set({ endDay: to })}
          />
          {!d.allDay && (
            <input
              data-testid="event-end-time"
              type="time"
              aria-label={EVENTS.endTime}
              disabled={!mayEdit}
              value={d.endTime}
              onChange={(e) => e.target.value && set({ endTime: e.target.value })}
              className={`${field} w-[96px]`}
            />
          )}
        </Fact>
        <Fact chip={chips} icon="clock" label={EVENTS.allDay} testId="event-all-day">
          <Switch
            on={d.allDay}
            onChange={(on) => mayEdit && set({ allDay: on })}
            testId="event-all-day-switch"
            said={EVENTS.allDay}
            disabled={!mayEdit}
          />
        </Fact>
        <Fact chip={chips} icon="globe" label={EVENTS.timeZone} testId="event-zone">
          <select
            data-testid="event-zone-pick"
            aria-label={EVENTS.timeZone}
            disabled={!mayEdit}
            value={d.zone}
            onChange={(e) => set({ zone: e.target.value })}
            className={`${field} w-full min-w-0 max-w-[240px] cursor-pointer`}
          >
            {zoneList.map((z) => (
              <option key={z.id} value={z.id}>
                {z.label}
              </option>
            ))}
          </select>
        </Fact>
        <Fact chip={chips} icon="repeat" label={EVENTS.repeat} testId="event-repeat">
          <DateButton
            project={projectId}
            testId="event-repeat-pick"
            said={EVENTS.repeat}
            clearable={false}
            disabled={!mayEdit}
            value={d.startDay}
            onPick={setStartDay}
            repeat={{ value: d.repeat, onPick: (rule) => set({ repeat: rule }) }}
          >
            <span className="flex min-w-0 items-center gap-2" style={{ color: d.repeat ? 'var(--ink)' : 'var(--ink-3)' }}>
              {d.repeat ? <RepeatMark rule={d.repeat} glyph={false} /> : EVENTS.dontRepeat}
            </span>
          </DateButton>
        </Fact>
        <Fact chip={chips} icon="link" label={EVENTS.link} testId="event-link">
          <input
            data-testid="event-link-field"
            type="url"
            inputMode="url"
            aria-label={EVENTS.link}
            placeholder={EVENTS.linkHint}
            disabled={!mayEdit}
            value={d.link}
            onChange={(e) => set({ link: e.target.value })}
            className="h-8 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-[var(--ink-3)]"
          />
          {existing?.link && eventLinkOk(existing.link) && (
            <a
              data-testid="event-join"
              href={existing.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-6 shrink-0 items-center rounded-full px-3 text-sm font-medium bg-accent text-on-accent"
            >
              {EVENTS.join}
            </a>
          )}
        </Fact>
      </div>
      {/* Who it is for: chips with ×, and a way to add somebody. */}
      <div data-event-people className="flex min-h-9 shrink-0 flex-wrap items-center gap-2">
        <span className="flex w-[96px] shrink-0 items-center gap-2 text-base text-ink-3 max-sm:hidden">
          <Icon name="people" size={16} />
          {EVENTS.participants}
        </span>
        {d.people.map((id) => {
          const p = people.find((x) => x.actor_id === id)
          if (!p) return null
          return (
            <span
              key={id}
              data-event-person={id}
              className="flex h-8 items-center gap-2 rounded-full pr-1 pl-1 text-base text-ink bg-track"
            >
              <Avatar id={p.actor_id} name={p.name} url={p.avatar_url} size={24} />
              <span className="max-w-[160px] truncate">{p.name}</span>
              {mayEdit && (
                <button
                  type="button"
                  data-testid={`event-person-remove-${id}`}
                  aria-label={EVENTS.removeParticipant(p.name)}
                  onClick={() => set({ people: d.people.filter((x) => x !== id) })}
                  className="flex size-6 items-center justify-center rounded-full text-ink-3 mouse:hover:text-ink"
                >
                  <Icon name="plus" size={12} style={{ transform: 'rotate(45deg)' }} />
                </button>
              )}
            </span>
          )
        })}
        {mayEdit && (
          <WhoPick
            people={people}
            value={d.people}
            said={named}
            label={EVENTS.addParticipant}
            onPick={(to) => set({ people: to })}
            face={
              <span
                data-testid="event-person-add"
                className="flex h-8 items-center gap-2 rounded-full px-3 text-base text-ink-2 bg-track mouse:hover:text-ink"
              >
                <Icon name="plus" size={14} />
                {d.people.length ? null : EVENTS.addParticipant}
              </span>
            }
          />
        )}
      </div>
      {existing && !mayEdit && (
        <span className="shrink-0 text-sm text-ink-3">
          {writtenDay(d.startDay)}
          {d.endDay !== d.startDay ? ` → ${writtenDay(d.endDay)}` : ''}
        </span>
      )}
    </Writing>
  )
}

/** Opened from the calendar: what its row carried at once, the rest as it lands. */
export function eventToOpen(row: Omit<EventInDetail, 'body' | 'created_at' | 'updated_at'> & Partial<EventInDetail>): EventInDetail {
  const kept = keptEvent(row.id)
  if (kept) return kept
  return {
    ...row,
    created_at: row.created_at ?? '',
    updated_at: row.updated_at ?? '',
    author_name: row.author_name ?? null,
    body: undefined as unknown as null,
  }
}

/** Ready for a press: an event read ahead under the pointer. */
export function useEventAhead(): (id: string) => void {
  const asked = useRef(new Set<string>())
  return (id: string) => {
    if (asked.current.has(id) || keptEvent(id)) return
    asked.current.add(id)
    void readEvent(id).catch(() => asked.current.delete(id))
  }
}
