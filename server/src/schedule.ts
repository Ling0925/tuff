import { Repeat, RepeatAt, SCHEDULE_GAP_MINUTES, nextRunAt, wallOf, zoneKnown, type RepeatAtInput } from '@tracker/shared-schema'
import { asWorker, withActor, type Tx } from './db.js'
import { allowIn, contextOf, type AuthContext } from './auth/context.js'
import { zoneOf } from './day.js'
import { LINES, notify } from './notify.js'
import { notTaking, type NotTaken } from './intake.js'
import { publish } from './realtime.js'

/**
 * A time on a task's repeat, which wakes the agents on it by itself.
 *
 * Setting it is the person's, in the request that writes it: the zone
 * filled from their account, the next moment worked out, and every agent
 * on the task asked whether it takes work from them. When the moment
 * comes the worker wakes the agents as that person, through `notify`, the
 * one path every assignment takes — so whom an agent takes work from, the
 * chain, Duo and every cap stand as they do for a press.
 */

/** The time as it is stored: whole, its zone the setter's when not said. */
export async function scheduleToStore(tx: Tx, ctx: AuthContext, input: RepeatAtInput): Promise<RepeatAt> {
  let zone = input.zone
  if (!zone) {
    const [z] = await tx<{ zone: string }[]>`select ${zoneOf(tx, ctx.actorId)} as zone`
    zone = z?.zone && zoneKnown(z.zone) ? z.zone : 'UTC'
  }
  return RepeatAt.parse({ ...input, zone })
}

/** The next moment a whole rule and time name after now, or null when either cannot be read. */
export function nextRunOf(rule: unknown, at: unknown, after = Date.now(), last: string | null = null): Date | null {
  const r = Repeat.safeParse(rule)
  const a = RepeatAt.safeParse(at)
  if (!r.success || !a.success || r.data.from === 'done') return null
  return new Date(nextRunAt(r.data, a.data, after, last))
}

/**
 * Whether the time may be set by this person on a task with these people
 * on it: `task.schedule`, and every agent on it taking work from them.
 * Editing the task is the endpoint's own question, asked before this.
 */
export async function maySchedule(
  tx: Tx,
  ctx: AuthContext,
  projectId: string,
  assignees: readonly string[],
): Promise<'ok' | 'forbidden' | { not_taken: NotTaken }> {
  if (!allowIn(ctx, 'task.schedule', projectId)) return 'forbidden'
  const [n] = await notTaking(tx, ctx, assignees)
  return n ? { not_taken: n } : 'ok'
}

/** The agents among some actors, still connected. */
async function agentsAmong(tx: Tx, ids: readonly string[]): Promise<string[]> {
  if (!ids.length) return []
  const rows = await tx<{ actor_id: string }[]>`
    select actor_id from agent where actor_id = any(${[...ids]}::uuid[]) and deleted_at is null`
  return rows.map((r) => r.actor_id)
}

/**
 * Wakes the agents on a task, as whoever `ctx` is: a note `assigned`, kind
 * `scheduled`, through `notify`, with the moment it was for, when its run
 * stops waiting and whether it was Run now said to the database for the
 * runs and deliveries it queues (`agent_hears`, migration 376). Answers how
 * many agents it addressed; `notify` and the rows decide who is told.
 */
export async function wakeAgents(
  tx: Tx,
  ctx: AuthContext,
  task: { id: string; assignee_ids: string[] },
  when: { for: Date; until: Date | null; now: boolean },
): Promise<number> {
  const agents = await agentsAmong(tx, task.assignee_ids)
  if (!agents.length) return 0
  await tx`select set_config('app.wake_scheduled', ${JSON.stringify({
    task: task.id,
    for: when.for.toISOString(),
    until: when.until?.toISOString() ?? null,
    now: when.now,
  })}, true)`
  await notify(tx, ctx, {
    objectType: 'task',
    objectId: task.id,
    assignees: agents,
    watchers: false,
    kind: 'scheduled',
    whatFor: { assigned: (l) => LINES(l).scheduledRun },
  })
  await tx`select set_config('app.wake_scheduled', '', true)`
  return agents.length
}

/** When a run woken now stops waiting: its wait, or the next run, whichever is first. */
export function waitUntil(at: unknown, from: Date, next: Date | null): Date | null {
  const a = RepeatAt.safeParse(at)
  const wait = a.success && a.data.wait ? new Date(from.getTime() + a.data.wait * 60_000) : null
  if (wait && next) return wait < next ? wait : next
  return wait ?? next
}

/** Whether a task was woken too lately to be woken again. */
export const tooSoon = (ranAt: Date | string | null, now = Date.now()) =>
  ranAt !== null && now - new Date(ranAt).getTime() < SCHEDULE_GAP_MINUTES * 60_000

type Due = {
  id: string
  workspace_id: string
  project_id: string
  repeat: unknown
  repeat_at: unknown
  repeat_by: string | null
  run_at: Date
  ran_at: Date | null
  lease: Date
}

/**
 * The tasks whose time has come, each run once — the worker's, every
 * thirty seconds. The next moment is worked out and written back first in
 * spirit and last in fact: the lease holds the task while its agents are
 * woken, and `task_schedule_next` writes the next moment only while the
 * lease is still the task's, so a time changed meanwhile keeps its own.
 *
 * A time missed past its wait — the worker down, the project archived and
 * brought back — is not made up: the task goes on from now. A time less
 * than fifteen minutes after the last wake of the task is skipped. A
 * setter who has left the workspace or can no longer read the task wakes
 * nobody, and the schedule waits for somebody to set it again.
 */
export async function scheduleDue(limit = 50): Promise<number> {
  const due = await asWorker((tx) => tx<Due[]>`select * from task_schedules_due(${limit})`)
  let woke = 0
  for (const d of due) {
    const now = Date.now()
    const runAt = new Date(d.run_at)
    let next: Date | null = null
    /* The time that came after this one, by the rule — what this one's
       wait runs to when the task names none. */
    let following: Date | null = null
    try {
      const a = RepeatAt.safeParse(d.repeat_at)
      const last = a.success ? wallOf(runAt.getTime(), a.data.zone).date : null
      next = nextRunOf(d.repeat, d.repeat_at, Math.max(now, runAt.getTime()), last)
      following = nextRunOf(d.repeat, d.repeat_at, runAt.getTime(), last)
    } catch (e) {
      console.error('worker: a schedule could not be read', d.id, e)
    }
    /* Inside its wait: the time it was for, plus its wait or until the
       next one, whichever the task says. A worker down for days runs a
       daily task once, today, only if today's time is the one it missed. */
    const until = waitUntil(d.repeat_at, runAt, following)
    const inTime = until === null || now < until.getTime()
    let ran = false
    let paused = false
    if (next && inTime && !tooSoon(d.ran_at, now) && d.repeat_by) {
      const ctx = await contextOf(d.repeat_by, d.workspace_id).catch(() => null)
      if (!ctx) paused = true
      else {
        try {
          const n = await withActor(ctx.actorId, ctx.workspaceId, async (tx) => {
            /* As the setter, under their policies: a task they no longer
               read is one they no longer give anybody work on. */
            const [t] = await tx<{ id: string; assignee_ids: string[] }[]>`
              select id, assignee_ids from task where id = ${d.id} and deleted_at is null`
            if (!t) return null
            return wakeAgents(tx, ctx, t, { for: runAt, until, now: false })
          })
          if (n === null) paused = true
          else {
            ran = n > 0
            woke += n
          }
        } catch (e) {
          console.error('worker: a scheduled wake failed', d.id, e)
        }
      }
    } else if (!d.repeat_by) paused = true
    await asWorker((tx) => tx`select task_schedule_next(${d.id}, ${d.lease}, ${paused ? null : next}, ${ran})`).catch((e) =>
      console.error('worker: a schedule could not be moved on', d.id, e),
    )
    /* The task's screen says the next run: told, as a run is. */
    await publish(`project:${d.project_id}`, 'agent.run', { task_id: d.id }).catch(() => {})
  }
  return woke
}

/** Scheduled runs past their wait, ended as `missed` and said on their tasks. */
export async function missedRuns(): Promise<number> {
  return asWorker(async (tx) => {
    const rows = await tx<{ id: string; agent_id: string; project_id: string | null; object_type: string; object_id: string }[]>`
      select * from agent_runs_missed()`
    for (const r of rows) {
      if (r.object_type === 'task' && r.project_id)
        await publish(`project:${r.project_id}`, 'agent.run', { run_id: r.id, task_id: r.object_id, agent_id: r.agent_id }, tx)
    }
    return rows.length
  })
}
