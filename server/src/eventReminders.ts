import { v7 as uuidv7 } from 'uuid'
import {
  REMINDER_MORNING,
  addDays,
  canonicalZone,
  momentAt,
  occurrencesIn,
  reminderOf,
  wallClock,
  type Repeat,
} from '@tracker/shared-schema'
import { asWorker, withActor } from './db.js'
import { LINES } from './notify.js'
import { publish } from './realtime.js'
import { languageOf, type Language } from './words.js'

/**
 * An event's reminder before it starts.
 *
 * Nothing is stored ahead. Every pass reads the events that may be due
 * around now (`events_to_remind`, the worker's, one row per event with its
 * people and their zones, a page of `EVENT_REMIND_MOST` at a time), works
 * each one's occurrences out once from the rule as the calendar does
 * (`occurrencesIn`), and sends those whose moment has come and is less
 * than `EVENT_REMIND_GRACE_MS` old. Each is then written as its person:
 * the event read again under the read policy — still there, still theirs,
 * its project still one they can see, unchanged since the pass read it —
 * the occurrence claimed in `event_reminder`, and the note written, in one
 * transaction. The claim's key, event × person × occurrence, is what makes
 * it once; and no person is reminded of one event twice within
 * `EVENT_REMIND_APART_MS`, however often it is moved.
 */

/** How late a reminder may still go: a worker down over a meeting says nothing after it. */
export const EVENT_REMIND_GRACE_MS = 10 * 60_000
/** How often the worker looks: a minute somebody chose deserves better than the five-minute clock. */
export const EVENT_REMIND_EVERY_MS = 20_000
/**
 * The least time between two reminders of one event to one person — the
 * security review of 2 December 2026: an event moved into the next quarter
 * of an hour, over and over, reminded its hundred people each time.
 */
export const EVENT_REMIND_APART_MS = 15 * 60_000
/**
 * The events one pass reads; the rest are the next pass's, twenty seconds
 * on. Thirty passes fit in the grace, so a page this size is thirty
 * thousand events reminded on time.
 */
export const EVENT_REMIND_MOST = 1000

/** A row of `events_to_remind`: an event, and the people on it with their zones. */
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
  actor_ids: string[]
  actor_zones: string[]
}

/** One reminder due now: who, about which occurrence, saying what. */
export type DueReminder = {
  workspaceId: string
  eventId: string
  actorId: string
  stamp: string
  /** The occurrence's key: its start, or an all-day one's first day at midnight UTC. */
  occursAt: Date
  /** The pass's moment, kept with the claim: no second reminder of this event to this person near it. */
  now: Date
  line: (language: Language) => string
}

const iso = (v: Date | string | null): string | null => (v === null ? null : new Date(v).toISOString())
const dayOf = (at: Date) => at.toISOString().slice(0, 10)

/**
 * What is due at `now`, of these rows — a function of them and the clock it
 * is given, so a test says the moment rather than waiting for it. Each
 * event's occurrences are worked out once, whoever is on it.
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
    const occurrences = occurrencesIn(times, addDays(today, -2), addDays(today, 3))
    if (!occurrences.length) continue
    for (const [k, actorId] of r.actor_ids.entries()) {
      const zone = canonicalZone(r.actor_zones[k]) ?? 'UTC'
      for (const o of occurrences) {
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
          line = (l) =>
            left <= 0
              ? LINES(l).startsNow
              : left < 60
                ? LINES(l).startsInMinutes(left)
                : left < 12 * 60
                  ? LINES(l).startsInHours(Math.round(left / 60))
                  : LINES(l).tomorrowAt(wallClock(start, zone).time)
        }
        const late = now.getTime() - at.getTime()
        if (late < 0 || late >= grace) continue
        out.push({ workspaceId: r.workspace_id, eventId: r.id, actorId, stamp: r.stamp, occursAt, now, line })
      }
    }
  }
  return out
}

/**
 * Written as the person: `true` when the note was, `false` when the event
 * is not theirs to be reminded of now — gone, moved since the pass read it,
 * they are off it, its project out of their sight or archived or without
 * its Calendar — when this occurrence was already reminded, or when this
 * event reminded them less than `EVENT_REMIND_APART_MS` before. Never held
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
    /* By the pass's clock, which a test sets: the same as the database's
       in the worker, to the second. */
    const at = d.now.toISOString()
    const apart = `${EVENT_REMIND_APART_MS} milliseconds`
    const [lately] = await tx<{ event_id: string }[]>`
      select event_id from event_reminder
      where event_id = ${d.eventId} and actor_id = ${d.actorId}
        and reminded_at > ${at}::timestamptz - ${apart}::interval
        and reminded_at < ${at}::timestamptz + ${apart}::interval
      limit 1`
    if (lately) return false
    const [claimed] = await tx<{ event_id: string }[]>`
      insert into event_reminder (workspace_id, event_id, actor_id, occurs_at, reminded_at)
      values (${d.workspaceId}, ${d.eventId}, ${d.actorId}, ${d.occursAt.toISOString()}::timestamptz, ${at}::timestamptz)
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

/**
 * A page of a pass: the events after `after`, at most `most`, and every
 * reminder due of them at `now`. Answers how many notes were written, and
 * the id to read on from — null when this was the last page.
 */
export async function remindPage(
  now: Date,
  grace: number,
  after: string | null,
  most: number,
): Promise<{ sent: number; next: string | null }> {
  const today = dayOf(now)
  const rows = await asWorker(
    (tx) => tx<Candidate[]>`
      select id, workspace_id, all_day, starts_at, ends_at, starts_on::text as starts_on, ends_on::text as ends_on,
             time_zone, repeat, reminder_minutes, updated_at::text as stamp, actor_ids, actor_zones
      from events_to_remind(${addDays(today, -2)}::date, ${addDays(today, 3)}::date, ${after}::uuid, ${most})`,
  )
  let sent = 0
  for (const d of dueReminders(rows, now, grace)) if (await remindOfEvent(d)) sent += 1
  return { sent, next: rows.length >= most ? rows[rows.length - 1]!.id : null }
}

/* Where the last pass stopped: the next reads on from there. */
let readFrom: string | null = null

/**
 * One pass: a page of the events that may be due, and every reminder due of
 * them at `now`, sent; the page after it is the next pass's. Answers how
 * many notes were written.
 */
export async function remindEventsDue(now = new Date(), grace = EVENT_REMIND_GRACE_MS, most = EVENT_REMIND_MOST): Promise<number> {
  const { sent, next } = await remindPage(now, grace, readFrom, most)
  readFrom = next
  return sent
}
