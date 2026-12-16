import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { can, DEFAULT_SETTINGS } from '@tracker/shared-schema'
import { app } from '../src/http/routes.js'
import { RUNNER } from '../src/http/runner.js'
import { closeRealtime } from '../src/realtime.js'
import { issueApiToken, startSession } from '../src/auth/flows.js'
import { addManager, addPerson, asTableOwner, bearerFor, closeDb, makeOwner, makeProject, withActor } from './helpers.js'

/*
 * An agent's switch to push to its own branches without asking
 * (issue #33). Off by default; set by whoever connected
 * the agent or the workspace's owner, in person; read from the agent's own
 * row as its run is taken, and nobody else's.
 */

RUNNER.wait = 100
RUNNER.poll = 30

after(async () => {
  await closeRealtime()
  await closeDb()
})

async function send(method: string, path: string, token: string, body?: unknown) {
  const r = await app.request(path, {
    method,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  return { status: r.status, body: (await r.json().catch(() => ({}))) as Record<string, unknown> }
}

const CLAIM = { machine: 'MacBook-Pro', cli: 'claude', cli_version: '2.1.332' }
type Row = { actor_id: string; push_own_branches?: boolean; can_push_own?: boolean; can_push_own_off?: boolean }

/** A workspace with a member who connected two runner agents, a project manager, and a plain member. */
async function setUp() {
  const boss = await makeOwner()
  const project = await makeProject(boss.ctx, boss.workspaceId, 'Site')
  const rights = ['task.create', 'channel.create', 'edit.any']
  const yuri = await addPerson(boss.ctx, boss.workspaceId, 'member', [project], rights)
  const bob = await addPerson(boss.ctx, boss.workspaceId, 'member', [project], rights)
  const lead = await addManager(boss.ctx, boss.workspaceId, [project])
  assert.equal((await send('PATCH', `/api/people/${yuri.actorId}`, boss.token, { may_connect_agents: true })).status, 200)
  const yuriT = (await startSession(yuri.actorId, boss.workspaceId, {}, null)).access_token
  const bobT = (await startSession(bob.actorId, boss.workspaceId, {}, null)).access_token
  const leadT = (await startSession(lead.actorId, boss.workspaceId, {}, null)).access_token
  const agentOf = async (name: string, reach = 'runner') => {
    const made = await send('POST', '/api/agents', yuriT, { name, project_ids: [project], reach })
    assert.equal(made.status, 201, JSON.stringify(made.body))
    return { id: made.body.agent_id as string, token: made.body.token as string }
  }
  const agent = await agentOf('Runner')
  const other = await agentOf('Other')
  return { boss, project, yuri, yuriT, bob, bobT, lead, leadT, agent, other, agentOf }
}

const rowOf = async (token: string, id: string) =>
  ((await send('GET', '/api/agents', token)).body.agents as Row[]).find((a) => a.actor_id === id)!

const flip = (token: string, id: string, on: boolean) => send('PUT', `/api/agents/${id}/push-own`, token, { on })

test('off by default, said on the agent’s page to everybody who reads it, and in the claim as false', async () => {
  const s = await setUp()
  const [row] = await asTableOwner()<{ push_own_branches: boolean; push_own_by: string | null }[]>`
    select push_own_branches, push_own_by from agent where actor_id = ${s.agent.id}`
  assert.equal(row?.push_own_branches, false)
  assert.equal(row?.push_own_by, null)
  for (const t of [s.yuriT, s.bobT, s.boss.token]) assert.equal((await rowOf(t, s.agent.id)).push_own_branches, false)
  assert.equal((await rowOf(s.yuriT, s.agent.id)).can_push_own, true, 'its connector may')
  assert.equal((await rowOf(s.boss.token, s.agent.id)).can_push_own, true, 'the owner may')
  assert.equal((await rowOf(s.bobT, s.agent.id)).can_push_own, false, 'a member may not')
  assert.equal((await rowOf(s.leadT, s.agent.id)).can_push_own, false, 'a project’s manager may not')

  const t = await send('POST', `/api/projects/${s.project}/tasks`, s.yuriT, { title: 'Fix the header', assignee_ids: [s.agent.id] })
  assert.equal(t.status, 201)
  const run = (await send('POST', '/api/runner/claim', s.agent.token, CLAIM)).body.run as Record<string, unknown>
  assert.ok(run?.id)
  assert.equal(run.push_own_branches, false)
})

test('its connector and the owner turn it on and off in person; each change is in the audit log with who and which way', async () => {
  const s = await setUp()
  const on = await flip(s.yuriT, s.agent.id, true)
  assert.equal(on.status, 200, JSON.stringify(on.body))
  assert.deepEqual(on.body, { ok: true, push_own_branches: true })
  const [row] = await asTableOwner()<{ push_own_branches: boolean; push_own_by: string | null; push_own_at: Date | null }[]>`
    select push_own_branches, push_own_by, push_own_at from agent where actor_id = ${s.agent.id}`
  assert.equal(row?.push_own_branches, true)
  assert.equal(row?.push_own_by, s.yuri.actorId)
  assert.ok(row?.push_own_at)
  assert.equal((await rowOf(s.bobT, s.agent.id)).push_own_branches, true, 'read by everybody who reads the agent')
  // The same again changes nothing and writes no line.
  assert.equal((await flip(s.yuriT, s.agent.id, true)).status, 200)
  // The owner turns it off, and on.
  assert.equal((await flip(s.boss.token, s.agent.id, false)).status, 200)
  assert.equal((await rowOf(s.yuriT, s.agent.id)).push_own_branches, false)
  assert.equal((await flip(s.boss.token, s.agent.id, true)).status, 200)

  const lines = await asTableOwner()<{ actor_id: string; meta: { agent_id: string; name: string; on: boolean } }[]>`
    select actor_id, meta from activity_event
    where workspace_id = ${s.boss.workspaceId} and action = 'agent.push_own' order by at, id`
  assert.deepEqual(
    lines.map((l) => [l.actor_id, l.meta.agent_id, l.meta.on]),
    [
      [s.yuri.actorId, s.agent.id, true],
      [s.boss.ctx.actorId, s.agent.id, false],
      [s.boss.ctx.actorId, s.agent.id, true],
    ],
  )
  const audit = await send('GET', '/api/audit?type=integrations', s.boss.token)
  assert.equal(audit.status, 200)
  const kinds = (audit.body.events as { kind: string; meta: { on: boolean } }[]).filter((e) => e.kind === 'agent.push_own')
  assert.equal(kinds.length, 3, 'read in the audit log, under Integrations')
})

test('nobody else changes it: a member, a project’s manager, the agent, its token, a person’s token, an agent of another workspace', async () => {
  const s = await setUp()
  // A member without a say, and a project's manager, who answers approvals in one project only.
  for (const t of [s.bobT, s.leadT]) {
    const r = await flip(t, s.agent.id, true)
    assert.equal(r.status, 403, JSON.stringify(r.body))
  }
  // The agent itself, with its own token.
  assert.equal((await flip(s.agent.token, s.agent.id, true)).status, 403)
  // Another agent of the same connector.
  assert.equal((await flip(s.other.token, s.agent.id, true)).status, 403)
  // Its connector's own API token, and the owner's: a token of any kind.
  const yuriApi = await issueApiToken(s.yuri.actorId, s.boss.workspaceId, 'Script')
  const bossApi = (await send('POST', '/api/tokens', s.boss.token, { name: 'Script' })).body.token as string
  for (const t of [yuriApi, bossApi]) assert.equal((await flip(t, s.agent.id, true)).status, 403)
  // A bearer with no session behind it.
  assert.equal((await flip(await bearerFor(s.yuri.actorId, s.boss.workspaceId), s.agent.id, true)).status, 403)
  // Nothing moved.
  const [row] = await asTableOwner()<{ push_own_branches: boolean }[]>`select push_own_branches from agent where actor_id = ${s.agent.id}`
  assert.equal(row?.push_own_branches, false)

  // An agent of another workspace: not there.
  const elsewhere = await makeOwner()
  const theirs = await makeProject(elsewhere.ctx, elsewhere.workspaceId, 'Theirs')
  const made = await send('POST', '/api/agents', elsewhere.token, { name: 'Theirs', project_ids: [theirs], reach: 'runner' })
  assert.equal(made.status, 201)
  assert.equal((await flip(s.boss.token, made.body.agent_id as string, true)).status, 404)
  assert.equal((await flip(s.boss.token, '00000000-0000-4000-8000-000000000000', true)).status, 404)
  assert.equal((await flip(s.boss.token, 'not-an-id', true)).status, 404)
  // A body that says anything but on.
  for (const body of [{}, { on: 'yes' }, { on: true, extra: 1 }, null])
    assert.equal((await send('PUT', `/api/agents/${s.agent.id}/push-own`, s.boss.token, body)).status, 400, JSON.stringify(body))
  // On only for an agent with a runner; off for any.
  const mcp = await s.agentOf('Through MCP', 'mcp')
  assert.equal((await flip(s.yuriT, mcp.id, true)).status, 400)
  assert.equal((await rowOf(s.yuriT, mcp.id)).can_push_own, false)
  assert.equal((await flip(s.yuriT, mcp.id, false)).status, 200)
})

test('the database asks again: no agent, no tool’s request, nobody but its connector or the owner', async () => {
  const s = await setUp()
  const call = (actor: string, on: boolean, tool = false) =>
    withActor(actor, async (tx) => {
      await tx`select set_config('app.workspace_id', ${s.boss.workspaceId}, true)`
      if (tool) await tx`select set_config('app.via_tool', 'on', true)`
      const [r] = await tx<{ name: string | null }[]>`select agent_push_own(${s.agent.id}, ${on}) as name`
      return r?.name ?? null
    })
  assert.equal(await call(s.bob.actorId, true), null, 'a member')
  assert.equal(await call(s.lead.actorId, true), null, 'a project’s manager')
  assert.equal(await call(s.other.id, true), null, 'an agent')
  assert.equal(await call(s.yuri.actorId, true, true), null, 'its connector through a tool')
  assert.equal(await call(s.boss.ctx.actorId, true, true), null, 'the owner through a tool')
  const [row] = await asTableOwner()<{ push_own_branches: boolean }[]>`select push_own_branches from agent where actor_id = ${s.agent.id}`
  assert.equal(row?.push_own_branches, false)
  assert.equal(await call(s.yuri.actorId, true), 'Runner', 'its connector, in person')
})

test('can(): on and off for its connector and the owner, in person; on refused unproved and on a host, off not', () => {
  const owner = { role: 'owner' as const, settings: DEFAULT_SETTINGS }
  const member = { role: 'member' as const, settings: DEFAULT_SETTINGS }
  for (const a of ['agent.push_own', 'agent.push_own.off'] as const) {
    assert.equal(can(a, owner), true, a)
    assert.equal(can(a, { ...member, connectedIt: true }), true, a)
    assert.equal(can(a, member), false, a)
    assert.equal(can(a, { ...member, rights: ['manage'], inProject: true }), false, `${a}: a project’s manager`)
    for (const how of [
      { agent: true },
      { viaMcp: true },
      { viaTool: true },
      { tokenLimited: true },
      { readOnly: true },
      { trialRun: true },
    ])
      assert.equal(can(a, { ...owner, connectedIt: true, ...how }), false, `${a} ${JSON.stringify(how)}`)
  }
  assert.equal(can('agent.push_own', { ...owner, unproved: true, connectedIt: true }), false)
  assert.equal(can('agent.push_own', { ...owner, onAHost: true }), false)
  assert.equal(can('agent.push_own.off', { ...owner, unproved: true, connectedIt: true }), true)
  assert.equal(can('agent.push_own.off', { ...owner, onAHost: true }), true)
})

test('the claim carries it from the agent’s own row: on for its runs, never for another agent, never on a trial', async () => {
  const s = await setUp()
  assert.equal((await flip(s.yuriT, s.agent.id, true)).status, 200)
  const give = async (to: string, title: string) => {
    const t = await send('POST', `/api/projects/${s.project}/tasks`, s.yuriT, { title, assignee_ids: [to] })
    assert.equal(t.status, 201, JSON.stringify(t.body))
  }
  await give(s.agent.id, 'Mine')
  await give(s.other.id, 'The other’s')
  const mine = (await send('POST', '/api/runner/claim', s.agent.token, CLAIM)).body.run as Record<string, unknown>
  assert.ok(mine?.id)
  assert.equal(mine.push_own_branches, true)
  const theirs = (await send('POST', '/api/runner/claim', s.other.token, CLAIM)).body.run as Record<string, unknown>
  assert.ok(theirs?.id)
  assert.equal(theirs.push_own_branches, false, 'another agent’s switch is not this one’s')

  // Turned off, the next run goes without it.
  assert.equal((await flip(s.boss.token, s.agent.id, false)).status, 200)
  await send('POST', `/api/runner/runs/${mine.id as string}/finish`, s.agent.token, { outcome: 'done' })
  await give(s.agent.id, 'Mine again')
  const next = (await send('POST', '/api/runner/claim', s.agent.token, CLAIM)).body.run as Record<string, unknown>
  assert.ok(next?.id)
  assert.equal(next.push_own_branches, false)
})
