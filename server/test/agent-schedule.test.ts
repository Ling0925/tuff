import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import postgres from 'postgres'
import { app } from '../src/http/routes.js'
import { RUNNER } from '../src/http/runner.js'
import { closeRealtime } from '../src/realtime.js'
import { issueApiToken, startSession } from '../src/auth/flows.js'
import { missedRuns, scheduleDue } from '../src/schedule.js'
import { addPerson, closeDb, makeOwner, makeProject } from './helpers.js'

/*
 * A time on a task's repeat wakes the agents on it by itself, as whoever
 * set it. Every refusal below is
 * a door somebody could try: an agent, a token, a person the agent does
 * not take work from, a setter who can no longer read the task.
 */

RUNNER.wait = 100
RUNNER.poll = 30

const owner = postgres(process.env.DATABASE_URL!, { max: 1, onnotice: () => {} })
after(async () => {
  await owner.end()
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
const HOOK = 'https://93.184.215.14/tuff'
const HELLO = {
  machine: 'MacBook-Pro',
  version: '0.5.0',
  clis: [{ name: 'claude', version: '2.1.332', path: '/usr/local/bin/claude', outdated: false }],
  running: [],
}
const CLAIM = { machine: 'MacBook-Pro', cli: 'claude', cli_version: '2.1.332' }
const WEEKDAYS = { every: 'week', weekdays: [1, 2, 3, 4, 5] }

const taskRow = (id: string) =>
  owner<
    {
      repeat: unknown
      repeat_at: Record<string, unknown> | null
      repeat_by: string | null
      repeat_run_at: Date | null
      repeat_ran_at: Date | null
      completed_at: Date | null
    }[]
  >`
    select repeat, repeat_at, repeat_by, repeat_run_at, repeat_ran_at, completed_at from task where id = ${id}`.then((r) => r[0]!)
const runsOn = (task: string) =>
  owner<
    {
      id: string
      state: string
      by_id: string | null
      scheduled_for: Date | null
      run_now: boolean
      expires_at: Date | null
      error_code: string | null
    }[]
  >`
    select id, state, by_id, scheduled_for, run_now, expires_at, error_code from agent_run where object_id = ${task} order by queued_at, id`
/* The time has come: its next run put a minute back. */
const due = (task: string) => owner`update task set repeat_run_at = now() - interval '1 minute', repeat_ran_at = null where id = ${task}`

async function setUp() {
  const boss = await makeOwner()
  const project = await makeProject(boss.ctx, boss.workspaceId, 'Audits')
  const rights = ['task.create', 'channel.create', 'edit.any']
  const yuri = await addPerson(boss.ctx, boss.workspaceId, 'member', [project], rights)
  assert.equal((await send('PATCH', `/api/people/${yuri.actorId}`, boss.token, { may_connect_agents: true })).status, 200)
  const yuriT = (await startSession(yuri.actorId, boss.workspaceId, {}, null)).access_token
  /* Yuri's agent, on his Mac, taking work from him alone — the default. */
  const made = await send('POST', '/api/agents', yuriT, { name: 'Auditor', project_ids: [project], reach: 'runner' })
  assert.equal(made.status, 201, JSON.stringify(made.body))
  const agent = { id: made.body.agent_id as string, token: made.body.token as string }
  assert.equal((await send('POST', '/api/runner/hello', agent.token, HELLO)).status, 200)
  return { boss, project, yuri, yuriT, agent }
}

/** A task given to the agent, its first wake taken and finished, so what is queued after is the schedule's. */
async function givenTask(token: string, project: string, agent: { id: string; token: string }, extra: Record<string, unknown> = {}) {
  const made = await send('POST', `/api/projects/${project}/tasks`, token, {
    title: 'Audit the code for security',
    assignee_ids: [agent.id],
    repeat: WEEKDAYS,
    ...extra,
  })
  assert.equal(made.status, 201, JSON.stringify(made.body))
  const claimed = await send('POST', '/api/runner/claim', agent.token, CLAIM)
  assert.equal(claimed.status, 200, JSON.stringify(claimed.body))
  const run = claimed.body.run as { id: string }
  assert.equal((await send('POST', `/api/runner/runs/${run.id}/finish`, agent.token, { outcome: 'done' })).status, 200)
  return made.body.id as string
}

test('a time is set by a person the agent takes work from, and is theirs; nobody else, no agent and no token sets one', async () => {
  const { boss, project, yuri, yuriT, agent } = await setUp()
  const id = await givenTask(yuriT, project, agent)

  // The owner may edit the task, but Yuri's agent takes work from Yuri alone.
  const refused = await send('PATCH', `/api/tasks/${id}`, boss.token, { repeat_at: { time: '09:00' } })
  assert.equal(refused.status, 403, JSON.stringify(refused.body))
  assert.equal((refused.body.error as { code: string }).code, 'agent_takes_work_from_connector')

  // The agent itself, and a token of Yuri's own, never: a person's press.
  assert.equal((await send('PATCH', `/api/tasks/${id}`, agent.token, { repeat_at: { time: '09:00' } })).status, 403)
  const yuriTool = await issueApiToken(yuri.actorId, boss.workspaceId, 'script')
  assert.equal((await send('PATCH', `/api/tasks/${id}`, yuriTool, { repeat_at: { time: '09:00' } })).status, 403)
  assert.equal((await taskRow(id)).repeat_at, null)

  // Yuri sets it, in the zone his clock reads: his, with its next run worked out.
  const set = await send('PATCH', `/api/tasks/${id}`, yuriT, { repeat_at: { time: '09:00', zone: 'Europe/Paris', wait: 60 } })
  assert.equal(set.status, 200, JSON.stringify(set.body))
  const row = await taskRow(id)
  assert.deepEqual(row.repeat_at, { time: '09:00', zone: 'Europe/Paris', wait: 60 })
  assert.equal(row.repeat_by, yuri.actorId)
  assert.ok(row.repeat_run_at && row.repeat_run_at.getTime() > Date.now())
  const answered = set.body.task as { repeat_at: unknown; repeat_by: string; repeat_run_at: string }
  assert.equal(answered.repeat_by, yuri.actorId)
  assert.ok(answered.repeat_run_at)

  // The owner changing the days leaves it Yuri's; taking the time off is the owner's to do.
  assert.equal((await send('PATCH', `/api/tasks/${id}`, boss.token, { repeat: { every: 'day' } })).status, 200)
  assert.equal((await taskRow(id)).repeat_by, yuri.actorId)
  assert.equal((await send('PATCH', `/api/tasks/${id}`, boss.token, { repeat_at: null })).status, 200)
  const off = await taskRow(id)
  assert.equal(off.repeat_at, null)
  assert.equal(off.repeat_by, null)
  assert.equal(off.repeat_run_at, null)

  // A time needs days: no rule, a rule counted from done, a part.
  const bare = await send('POST', `/api/projects/${project}/tasks`, yuriT, { title: 'No rule', repeat_at: { time: '09:00' } })
  assert.equal(bare.status, 400)
  const fromDone = await send('PATCH', `/api/tasks/${id}`, yuriT, {
    repeat: { every: 'day', from: 'done' },
    repeat_at: { time: '09:00' },
  })
  assert.equal(fromDone.status, 400)
  assert.equal((await send('PATCH', `/api/tasks/${id}`, yuriT, { repeat_at: { time: '9am' } })).status, 400)
  assert.equal((await send('PATCH', `/api/tasks/${id}`, yuriT, { repeat_at: { time: '09:00', hours: 5 } })).status, 400)

  // And the row refuses an agent's write, whatever path forgot to ask.
  await assert.rejects(
    owner.begin(async (tx) => {
      await tx`select set_config('app.actor_id', ${agent.id}, true)`
      await tx`update task set repeat_at = '{"time":"09:00","zone":"UTC"}'::jsonb where id = ${id}`
    }),
    /a person's to set/,
  )
})

test('when the time comes the agent is woken as whoever set it: a fresh run that waits until its time is up', async () => {
  const { project, yuri, yuriT, agent } = await setUp()
  const id = await givenTask(yuriT, project, agent, { repeat_at: { time: '09:00', zone: 'UTC', wait: 60 } })
  const before = await taskRow(id)
  assert.equal(before.repeat_by, yuri.actorId)

  await due(id)
  await scheduleDue()
  const runs = await runsOn(id)
  const woke = runs[runs.length - 1]!
  assert.equal(runs.length, 2, 'one more run, on the same task')
  assert.equal(woke.state, 'queued')
  assert.equal(woke.by_id, yuri.actorId)
  assert.ok(woke.scheduled_for, 'said as scheduled')
  assert.equal(woke.run_now, false)
  assert.ok(woke.expires_at && woke.expires_at.getTime() - woke.scheduled_for!.getTime() <= 60 * 60_000 + 1000)
  const after1 = await taskRow(id)
  assert.ok(after1.repeat_run_at && after1.repeat_run_at.getTime() > Date.now(), 'the next one is ahead')
  assert.ok(after1.repeat_ran_at, 'and it says when it last woke anybody')

  // The runner takes it fresh, told it is a scheduled run.
  const claimed = await send('POST', '/api/runner/claim', agent.token, CLAIM)
  assert.equal(claimed.status, 200, JSON.stringify(claimed.body))
  const run = claimed.body.run as { id: string; scheduled_for: string | null; session_id: string | null }
  assert.equal(run.id, woke.id)
  assert.ok(run.scheduled_for)
  assert.equal(run.session_id, null)
  const read = await send('GET', `/api/tasks/${id}/runs`, yuriT)
  const listed = (read.body.runs as { id: string; scheduled_for: string | null; run_now: boolean }[]).find((r) => r.id === woke.id)!
  assert.ok(listed.scheduled_for)

  // The agent finishing the task itself does not stop it, and makes no copy.
  const done = await send('PATCH', `/api/tasks/${id}`, agent.token, { completed: true })
  assert.equal(done.status, 200, JSON.stringify(done.body))
  assert.equal(done.body.next, null)
  const finished = await taskRow(id)
  assert.ok(finished.completed_at)
  assert.ok(finished.repeat && finished.repeat_at, 'it keeps its rule and its time')
  await send('POST', `/api/runner/runs/${run.id}/finish`, agent.token, { outcome: 'done' })
  await due(id)
  await scheduleDue()
  assert.equal((await runsOn(id)).length, 3, 'woken again, done or not')
})

test('a run its runner never took in time is missed, and the claim does not take it late', async () => {
  const { project, yuriT, agent } = await setUp()
  const id = await givenTask(yuriT, project, agent, { repeat_at: { time: '09:00', zone: 'UTC', wait: 15 } })
  await due(id)
  await scheduleDue()
  const [, woke] = await runsOn(id)
  await owner`update agent_run set expires_at = now() - interval '1 second' where id = ${woke!.id}`
  assert.equal((await send('POST', '/api/runner/claim', agent.token, CLAIM)).status, 204)
  assert.ok((await missedRuns()) >= 1)
  const [, missed] = await runsOn(id)
  assert.equal(missed!.state, 'failed')
  assert.equal(missed!.error_code, 'missed')
})

test('a time skipped within fifteen minutes of the last wake, and nothing from a setter who can no longer read the task', async () => {
  const { boss, project, yuri, yuriT, agent } = await setUp()
  const id = await givenTask(yuriT, project, agent, { repeat_at: { time: '09:00', zone: 'UTC' } })
  await owner`update task set repeat_run_at = now() - interval '1 minute', repeat_ran_at = now() - interval '5 minutes' where id = ${id}`
  await scheduleDue()
  assert.equal((await runsOn(id)).length, 1, 'too soon after the last')
  assert.ok((await taskRow(id)).repeat_run_at!.getTime() > Date.now(), 'and it goes on')

  // Yuri taken off the project: he gives nobody work there any more, and it waits.
  await owner`update project_member set deleted_at = now() where project_id = ${project} and actor_id = ${yuri.actorId}`
  await due(id)
  await scheduleDue()
  assert.equal((await runsOn(id)).length, 1)
  const paused = await taskRow(id)
  assert.ok(paused.repeat_at, 'the time is kept')
  assert.equal(paused.repeat_run_at, null, 'and waits for somebody to set it again')
  void boss
})

test('Run now wakes the agent at once, as the person pressing, and not twice in fifteen minutes', async () => {
  const { boss, project, yuriT, agent } = await setUp()
  const plain = await givenTask(yuriT, project, agent)
  assert.equal((await send('POST', `/api/tasks/${plain}/run`, yuriT)).status, 400, 'only a task with a time')

  const id = await givenTask(yuriT, project, agent, { repeat_at: { time: '09:00', zone: 'UTC' } })
  assert.equal((await send('POST', `/api/tasks/${id}/run`, agent.token)).status, 403, 'never an agent')
  const notHis = await send('POST', `/api/tasks/${id}/run`, boss.token)
  assert.equal(notHis.status, 403, 'nor somebody the agent does not take work from')

  const now = await send('POST', `/api/tasks/${id}/run`, yuriT)
  assert.equal(now.status, 200, JSON.stringify(now.body))
  assert.ok(now.body.next_run_at)
  const woke = (await runsOn(id)).at(-1)!
  assert.equal(woke.state, 'queued')
  assert.equal(woke.run_now, true)
  assert.ok(woke.scheduled_for)
  const again = await send('POST', `/api/tasks/${id}/run`, yuriT)
  assert.equal(again.status, 429)
  assert.equal((again.body.error as { code: string }).code, 'too_soon')
})

test('a webhook agent is sent agent.assigned with the moment it was for', async () => {
  const boss = await makeOwner()
  const project = await makeProject(boss.ctx, boss.workspaceId, 'Hooks')
  const made = await send('POST', '/api/agents', boss.token, { name: 'Hooked', project_ids: [project], reach: 'webhook', url: HOOK })
  assert.equal(made.status, 201, JSON.stringify(made.body))
  const agent = made.body.agent_id as string
  const t = await send('POST', `/api/projects/${project}/tasks`, boss.token, {
    title: 'Morning summary',
    assignee_ids: [agent],
    repeat: WEEKDAYS,
    repeat_at: { time: '09:00', zone: 'UTC' },
  })
  assert.equal(t.status, 201, JSON.stringify(t.body))
  const id = t.body.id as string
  await due(id)
  await scheduleDue()
  const sent = await owner<{ event: string; scheduled_for: string | null; chain: string }[]>`
    select d.event, d.payload->>'scheduled_for' as scheduled_for, d.payload->>'chain' as chain
    from webhook_delivery d join webhook w on w.id = d.webhook_id
    where w.agent_id = ${agent} and d.payload->>'object_id' = ${id} order by d.created_at`
  assert.deepEqual(
    sent.map((d) => [d.event, d.scheduled_for !== null, d.chain]),
    [
      ['agent.assigned', false, '0'],
      ['agent.assigned', true, '0'],
    ],
  )
  // Deleting it stops it, with no next one made.
  const gone = await send('DELETE', `/api/tasks/${id}`, boss.token)
  assert.equal(gone.status, 200)
  assert.equal(gone.body.next, undefined)
})
