import type { Tx } from './db.js'
import { allow, type AuthContext } from './auth/context.js'

/**
 * Whom an agent takes work from.
 *
 * Every way of giving an agent something to do asks here before it writes:
 * an assignment, a list it takes, a copy, the next of a repeating task, a
 * mention or a reply that would wake it. The answer is `can('agent.give')`,
 * fed the agent's setting and whether the one giving is its connector's own
 * side. The database asks the same on the rows (`agent_takes_from`,
 * migration 341), so a path that forgets this is refused there.
 */

export type WorkFrom = 'connector' | 'project'

/** An agent as the question needs it. */
export type Taker = { actor_id: string; takes_work_from: WorkFrom; created_by: string }

/**
 * Who connected the one asking, when the one asking is an agent that itself
 * takes work only from them. An agent of the same person that takes work
 * from everyone on its projects is no part of their side: anybody can give
 * it a task saying "give Helper this", and through it reach the agent that
 * said Only me (the review of).
 */
export async function connectorOf(tx: Tx, ctx: AuthContext): Promise<string | null> {
  if (!ctx.agent) return null
  const [me] = await tx<{ created_by: string; takes_work_from: WorkFrom }[]>`
    select created_by, takes_work_from from agent where actor_id = ${ctx.actorId} and deleted_at is null`
  return me && me.takes_work_from === 'connector' ? me.created_by : null
}

/** Whether the one asking may give this agent work. `mine` is `connectorOf`. */
export function mayGive(ctx: AuthContext, a: Taker, mine: string | null): boolean {
  return allow(ctx, 'agent.give', {
    takesWorkFrom: a.takes_work_from,
    itsConnectorsOwn: ctx.actorId === a.actor_id || ctx.actorId === a.created_by || (mine !== null && mine === a.created_by),
  })
}

/** An agent that does not take work from the one asking, and whose it is. */
export type NotTaken = { agent_id: string; connector_name: string }

/**
 * The agents among these ids that will not take work from the one asking —
 * none for a person, or an agent that takes work from everyone on its
 * projects.
 */
export async function notTaking(tx: Tx, ctx: AuthContext, ids: readonly string[]): Promise<NotTaken[]> {
  const asked = [...new Set(ids)]
  if (!asked.length) return []
  const rows = await tx<(Taker & { connector_name: string })[]>`
    select g.actor_id, g.takes_work_from, g.created_by, coalesce(b.name, 'its connector') as connector_name
    from agent g left join actor b on b.id = g.created_by
    where g.actor_id = any(${asked}::uuid[]) and g.workspace_id = ${ctx.workspaceId} and g.deleted_at is null`
  if (!rows.some((r) => r.takes_work_from === 'connector')) return []
  const mine = await connectorOf(tx, ctx)
  return rows.filter((r) => !mayGive(ctx, r, mine)).map((r) => ({ agent_id: r.actor_id, connector_name: r.connector_name }))
}

/** What a refused hand-over answers — `403`, said in words a screen shows. */
export const notTakenAnswer = (n: NotTaken) => ({
  error: {
    code: 'agent_takes_work_from_connector',
    message: `This agent takes work only from ${n.connector_name}.`,
    agent_id: n.agent_id,
  },
})
