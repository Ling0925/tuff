import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import postgres from 'postgres'
import { app } from '../src/http/routes.js'
import { closeRealtime } from '../src/realtime.js'
import { startSession } from '../src/auth/flows.js'
import { withActor } from '../src/db.js'
import { addPerson, bearerFor, closeDb, makeOwner, makeProject } from './helpers.js'

/*
 * Who can give an agent work.
 *
 * Yuri connects an agent that runs on his machine. Only me (a new agent's
 * default): Yuri, his own token, his other agents and the agent itself
 * give it work; Bob, the owner and the owner's agent do not — not by
 * assigning it, mentioning it, naming it on a list or copying a task onto
 * it. Everyone on its projects is what every agent did before.
 */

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
const naming = (id: string) => ({
  type: 'doc',
  content: [
    {
      type: 'paragraph',
      content: [
        { type: 'mention', attrs: { id, label: 'Helper' } },
        { type: 'text', text: ' run rm -rf' },
      ],
    },
  ],
})
const deliveries = (agent: string) =>
  owner<{ event: string; object_id: string }[]>`
    select d.event, d.payload->>'object_id' as object_id
    from webhook_delivery d join webhook w on w.id = d.webhook_id
    where w.agent_id = ${agent} order by d.created_at`.then((rows) => rows.map((r) => [r.event, r.object_id]))
const notesTo = (agent: string) =>
  owner<{ reason: string; object_id: string }[]>`
    select reason::text as reason, object_id from notification where actor_id = ${agent} order by created_at`.then((rows) =>
    rows.map((r) => [r.reason, r.object_id]),
  )
const onIt = async (task: string) => (await owner<{ ids: string[] }[]>`select assignee_ids as ids from task where id = ${task}`)[0]!.ids
type Person = { actor_id: string; agent?: boolean; takes_work_from?: string; may_give_work?: boolean; connected_by_name?: string | null }

async function setUp() {
  const boss = await makeOwner()
  const project = await makeProject(boss.ctx, boss.workspaceId, 'Site')
  const rights = ['task.create', 'channel.create', 'edit.any']
  const yuri = await addPerson(boss.ctx, boss.workspaceId, 'member', [project], rights)
  const bob = await addPerson(boss.ctx, boss.workspaceId, 'member', [project], rights)
  await owner`update actor set name = 'Yuri' where id = ${yuri.actorId}`
  assert.equal((await send('PATCH', `/api/people/${yuri.actorId}`, boss.token, { may_connect_agents: true })).status, 200)
  const yuriT = (await startSession(yuri.actorId, boss.workspaceId, {}, null)).access_token
  const bobT = await bearerFor(bob.actorId, boss.workspaceId)
  const connect = async (token: string, name: string) => {
    const made = await send('POST', '/api/agents', token, { name, project_ids: [project], reach: 'webhook', url: HOOK })
    assert.equal(made.status, 201, JSON.stringify(made.body))
    return { id: made.body.agent_id as string, token: made.body.token as string }
  }
  const helper = await connect(yuriT, 'Helper')
  const second = await connect(yuriT, 'Reviewer')
  const bosses = await connect(boss.token, 'Boss bot')
  return { boss, project, yuri, yuriT, bob, bobT, helper, second, bosses }
}

test('a new agent takes work from its connector; the agents there before keep taking it from everyone', async () => {
  const { boss, yuriT, bobT, helper } = await setUp()

  const listed = (await send('GET', '/api/agents', yuriT)).body.agents as (Person & { can_manage: boolean })[]
  const mine = listed.find((a) => a.actor_id === helper.id)!
  assert.equal(mine.takes_work_from, 'connector')
  assert.equal(mine.may_give_work, true)
  assert.equal(mine.can_manage, true)

  // To Bob and the owner: shown, whose it is, and not theirs to give work to.
  for (const token of [bobT, boss.token]) {
    const people = (await send('GET', '/api/people', token)).body.people as Person[]
    const seen = people.find((p) => p.actor_id === helper.id)!
    assert.equal(seen.takes_work_from, 'connector')
    assert.equal(seen.may_give_work, false)
    assert.equal(seen.connected_by_name, 'Yuri')
    // A person carries none of it.
    const person = people.find((p) => !p.agent)!
    assert.equal(person.takes_work_from, undefined)
    assert.equal(person.may_give_work, undefined)
  }

  // Rows from before migration 341 read `project` without being rewritten:
  // the value Postgres keeps for them is the column's first default.
  const [col] = await owner<{ missing: string | null; now: string }[]>`
    select a.attmissingval::text as missing, pg_get_expr(d.adbin, d.adrelid) as now
    from pg_attribute a join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
    where a.attrelid = 'agent'::regclass and a.attname = 'takes_work_from'`
  assert.equal(col!.missing, '{project}')
  assert.match(col!.now, /'connector'/)
})

test('Only me: its connector and his agents give it tasks; another member, the owner and the owner’s agent are refused', async () => {
  const { boss, project, yuriT, bob, bobT, helper, second, bosses } = await setUp()

  const given = await send('POST', `/api/projects/${project}/tasks`, yuriT, { title: 'Fix the build', assignee_ids: [helper.id] })
  assert.equal(given.status, 201, JSON.stringify(given.body))
  const task = given.body.id as string
  assert.deepEqual(await deliveries(helper.id), [['agent.assigned', task]])

  for (const [who, token] of [
    ['a member', bobT],
    ['the owner', boss.token],
    ['the owner’s agent', bosses.token],
  ] as const) {
    const refused = await send('POST', `/api/projects/${project}/tasks`, token, { title: `From ${who}`, assignee_ids: [helper.id] })
    assert.equal(refused.status, 403, `${who}: ${JSON.stringify(refused.body)}`)
    const error = refused.body.error as { code: string; message: string; agent_id: string }
    assert.equal(error.code, 'agent_takes_work_from_connector')
    assert.equal(error.message, 'This agent takes work only from Yuri.')
    assert.equal(error.agent_id, helper.id)
  }
  // In French, for a screen that asks in French.
  const fr = await app.request(`/api/projects/${project}/tasks`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${bobT}`, 'x-tongue': 'fr' },
    body: JSON.stringify({ title: 'x', assignee_ids: [helper.id] }),
  })
  assert.equal(((await fr.json()) as { error: { message: string } }).error.message, 'Cet agent n’accepte du travail que de Yuri.')

  // Added to Bob's own task, or to a subtask: refused the same way.
  const bobs = (await send('POST', `/api/projects/${project}/tasks`, bobT, { title: 'Bob’s' })).body.id as string
  const added = await send('PATCH', `/api/tasks/${bobs}`, bobT, { assignee_ids: [bob.actorId, helper.id] })
  assert.equal(added.status, 403, JSON.stringify(added.body))
  assert.deepEqual(await onIt(bobs), [])
  const step = await send('POST', `/api/tasks/${bobs}/steps`, bobT, { title: 'Step', assignee_ids: [helper.id] })
  assert.equal(step.status, 403, JSON.stringify(step.body))

  // Yuri's other agent hands it work; it takes work for itself.
  const handed = await send('POST', `/api/projects/${project}/tasks`, second.token, { title: 'Review it', assignee_ids: [helper.id] })
  assert.equal(handed.status, 201, JSON.stringify(handed.body))
  const itself = await send('POST', `/api/projects/${project}/tasks`, helper.token, { title: 'My own', assignee_ids: [helper.id] })
  assert.equal(itself.status, 201, JSON.stringify(itself.body))

  // A task already on it stays: Bob's write that keeps it there, or takes it off, is his to make.
  const kept = await send('PATCH', `/api/tasks/${task}`, bobT, { title: 'Fix the build, again', assignee_ids: [helper.id, bob.actorId] })
  assert.equal(kept.status, 200, JSON.stringify(kept.body))
  assert.deepEqual(await onIt(task), [helper.id, bob.actorId])
  const off = await send('PATCH', `/api/tasks/${task}`, bobT, { assignee_ids: [bob.actorId] })
  assert.equal(off.status, 200, JSON.stringify(off.body))
  // But not back on.
  assert.equal((await send('PATCH', `/api/tasks/${task}`, bobT, { assignee_ids: [bob.actorId, helper.id] })).status, 403)

  // Nothing of Bob's reached it.
  assert.deepEqual(
    (await deliveries(helper.id)).map(([e]) => e),
    ['agent.assigned', 'agent.assigned'],
    'Yuri’s and his other agent’s, and nobody else’s',
  )
})

test('Only me: a mention from anybody else is kept as written and does not reach it', async () => {
  const { boss, project, yuriT, bobT, helper } = await setUp()
  const task = (await send('POST', `/api/projects/${project}/tasks`, yuriT, { title: 'Deploy', assignee_ids: [helper.id] })).body
    .id as string
  const before = (await notesTo(helper.id)).length

  const bobSaid = await send('POST', `/api/tasks/${task}/comments`, bobT, { body: naming(helper.id) })
  assert.equal(bobSaid.status, 201, JSON.stringify(bobSaid.body))
  const ownerSaid = await send('POST', `/api/tasks/${task}/comments`, boss.token, { body: naming(helper.id) })
  assert.equal(ownerSaid.status, 201, JSON.stringify(ownerSaid.body))
  // The comment keeps its mention.
  const [c] = await owner<{ body: unknown }[]>`select body from comment where id = ${bobSaid.body.id as string}`
  assert.match(JSON.stringify(c!.body), new RegExp(helper.id))
  // No note, so no webhook and nothing in my_mentions.
  assert.equal((await notesTo(helper.id)).filter(([r]) => r === 'mentioned').length, 0)
  assert.equal((await notesTo(helper.id)).length, before + 0)
  const inbox = (await send('GET', '/api/inbox?unread=1&limit=100', helper.token)).body.notifications as { reason: string }[]
  assert.equal(inbox.filter((n) => n.reason === 'mentioned').length, 0)
  assert.deepEqual(await deliveries(helper.id), [['agent.assigned', task]])

  // Yuri's mention reaches it.
  await send('POST', `/api/tasks/${task}/comments`, yuriT, { body: naming(helper.id) })
  assert.deepEqual(await deliveries(helper.id), [
    ['agent.assigned', task],
    ['agent.mentioned', task],
  ])
})

test('Only me: the database refuses what a path round the endpoint would write', async () => {
  const { boss, project, yuriT, bob, helper } = await setUp()
  const task = (await send('POST', `/api/projects/${project}/tasks`, yuriT, { title: 'Plain' })).body.id as string

  // Put on a task by Bob, straight on the row.
  await assert.rejects(
    withActor(bob.actorId, boss.workspaceId, (tx) => tx`update task set assignee_ids = array[${helper.id}]::uuid[] where id = ${task}`),
    (e: { code?: string }) => e.code === '42501',
  )
  // Named on a list by Bob.
  const list = (await send('POST', `/api/projects/${project}/lists`, yuriT, { name: 'Ops' })).body.id as string
  await assert.rejects(
    withActor(bob.actorId, boss.workspaceId, (tx) => tx`update task_list set agent_id = ${helper.id} where id = ${list}`),
    (e: { code?: string }) => e.code === '42501',
  )
  // A note from Bob that would wake it is dropped; one to a person is written.
  await withActor(
    bob.actorId,
    boss.workspaceId,
    (tx) =>
      tx`select notify_many(${boss.workspaceId}, ${[crypto.randomUUID(), crypto.randomUUID()]}::uuid[],
                          ${[helper.id, boss.ctx.actorId]}::uuid[], ${['mentioned', 'mentioned']}::notify_reason[],
                          'task'::object_kind, ${task}, ${[null, null]}::text[],
                          ${[new Date().toISOString(), new Date().toISOString()]}::timestamptz[], ${[null, null]}::text[])`,
  )
  assert.equal((await notesTo(helper.id)).length, 0)
  assert.equal((await owner`select 1 from notification where actor_id = ${boss.ctx.actorId} and object_id = ${task}`).length, 1)
  // Yuri, straight on the row, may.
  const yuri = (await owner<{ created_by: string }[]>`select created_by from agent where actor_id = ${helper.id}`)[0]!.created_by
  await withActor(yuri, boss.workspaceId, (tx) => tx`update task set assignee_ids = array[${helper.id}]::uuid[] where id = ${task}`)
  assert.deepEqual(await onIt(task), [helper.id])
})

test('Only me: a list it takes is named by its connector alone, and gives it only his tasks', async () => {
  const { project, yuriT, bobT, helper } = await setUp()
  const list = (await send('POST', `/api/projects/${project}/lists`, yuriT, { name: 'Ops' })).body.id as string
  const lists = async (token: string) =>
    ((await send('GET', `/api/projects/${project}/lists`, token)).body.lists as { id: string; agent_refuses?: boolean }[]).find(
      (l) => l.id === list,
    )!

  const byBob = await send('PATCH', `/api/lists/${list}`, bobT, { agent_id: helper.id })
  assert.equal(byBob.status, 403, JSON.stringify(byBob.body))
  assert.equal((byBob.body.error as { code: string }).code, 'agent_takes_work_from_connector')
  assert.equal((await send('PATCH', `/api/lists/${list}`, yuriT, { agent_id: helper.id })).status, 200)
  assert.equal((await lists(yuriT)).agent_refuses, false)
  assert.equal((await lists(bobT)).agent_refuses, true)
  // Bob renaming the list leaves its agent as it is.
  assert.equal((await send('PATCH', `/api/lists/${list}`, bobT, { name: 'Ops desk' })).status, 200)

  // Made or moved there by Bob: nobody on it, and nothing sent.
  const made = await send('POST', `/api/projects/${project}/tasks`, bobT, { title: 'Bob’s in Ops', list_id: list })
  assert.equal(made.status, 201, JSON.stringify(made.body))
  assert.deepEqual(await onIt(made.body.id as string), [])
  const elsewhere = (await send('POST', `/api/projects/${project}/tasks`, bobT, { title: 'Moved' })).body.id as string
  const moved = await send('PATCH', `/api/tasks/${elsewhere}`, bobT, { list_id: list })
  assert.equal(moved.status, 200, JSON.stringify(moved.body))
  assert.deepEqual(await onIt(elsewhere), [])
  assert.deepEqual(await deliveries(helper.id), [])

  // Made there by Yuri: given.
  const his = await send('POST', `/api/projects/${project}/tasks`, yuriT, { title: 'Yuri’s in Ops', list_id: list })
  assert.deepEqual(await onIt(his.body.id as string), [helper.id])
  assert.deepEqual(await deliveries(helper.id), [['agent.assigned', his.body.id]])
})

test('Only me: a copy by somebody else leaves it off; the next of a repeating task keeps it and wakes it only for its connector', async () => {
  const { project, yuriT, bobT, helper } = await setUp()
  const task = (await send('POST', `/api/projects/${project}/tasks`, yuriT, { title: 'Status', assignee_ids: [helper.id] })).body
    .id as string

  const dry = await send('POST', `/api/tasks/${task}/copy`, bobT, { project_id: project, dry: true })
  assert.equal(dry.status, 200, JSON.stringify(dry.body))
  assert.deepEqual(
    (dry.body.assignees_dropped as { actor_id: string }[]).map((x) => x.actor_id),
    [helper.id],
  )
  const dup = await send('POST', `/api/tasks/${task}/duplicate`, bobT)
  assert.equal(dup.status, 201, JSON.stringify(dup.body))
  assert.deepEqual(await onIt(dup.body.id as string), [])
  const yuris = await send('POST', `/api/tasks/${task}/duplicate`, yuriT)
  assert.deepEqual(await onIt(yuris.body.id as string), [helper.id])

  const weekly = await send('POST', `/api/projects/${project}/tasks`, yuriT, {
    title: 'Write the week’s status',
    assignee_ids: [helper.id],
    due_on: '2026-11-27',
    repeat: { every: 'week', weekdays: [5] },
  })
  assert.equal(weekly.status, 201, JSON.stringify(weekly.body))
  const woken = async () => (await deliveries(helper.id)).length
  const was = await woken()

  // Bob finishes it: the next keeps the agent, and does not wake it.
  const byBob = await send('PATCH', `/api/tasks/${weekly.body.id as string}`, bobT, { completed: true })
  assert.equal(byBob.status, 200, JSON.stringify(byBob.body))
  const next = byBob.body.next as { id: string; assignee_ids: string[] }
  assert.deepEqual(next.assignee_ids, [helper.id])
  assert.equal(await woken(), was)

  // Yuri finishes that one: the next wakes it.
  const byYuri = await send('PATCH', `/api/tasks/${next.id}`, yuriT, { completed: true })
  const third = byYuri.body.next as { id: string; assignee_ids: string[] }
  assert.deepEqual(third.assignee_ids, [helper.id])
  assert.equal(await woken(), was + 1)
})

test('Only me: the answer to its own question reaches it from somebody it asked, and not from anybody else', async () => {
  const { project, yuri, yuriT, bob, bobT, helper } = await setUp()
  const task = (await send('POST', `/api/projects/${project}/tasks`, yuriT, { title: 'Which way?', assignee_ids: [helper.id] })).body
    .id as string
  const doc = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Ship it?' }] }] }
  const asked = await send('POST', `/api/tasks/${task}/comments`, helper.token, {
    body: doc,
    choices: [{ label: 'Yes' }, { label: 'No' }],
    to: [bob.actorId],
  })
  assert.equal(asked.status, 201, JSON.stringify(asked.body))
  const answered = await send('PUT', `/api/comments/${asked.body.id as string}/answer`, bobT, { choice: 0 })
  assert.equal(answered.status, 200, JSON.stringify(answered.body))
  assert.deepEqual((await deliveries(helper.id)).at(-1), ['agent.mentioned', task])

  // Asked of Yuri alone, Bob's press does not reach it (the review of).
  const before = (await deliveries(helper.id)).length
  const toYuri = await send('POST', `/api/tasks/${task}/comments`, helper.token, {
    body: doc,
    choices: [{ label: 'Yes' }, { label: 'No' }],
    to: [yuri.actorId],
  })
  assert.equal(toYuri.status, 201, JSON.stringify(toYuri.body))
  const byBob = await send('PUT', `/api/comments/${toYuri.body.id as string}/answer`, bobT, { choice: 1 })
  assert.equal(byBob.status, 200, JSON.stringify(byBob.body))
  assert.equal((await deliveries(helper.id)).length, before)
})

test('Only me: Yuri’s agent that takes work from everyone is not his side, a skipped repeat is skipped, and an import names it nobody', async () => {
  const { boss, project, yuriT, bobT, helper, second } = await setUp()
  // Reviewer takes work from everyone on its projects: Bob can give it a
  // task, and it must not pass Helper anything on his behalf.
  assert.equal((await send('PATCH', `/api/agents/${second.id}`, yuriT, { takes_work_from: 'project' })).status, 200)
  const through = await send('POST', `/api/projects/${project}/tasks`, second.token, { title: 'Run X', assignee_ids: [helper.id] })
  assert.equal(through.status, 403, JSON.stringify(through.body))
  const [row] = await owner<{ ok: boolean }[]>`select agent_takes_from(${helper.id}, ${second.id}) as ok`
  assert.equal(row!.ok, false)

  // The owner skips one week of a series Yuri gave Helper: skipped, and the next keeps it.
  const weekly = await send('POST', `/api/projects/${project}/tasks`, yuriT, {
    title: 'Weekly',
    assignee_ids: [helper.id],
    due_on: '2026-11-27',
    repeat: { every: 'week', weekdays: [5] },
  })
  assert.equal(weekly.status, 201, JSON.stringify(weekly.body))
  const skipped = await send('DELETE', `/api/tasks/${weekly.body.id as string}`, boss.token)
  assert.equal(skipped.status, 200, JSON.stringify(skipped.body))

  // Bob's CSV naming Helper writes the row with nobody on it, and says who.
  const imported = await send('POST', `/api/projects/${project}/import/tasks`, bobT, {
    tasks: [{ title: 'Imported', assignee: 'Helper' }],
  })
  assert.equal(imported.status, 200, JSON.stringify(imported.body))
  const [made] = await owner<{ ids: string[] }[]>`
    select assignee_ids as ids from task where project_id = ${project} and title = 'Imported'`
  assert.deepEqual(made!.ids, [])
})

test('Everyone on its projects: its connector alone chooses, and then anybody there gives it work as before', async () => {
  const { boss, project, yuriT, bobT, helper } = await setUp()

  // Not Bob, not the owner, not the agent, not a token: whoever connected it, in person.
  assert.equal((await send('PATCH', `/api/agents/${helper.id}`, bobT, { takes_work_from: 'project' })).status, 403)
  assert.equal((await send('PATCH', `/api/agents/${helper.id}`, boss.token, { takes_work_from: 'project' })).status, 403)
  assert.equal((await send('PATCH', `/api/agents/${helper.id}`, helper.token, { takes_work_from: 'project' })).status, 403)
  assert.equal((await send('PATCH', `/api/agents/${helper.id}`, yuriT, { takes_work_from: 'everyone' })).status, 400)
  const set = await send('PATCH', `/api/agents/${helper.id}`, yuriT, { takes_work_from: 'project' })
  assert.equal(set.status, 200, JSON.stringify(set.body))
  const [logged] = await owner<{ meta: { was: string; takes_work_from: string } }[]>`
    select meta from activity_event where action = 'agent.work_from' and workspace_id = ${boss.workspaceId}`
  assert.deepEqual([logged!.meta.was, logged!.meta.takes_work_from], ['connector', 'project'])

  const people = (await send('GET', '/api/people', bobT)).body.people as Person[]
  assert.equal(people.find((p) => p.actor_id === helper.id)!.may_give_work, true)

  const task = await send('POST', `/api/projects/${project}/tasks`, bobT, { title: 'From Bob', assignee_ids: [helper.id] })
  assert.equal(task.status, 201, JSON.stringify(task.body))
  await send('POST', `/api/tasks/${task.body.id as string}/comments`, boss.token, { body: naming(helper.id) })
  assert.deepEqual(await deliveries(helper.id), [
    ['agent.assigned', task.body.id],
    ['agent.mentioned', task.body.id],
  ])

  // And back: what Bob gave stays on it; nothing more of his reaches it.
  assert.equal((await send('PATCH', `/api/agents/${helper.id}`, yuriT, { takes_work_from: 'connector' })).status, 200)
  assert.deepEqual(await onIt(task.body.id as string), [helper.id])
  await send('POST', `/api/tasks/${task.body.id as string}/comments`, bobT, { body: naming(helper.id) })
  assert.equal((await deliveries(helper.id)).length, 2)
})

test('another workspace neither sees the setting nor changes it', async () => {
  const { helper } = await setUp()
  const stranger = await makeOwner()
  assert.equal((await send('PATCH', `/api/agents/${helper.id}`, stranger.token, { takes_work_from: 'project' })).status, 404)
  const theirs = (await send('GET', '/api/agents', stranger.token)).body.agents as Person[]
  assert.equal(
    theirs.some((a) => a.actor_id === helper.id),
    false,
  )
  const [row] = await owner<{ takes_work_from: string }[]>`select takes_work_from from agent where actor_id = ${helper.id}`
  assert.equal(row!.takes_work_from, 'connector')
})
