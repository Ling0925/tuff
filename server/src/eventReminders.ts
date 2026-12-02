import { v7 as uuidv7 } from 'uuid'
import { REMINDER_MORNING, addDays, isZone, momentAt, occurrencesIn, reminderOf, wallClock, type Repeat } from '@tracker/shared-schema'
import { asWorker, withActor } from './db.js'
import { LINES } from './notify.js'
import { publish } from './realtime.js'
import { languageOf, type Language } from './words.js'

/**
 * An event's reminder before it starts.
 *
 * Nothing is stored ahead. Every pass reads the events that may be due
 * around now (`events_to_remind`, the worker's, one row per person on
 * each), works their occurrences out from the rule as the calendar does
 * (`occurrencesIn`), and sends those whose moment has come and is less
 * than `EVENT_REMIND_GRACE_MS` old. Each is then written as its person:
 * the event read again under the read policy — still there, still theirs,
 * its project still one they can see, unchanged since the pass read it —
 * the occurrence claimed in `event_reminder`, and the note written, in one
 * transaction. The claim's key, event × person × occurrence, is what makes
 * it once.
 */

/** How late a reminder may still go: a worker down over a meeting says nothing after it. */
export const EVENT_REMIND_GRACE_MS = 10 * 60_000
/** How often the worker looks: a minute somebody chose deserves better than the five-minute clock. */
export const EVENT_REMIND_EVERY_MS = 20_000

/** A row of `events_to_remind`: an event, and one person on it with their zone. */
export type Candidate = {
  id: string
  workspace_id: string
  all_day: boolean
  starts_at: Date | string | null
  ends_at: Date | string | null
  starts_on: string | null
  ends_on: string | null
  time_zone: string
  repeat: Repeat | null
  reminder_minutes: number | null
  /** `updated_at` in the database's own words, to its microsecond — sent back as text,
      since a moment sent as one is a `Date` on the way and loses all but the millisecond. */
  stamp: string
  actor_id: string
  actor_zone: string
}

/** One reminder due now: who, about which occurrence, saying what. */
export type DueReminder = {
  workspaceId: string
  eventId: string
  actorId: string
  stamp: string
  /** The occurrence's key: its start, or an all-day one's first day at midnight UTC. */
  occursAt: Date
  line: (language: Language) => string
}

const iso = (v: Date | string | null): string | null => (v === null ? null : new Date(v).toISOString())
const dayOf = (at: Date) => at.toISOString().slice(0, 10)

/**
 * What is due at `now`, of these rows — a function of them and the clock it
 * is given, so a test says the moment rather than waiting for it.
 */
export function dueReminders(rows: readonly Candidate[], now: Date, grace = EVENT_REMIND_GRACE_MS): DueReminder[] {
  const out: DueReminder[] = []
  const today = dayOf(now)
  for (const r of rows) {
    const minutes = reminderOf(r.all_day, r.reminder_minutes)
    if (minutes === null) continue
    const times = {
      all_day: r.all_day,
      starts_at: iso(r.starts_at),
      ends_at: iso(r.ends_at),
      starts_on: r.starts_on,
      ends_on: r.ends_on,
      time_zone: r.time_zone,
      repeat: r.repeat,
    }
    const zone = isZone(r.actor_zone) ? r.actor_zone : 'UTC'
    for (const o of occurrencesIn(times, addDays(today, -2), addDays(today, 3))) {
      let at: Date
      let occursAt: Date
      let line: (l: Language) => string
      if (r.all_day) {
        if (!o.starts_on) continue
        /* Nine in the morning on the person's clock: of its day, or the one before. */
        at = momentAt(minutes >= 1440 ? addDays(o.starts_on, -1) : o.starts_on, REMINDER_MORNING, zone)
        occursAt = new Date(`${o.starts_on}T00:00:00Z`)
        line = (l) => (minutes >= 1440 ? LINES(l).tomorrow : LINES(l).today)
      } else {
        if (!o.starts_at) continue
        const start = new Date(o.starts_at)
        at = new Date(start.getTime() - minutes * 60_000)
        occursAt = start
        /* The time left as it is when it goes, which a late pass makes less than chosen. */
        const left = Math.round((start.getTime() - now.getTime()) / 60_000)
        const clock = wallClock(start, zone).time
        line = (l) =>
          left <= 0
            ? LINES(l).startsNow
            : left < 60
              ? LINES(l).startsInMinutes(left)
              : left < 12 * 60
                ? LINES(l).startsInHours(Math.round(left / 60))
                : LINES(l).tomorrowAt(clock)
      }
      const late = now.getTime() - at.getTime()
      if (late < 0 || late >= grace) continue
      out.push({ workspaceId: r.workspace_id, eventId: r.id, actorId: r.actor_id, stamp: r.stamp, occursAt, line })
    }
  }
  return out
}

/**
 * Written as the person: `true` when the note was, `false` when the event
 * is not theirs to be reminded of now — gone, moved since the pass read it,
 * they are off it, its project out of their sight or archived or without
 * its Calendar — or when this occurrence was already reminded. Never held
 * by quiet hours, never merged.
 */
export async function remindOfEvent(d: DueReminder): Promise<boolean> {
  return withActor(d.actorId, d.workspaceId, async (tx) => {
    const [still] = await tx<{ id: string }[]>`
      select e.id from event e
      join project p on p.id = e.project_id and p.deleted_at is null and p.archived_at is null and p.calendar
      where e.id = ${d.eventId} and e.deleted_at is null
        and e.updated_at = ${d.stamp}::text::timestamptz
        and ${d.actorId}::uuid = any(e.participant_ids)`
    if (!still) return false
    const [claimed] = await tx<{ event_id: string }[]>`
      insert into event_reminder (workspace_id, event_id, actor_id, occurs_at)
      values (${d.workspaceId}, ${d.eventId}, ${d.actorId}, ${d.occursAt.toISOString()}::timestamptz)
      on conflict do nothing
      returning event_id`
    if (!claimed) return false
    const what = d.line(await languageOf(tx, d.actorId))
    await tx`
      select notify_once(${uuidv7()}, ${d.workspaceId}, ${d.actorId}, 'due'::notify_reason,
                         'event'::object_kind, ${d.eventId}, ${what}, now(), false, 'starts', false)`
    await publish(
      `actor:${d.actorId}`,
      'notification',
      { reason: 'due', object_type: 'event', object_id: d.eventId, workspace_id: d.workspaceId },
      tx,
    )
    return true
  }).catch((e) => {
    console.error('worker: an event reminder failed', e)
    return false
  })
}

/** One pass: every reminder due at `now`, sent. Answers how many notes were written. */
export async function remindEventsDue(now = new Date(), grace = EVENT_REMIND_GRACE_MS): Promise<number> {
  const today = dayOf(now)
  const rows = await asWorker(
    (tx) => tx<Candidate[]>`
      select id, workspace_id, all_day, starts_at, ends_at, starts_on::text as starts_on, ends_on::text as ends_on,
             time_zone, repeat, reminder_minutes, updated_at::text as stamp, actor_id, actor_zone
      from events_to_remind(${addDays(today, -2)}::date, ${addDays(today, 3)}::date)`,
  )
  let sent = 0
  for (const d of dueReminders(rows, now, grace)) if (await remindOfEvent(d)) sent += 1
  return sent
}
