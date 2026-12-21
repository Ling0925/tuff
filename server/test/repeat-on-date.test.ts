import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import postgres from 'postgres'
import { addDays } from '@tracker/shared-schema'
import { app } from '../src/http/routes.js'
import { closeRealtime } from '../src/realtime.js'
import { OPENING_FAULTS, openBeforeClearing, openOneForTests, openOnDates } from '../src/repeat.js'
import { addManager, bearerFor, closeDb, makeOwner, makeProject, withActor } from './helpers.js'

/*
 * Open on its date. The next one of a
 * repeating task opens when its date comes, done or not, made by the
 * worker's pass as whoever turned the switch on; and a finish and the date
 * never make two for one date.
 *
 * No clock is waited on: a task due in the past is a date that has come,
 * and a day further back is written on the row as the table's owner.
 */

const owner = postgres(process.env.DATABASE_URL!, { max: 1, onnotice: () => {} })

after(async () => {
  await owner.end()
  await closeRealtime()
  await closeDb()
})

type Row = Record<string, any> & { id: string; due_on: string | null }

async function send(method: string, path: string, token: string, body?: unknown) {
  const r = await app.request(`/api${path}`, {
    method,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  return { status: r.status, body: (await r.json().catch(() => ({}))) as Record<string, any> }
}

/* The owner reads UTC, so today is Greenwich's. */
const today = () => new Date().toISOString().slice(0, 10)

async function setUp() {
  const boss = await makeOwner()
  const project = await makeProject(boss.ctx, boss.workspaceId, 'Routine')
  const list = async (name: string, finishes = false) =>
    (await send('POST', `/projects/${project}/lists`, boss.token, { name, finishes })).body.id as string
  const todo = await list('Todo')
  const done = await list('Done', true)
  await withActor(boss.ctx.actorId, (tx) => tx`update app_user set timezone = 'UTC' where actor_id = ${boss.ctx.actorId}`)
  return { ...boss, project, todo, done }
}

const read = async (token: string, id: string) => (await send('GET', `/tasks/${id}`, token)).body as { task: Row; steps: Row[] }
const series = async (token: string, project: string, title: string) =>
  ((await send('GET', `/projects/${project}/tasks`, token)).body.tasks as Row[])
    .filter((t) => t.title === title && !t.parent_id)
    .sort((a, b) => (a.due_on! < b.due_on! ? -1 : a.due_on! > b.due_on! ? 1 : 0))

/** A daily parcel check due yesterday, opening on its date, with a step and a label. */
async function parcels(s: Awaited<ReturnType<typeof setUp>>, title = 'Parcel check') {
  const labelId = (await send('POST', `/projects/${s.project}/labels`, s.token, { name: 'routine' })).body.id as string
  const made = await send('POST', `/projects/${s.project}/tasks`, s.token, {
    title,
    list_id: s.todo,
    due_on: addDays(today(), -1),
    assignee_ids: [s.ctx.actorId],
    labels: [labelId],
    repeat: { every: 'day' },
    repeat_on_date: true,
  })
  assert.equal(made.status, 201)
  const id = made.body.id as string
  const step = await send('POST', `/projects/${s.project}/tasks`, s.token, { title: 'Count the boxes', parent_id: id })
  await send('PATCH', `/tasks/${step.body.id}`, s.token, { completed: true })
  return { id, labelId }
}

test('the switch is kept beside a rule counted from the due date, and its day is walked on to today', async () => {
  const s = await setUp()
  const { id } = await parcels(s)
  const t = (await read(s.token, id)).task
  assert.equal(t.repeat_on_date, true)
  /* Due yesterday: today's has come. */
  assert.equal(t.repeat_opens_on, today())

  /* Due three weeks ago: not twenty days of copies, only today's. */
  await send('PATCH', `/tasks/${id}`, s.token, { due_on: addDays(today(), -21) })
  assert.equal((await read(s.token, id)).task.repeat_opens_on, today())
  /* Due later: the rule's next date after it. */
  await send('PATCH', `/tasks/${id}`, s.token, { due_on: addDays(today(), 5) })
  assert.equal((await read(s.token, id)).task.repeat_opens_on, addDays(today(), 6))

  /* Counted from done, it means nothing and is not kept. */
  await send('PATCH', `/tasks/${id}`, s.token, { repeat: { every: 'day', from: 'done' } })
  let now = (await read(s.token, id)).task
  assert.equal(now.repeat_on_date, false)
  assert.equal(now.repeat_opens_on, null)
  const refused = await send('PATCH', `/tasks/${id}`, s.token, { repeat_on_date: true })
  assert.equal(refused.status, 200)
  assert.equal((await read(s.token, id)).task.repeat_on_date, false, 'beside a rule from done the answer says false')

  /* Back on days, and on; then the rule taken off takes it with it. */
  await send('PATCH', `/tasks/${id}`, s.token, { repeat: { every: 'day' }, repeat_on_date: true })
  now = (await read(s.token, id)).task
  assert.equal(now.repeat_on_date, true)
  await send('PATCH', `/tasks/${id}`, s.token, { repeat: null })
  now = (await read(s.token, id)).task
  assert.equal(now.repeat_on_date, false)
  assert.equal(now.repeat_opens_on, null)

  /* Without a due date it is kept and opens nothing. */
  await send('PATCH', `/tasks/${id}`, s.token, { repeat: { every: 'day' }, repeat_on_date: true })
  await send('PATCH', `/tasks/${id}`, s.token, { due_on: null })
  now = (await read(s.token, id)).task
  assert.equal(now.repeat_on_date, true)
  assert.equal(now.repeat_opens_on, null)
})

test('its date come, the worker opens the next one as a finish would make it, and leaves this one open', async () => {
  const s = await setUp()
  const { id, labelId } = await parcels(s)

  await openOnDates()
  const [old, next] = await series(s.token, s.project, 'Parcel check')
  assert.equal(old!.id, id)
  assert.ok(next, 'the next one is made')
  assert.equal(next.due_on, today())
  assert.equal(next.list_id, s.todo)
  assert.deepEqual(next.assignee_ids, [s.ctx.actorId])
  assert.deepEqual(
    (next.labels as { id: string }[]).map((l) => l.id),
    [labelId],
  )
  assert.deepEqual(next.repeat, { every: 'day' })
  assert.equal(next.repeat_on_date, true, 'the switch handed on')
  assert.equal(next.repeat_opens_on, addDays(today(), 1))
  assert.ok(next.sort_key > old!.sort_key, 'under the one before')
  const full = await read(s.token, next.id)
  assert.deepEqual(
    full.steps.map((p) => [p.title, p.done_at]),
    [['Count the boxes', null]],
    'its steps, none of them done',
  )

  /* The one before stays open and late, gives up the rule, and has no way back. */
  const before = (await read(s.token, id)).task
  assert.equal(before.completed_at, null)
  assert.equal(before.due_on, addDays(today(), -1))
  assert.equal(before.repeat, null)
  assert.equal(before.repeat_on_date, false)
  assert.equal(before.repeat_next_id, null)

  const [line] = await owner<{ actor_id: string; meta: Record<string, unknown> }[]>`
    select actor_id, meta from activity_event where action = 'task.repeat' and object_id = ${next.id}`
  assert.equal(line?.meta.on_date, true)
  assert.equal(line?.meta.from_task_id, id)
  assert.equal(line?.actor_id, s.ctx.actorId, 'made as whoever turned it on')

  /* Another pass the same day: tomorrow's has not come. */
  await openOnDates()
  assert.equal((await series(s.token, s.project, 'Parcel check')).length, 2)

  /* Finishing the one before now makes nothing: the date already made it. */
  const r = await send('PATCH', `/tasks/${id}`, s.token, { completed: true })
  assert.equal(r.status, 200)
  assert.equal(r.body.next ?? null, null)
  /* And reopening it takes nothing back. */
  const back = await send('PATCH', `/tasks/${id}`, s.token, { completed: false })
  assert.equal(back.body.withdrawn ?? null, null)
  assert.equal((await read(s.token, next.id)).task.deleted_at ?? null, null)
  assert.equal((await series(s.token, s.project, 'Parcel check')).length, 2)
})

test('finished before the worker comes, the finish makes today’s and the date makes nothing more', async () => {
  const s = await setUp()
  const { id } = await parcels(s)
  const r = await send('PATCH', `/tasks/${id}`, s.token, { completed: true })
  assert.equal(r.body.next.due_on, today())
  assert.equal(r.body.next.repeat_on_date, true)
  assert.equal(r.body.next.repeat_opens_on, addDays(today(), 1))
  await openOnDates()
  const all = await series(s.token, s.project, 'Parcel check')
  assert.deepEqual(
    all.map((t) => t.due_on),
    [addDays(today(), -1), today()],
    'one task for today',
  )

  /* Reopened after the date of the next one has come: it stays, and the
     reopened one is ordinary work. */
  const back = await send('PATCH', `/tasks/${id}`, s.token, { completed: false })
  assert.equal(back.body.withdrawn ?? null, null)
  const reopened = (await read(s.token, id)).task
  assert.equal(reopened.repeat, null)
  assert.equal(reopened.repeat_next_id, null)
  assert.equal((await series(s.token, s.project, 'Parcel check')).length, 2)
})

test('a finish and the date at the same moment make one next one, never two', async () => {
  for (let i = 0; i < 4; i++) {
    const s = await setUp()
    const { id } = await parcels(s)
    await Promise.all([openOnDates(), send('PATCH', `/tasks/${id}`, s.token, { completed: true })])
    const today_ = (await series(s.token, s.project, 'Parcel check')).filter((t) => t.due_on === today())
    assert.equal(today_.length, 1, `one for today (round ${i})`)
  }
})

test('days the worker missed are each made, one a pass, and then it stops at today', async () => {
  const s = await setUp()
  const { id } = await parcels(s)
  /* Due four days ago and opening three days ago: the worker was down. */
  await owner`update task set due_on = ${addDays(today(), -4)}::date, repeat_opens_on = ${addDays(today(), -3)}::date where id = ${id}`
  for (let i = 0; i < 5; i++) await openOnDates()
  assert.deepEqual(
    (await series(s.token, s.project, 'Parcel check')).map((t) => [t.due_on, t.completed_at]),
    [-4, -3, -2, -1, 0].map((n) => [addDays(today(), n), null]),
    'each missed day a task of its own, all of them open',
  )
})

test('made as whoever turned it on, the series still its author’s; somebody who can no longer read the task makes nothing, and it waits', async () => {
  const s = await setUp()
  const manager = await addManager(s.ctx, s.workspaceId, [s.project])
  const token = await bearerFor(manager.actorId, s.workspaceId)
  const made = await send('POST', `/projects/${s.project}/tasks`, token, {
    title: 'Invoices',
    due_on: addDays(today(), -1),
    repeat: { every: 'day' },
    repeat_on_date: true,
  })
  assert.equal(made.status, 201)
  assert.equal((await read(s.token, made.body.id)).task.repeat_opens_by, manager.actorId)
  /* Taken off the project. */
  await owner`update project_member set deleted_at = now() where project_id = ${s.project} and actor_id = ${manager.actorId}`
  await openOnDates()
  assert.equal((await series(s.token, s.project, 'Invoices')).length, 1)
  assert.equal((await read(s.token, made.body.id)).task.repeat_opens_on, null, 'paused')
  /* Turned on again by somebody else, it opens as them; the series is
     still its author's. */
  await send('PATCH', `/tasks/${made.body.id}`, s.token, { repeat_on_date: true })
  const again = (await read(s.token, made.body.id)).task
  assert.equal(again.repeat_opens_by, s.ctx.actorId)
  assert.equal(again.repeat_opens_on, today())
  await openOnDates()
  const [, next] = await series(s.token, s.project, 'Invoices')
  assert.ok(next)
  const full = (await read(s.token, next.id)).task
  assert.equal(full.author_id, manager.actorId, 'the author of the one before')
  assert.equal(full.repeat_opens_by, s.ctx.actorId, 'made as whoever turned it on, and handed on')
})

test('a failure on the way is left for the next pass', async () => {
  const s = await setUp()
  const { id } = await parcels(s)
  OPENING_FAULTS.open = (taskId) => taskId === id
  try {
    await openOnDates()
  } finally {
    OPENING_FAULTS.open = null
  }
  assert.equal((await series(s.token, s.project, 'Parcel check')).length, 1)
  assert.equal((await read(s.token, id)).task.repeat_opens_on, today(), 'still waiting')
  await openOnDates()
  assert.equal((await series(s.token, s.project, 'Parcel check')).length, 2)
})

/*
 * Finished before its date. A team with a task every weekday
 * finished today's and found tomorrow's at once, took it for the same task
 * and finished it again, until two series stood days ahead. Finished
 * before the day the next one opens, it makes nothing then: it keeps the
 * rule, and the date makes the next one.
 */

/** The day come, as the clock would bring it: the task due a day earlier and its next one opening today. */
const dayComes = (id: string) =>
  owner`update task set due_on = ${addDays(today(), -1)}::date, repeat_opens_on = ${today()}::date where id = ${id}`

test('finished before its date, it makes nothing then; on the date the worker opens the next one', async () => {
  const s = await setUp()
  const { id, labelId } = await parcels(s)
  /* Due today: the next one opens tomorrow. */
  await send('PATCH', `/tasks/${id}`, s.token, { due_on: today() })
  assert.equal((await read(s.token, id)).task.repeat_opens_on, addDays(today(), 1))

  const r = await send('PATCH', `/tasks/${id}`, s.token, { completed: true })
  assert.equal(r.status, 200)
  assert.equal(r.body.next ?? null, null, 'nothing made now')
  assert.deepEqual(r.body.next_parts ?? [], [])
  assert.equal(r.body.withdrawn ?? null, null)
  const kept = (await read(s.token, id)).task
  assert.ok(kept.completed_at, 'finished')
  assert.deepEqual(kept.repeat, { every: 'day' }, 'it keeps the rule')
  assert.equal(kept.repeat_on_date, true)
  assert.equal(kept.repeat_opens_on, addDays(today(), 1), 'and its date')
  assert.equal(kept.repeat_next_id, null)
  const [finish] = await owner<{ meta: Record<string, unknown> }[]>`
    select meta from activity_event where action = 'task.update' and object_id = ${id} and meta ? 'finished'
    order by at desc, id desc limit 1`
  assert.equal(finish?.meta.next_number, undefined, 'the feed does not say a next one was made')

  /* The worker before the date makes nothing. */
  await openOnDates()
  assert.equal((await series(s.token, s.project, 'Parcel check')).length, 1)

  /* The date comes: the next one, as a finish would make it. */
  await dayComes(id)
  assert.equal(await openOnDates(), 1)
  const [old, next] = await series(s.token, s.project, 'Parcel check')
  assert.equal(old!.id, id)
  assert.ok(next, 'the next one is made on its date')
  assert.equal(next.due_on, today())
  assert.equal(next.completed_at, null)
  assert.equal(next.list_id, s.todo)
  assert.deepEqual(next.assignee_ids, [s.ctx.actorId])
  assert.deepEqual(
    (next.labels as { id: string }[]).map((l) => l.id),
    [labelId],
  )
  assert.deepEqual(next.repeat, { every: 'day' })
  assert.equal(next.repeat_on_date, true)
  assert.equal(next.repeat_opens_on, addDays(today(), 1))
  assert.deepEqual(
    (await read(s.token, next.id)).steps.map((p) => [p.title, p.done_at]),
    [['Count the boxes', null]],
  )
  const watching = await owner<{ actor_id: string }[]>`
    select actor_id from subscribers(${s.workspaceId}, 'task'::object_kind, ${next.id})`
  assert.ok(
    watching.some((w) => w.actor_id === s.ctx.actorId),
    'its watchers',
  )
  const before = (await read(s.token, id)).task
  assert.ok(before.completed_at, 'the finished one stays finished')
  assert.equal(before.repeat, null, 'and gives up the rule')
  assert.equal(before.repeat_next_id, null)
  const [line] = await owner<{ meta: Record<string, unknown> }[]>`
    select meta from activity_event where action = 'task.repeat' and object_id = ${next.id}`
  assert.equal(line?.meta.on_date, true)
  assert.equal(line?.meta.from_task_id, id)

  /* Another pass makes nothing more, and reopening the finished one takes nothing back. */
  await openOnDates()
  const back = await send('PATCH', `/tasks/${id}`, s.token, { completed: false })
  assert.equal(back.body.withdrawn ?? null, null)
  assert.equal((await read(s.token, id)).task.repeat, null, 'ordinary work')
  assert.equal((await series(s.token, s.project, 'Parcel check')).length, 2)
})

test('finished on its date or after, it makes the next one at once, as without the switch', async () => {
  const s = await setUp()
  /* After: the worker was down for two days and the task is finished first. */
  const { id } = await parcels(s)
  await owner`update task set due_on = ${addDays(today(), -3)}::date, repeat_opens_on = ${addDays(today(), -2)}::date where id = ${id}`
  const r = await send('PATCH', `/tasks/${id}`, s.token, { completed: true })
  assert.equal(r.body.next?.due_on, today(), 'made at once, due today')
  assert.equal((await read(s.token, id)).task.repeat, null)
  await openOnDates()
  assert.equal((await series(s.token, s.project, 'Parcel check')).length, 2, 'and the date makes nothing more')

  /* Without the switch, finished early: at once, as always. */
  const plain = await send('POST', `/projects/${s.project}/tasks`, s.token, {
    title: 'Plain',
    list_id: s.todo,
    due_on: today(),
    repeat: { every: 'day' },
  })
  const p = await send('PATCH', `/tasks/${plain.body.id}`, s.token, { completed: true })
  assert.equal(p.body.next?.due_on, addDays(today(), 1))
})

test('reopened before its date, it is open work with its rule, nothing is taken back, and the date still opens the next one', async () => {
  const s = await setUp()
  const { id } = await parcels(s)
  await send('PATCH', `/tasks/${id}`, s.token, { due_on: today() })
  await send('PATCH', `/tasks/${id}`, s.token, { completed: true })
  const back = await send('PATCH', `/tasks/${id}`, s.token, { completed: false })
  assert.equal(back.status, 200)
  assert.equal(back.body.withdrawn ?? null, null)
  assert.equal(back.body.next ?? null, null)
  const open = (await read(s.token, id)).task
  assert.equal(open.completed_at, null)
  assert.deepEqual(open.repeat, { every: 'day' })
  assert.equal(open.repeat_opens_on, addDays(today(), 1), 'the same date')
  assert.equal((await series(s.token, s.project, 'Parcel check')).length, 1)

  await dayComes(id)
  await openOnDates()
  const all = await series(s.token, s.project, 'Parcel check')
  assert.deepEqual(
    all.map((t) => [t.due_on, t.completed_at]),
    [
      [addDays(today(), -1), null],
      [today(), null],
    ],
  )
})

test('finished early, the date and a reopen at the same moment make one next one, never two', async () => {
  for (let i = 0; i < 4; i++) {
    const s = await setUp()
    const { id } = await parcels(s)
    await send('PATCH', `/tasks/${id}`, s.token, { due_on: today() })
    await send('PATCH', `/tasks/${id}`, s.token, { completed: true })
    await dayComes(id)
    await Promise.all([openOnDates(), send('PATCH', `/tasks/${id}`, s.token, { completed: false })])
    await openOnDates()
    const today_ = (await series(s.token, s.project, 'Parcel check')).filter((t) => t.due_on === today())
    assert.equal(today_.length, 1, `one for today (round ${i})`)
  }
})

test('finished early, the date and a second finish at the same moment make one next one, never two', async () => {
  for (let i = 0; i < 4; i++) {
    const s = await setUp()
    const { id } = await parcels(s)
    await send('PATCH', `/tasks/${id}`, s.token, { due_on: today() })
    /* Finished early, reopened, and — the date come — finished again while the worker runs. */
    await send('PATCH', `/tasks/${id}`, s.token, { completed: true })
    await send('PATCH', `/tasks/${id}`, s.token, { completed: false })
    await dayComes(id)
    await Promise.all([openOnDates(), send('PATCH', `/tasks/${id}`, s.token, { completed: true })])
    await openOnDates()
    const today_ = (await series(s.token, s.project, 'Parcel check')).filter((t) => t.due_on === today())
    assert.equal(today_.length, 1, `one for today (round ${i})`)
  }
})

/* Every one of the title, deleted or not, oldest first — as the table's owner reads them. */
const everyOne = (project: string, title: string) =>
  owner<{ id: string; due_on: string; completed_at: Date | null; deleted_at: Date | null; repeat: unknown }[]>`
    select id, due_on::text as due_on, completed_at, deleted_at, repeat from task
    where project_id = ${project} and title = ${title} and parent_id is null order by due_on, id`

/** A daily parcel check due today, finished early: it waits for tomorrow. */
async function waiting(s: Awaited<ReturnType<typeof setUp>>, token = s.token) {
  const made = await send('POST', `/projects/${s.project}/tasks`, token, {
    title: 'Parcel check',
    list_id: s.todo,
    due_on: today(),
    repeat: { every: 'day' },
    repeat_on_date: true,
  })
  assert.equal(made.status, 201)
  const id = made.body.id as string
  await send('POST', `/projects/${s.project}/tasks`, token, { title: 'Count the boxes', parent_id: id })
  const r = await send('PATCH', `/tasks/${id}`, s.token, { completed: true })
  assert.equal(r.body.next ?? null, null, 'it waits')
  return id
}

/** The steps of a task, by title, none of them done. */
const stepsOf = async (token: string, id: string) => (await read(token, id)).steps.map((p) => [p.title, p.done_at])

test('the one who turned it on gone, a finish makes the next one at once; gone while it waits, the finisher makes it on the date', async () => {
  const s = await setUp()
  const manager = await addManager(s.ctx, s.workspaceId, [s.project])
  const theirs = await bearerFor(manager.actorId, s.workspaceId)

  /* Gone before the finish: nobody to make it on the date, so it is made now. */
  const early = await send('POST', `/projects/${s.project}/tasks`, theirs, {
    title: 'Invoices',
    list_id: s.todo,
    due_on: today(),
    repeat: { every: 'day' },
    repeat_on_date: true,
  })
  await owner`update project_member set deleted_at = now() where project_id = ${s.project} and actor_id = ${manager.actorId}`
  const r = await send('PATCH', `/tasks/${early.body.id}`, s.token, { completed: true })
  assert.equal(r.body.next?.due_on, addDays(today(), 1), 'made at once')
  await owner`update project_member set deleted_at = null where project_id = ${s.project} and actor_id = ${manager.actorId}`

  /* Gone while it waits: on the date the finisher makes it. */
  const id = await waiting(s, theirs)
  assert.equal((await read(s.token, id)).task.repeat_opens_by, manager.actorId)
  await owner`update project_member set deleted_at = now() where project_id = ${s.project} and actor_id = ${manager.actorId}`
  await dayComes(id)
  await openOnDates()
  const all = await everyOne(s.project, 'Parcel check')
  assert.deepEqual(
    all.map((t) => [t.due_on, t.completed_at !== null]),
    [
      [addDays(today(), -1), true],
      [today(), false],
    ],
    'the series goes on',
  )
  assert.equal(all[0]!.repeat, null)
  const [line] = await owner<{ actor_id: string }[]>`
    select actor_id from activity_event where action = 'task.repeat' and object_id = ${all[1]!.id}`
  assert.equal(line?.actor_id, s.ctx.actorId, 'made as whoever finished it')
})

test('the account of whoever turned it on deleted while it waits: the day stays, and the next maker makes it', async () => {
  const s = await setUp()
  const id = await waiting(s)
  /* What the key's `on delete set null` does to the row. */
  await owner`update task set repeat_opens_by = null where id = ${id}`
  assert.equal((await read(s.token, id)).task.repeat_opens_on, addDays(today(), 1), 'a finished one keeps its day')
  await dayComes(id)
  await openOnDates()
  assert.deepEqual(
    (await everyOne(s.project, 'Parcel check')).map((t) => t.due_on),
    [addDays(today(), -1), today()],
  )
})

test('a waiting finished task edited so it no longer waits makes the next one now', async () => {
  for (const change of [{ repeat_on_date: false }, { due_on: null }, { repeat: { every: 'day', from: 'done' } }]) {
    const s = await setUp()
    const id = await waiting(s)
    const r = await send('PATCH', `/tasks/${id}`, s.token, change)
    assert.equal(r.status, 200)
    assert.ok(r.body.next, `made now (${JSON.stringify(change)})`)
    assert.equal((await read(s.token, id)).task.repeat, null, 'and the finished one holds no rule')
    await dayComes(id)
    await openOnDates()
    assert.equal((await everyOne(s.project, 'Parcel check')).length, 2, 'one next one')
  }
  /* An edit that leaves it waiting makes nothing. */
  const s = await setUp()
  const id = await waiting(s)
  const r = await send('PATCH', `/tasks/${id}`, s.token, { title: 'Parcel check', priority: 'high' })
  assert.equal(r.body.next ?? null, null)
  assert.equal((await everyOne(s.project, 'Parcel check')).length, 1)
})

test('a waiting finished task deleted makes nothing now; the date still opens the next one, and put back first it waits again', async () => {
  const s = await setUp()
  const id = await waiting(s)
  const gone = await send('DELETE', `/tasks/${id}`, s.token)
  assert.equal(gone.status, 200)
  assert.equal(gone.body.next ?? null, null, 'nothing made now')
  assert.equal((await everyOne(s.project, 'Parcel check')).length, 1)
  await dayComes(id)
  await openOnDates()
  const all = await everyOne(s.project, 'Parcel check')
  assert.deepEqual(
    all.map((t) => [t.due_on, t.deleted_at !== null]),
    [
      [addDays(today(), -1), true],
      [today(), false],
    ],
    'opened on its date from Recently Deleted',
  )
  assert.deepEqual(await stepsOf(s.token, all[1]!.id), [['Count the boxes', null]], 'with the steps deleted with it')
  /* And the one after it keeps them too. */
  await owner`update task set due_on = ${addDays(today(), -1)}::date, repeat_opens_on = ${today()}::date where id = ${all[1]!.id}`
  await owner`update task set due_on = ${addDays(today(), -2)}::date where id = ${all[0]!.id}`
  await openOnDates()
  const third = (await everyOne(s.project, 'Parcel check')).find((t) => t.due_on === today())
  assert.ok(third)
  assert.deepEqual(await stepsOf(s.token, third.id), [['Count the boxes', null]])

  /* Deleted and put back before the date: it comes back waiting, and the date makes one. */
  const s2 = await setUp()
  const id2 = await waiting(s2)
  await send('DELETE', `/tasks/${id2}`, s2.token)
  const put = await send('POST', `/tasks/${id2}/restore`, s2.token)
  assert.equal(put.status, 200)
  const back = (await read(s2.token, id2)).task
  assert.ok(back.completed_at)
  assert.equal(back.repeat_opens_on, addDays(today(), 1), 'waiting again')
  await dayComes(id2)
  await openOnDates()
  await openOnDates()
  assert.equal((await everyOne(s2.project, 'Parcel check')).length, 2, 'one next one')
})

test('a waiting finished task about to be cleared from Recently Deleted makes its next one first', async () => {
  const s = await setUp()
  const id = await waiting(s)
  await send('DELETE', `/tasks/${id}`, s.token)
  /* Before its days are up: nothing. */
  await openBeforeClearing(30)
  assert.equal((await everyOne(s.project, 'Parcel check')).length, 1)
  await owner`update task set deleted_at = now() - interval '31 days' where id = ${id} or parent_id = ${id}`
  await openBeforeClearing(30)
  const all = await everyOne(s.project, 'Parcel check')
  assert.deepEqual(
    all.map((t) => [t.due_on, t.deleted_at !== null]),
    [
      [today(), true],
      [addDays(today(), 1), false],
    ],
    'made, due on its own date',
  )
  assert.equal(all[0]!.repeat, null)
  assert.deepEqual(await stepsOf(s.token, all[1]!.id), [['Count the boxes', null]], 'with its steps')
})

test('a deleted waiting task moved out of a finishing list by deleting the list still opens, and is still made before the clear-out', async () => {
  for (const path of ['date', 'clear-out'] as const) {
    const s = await setUp()
    const id = await waiting(s)
    await send('PATCH', `/tasks/${id}`, s.token, { list_id: s.done })
    await send('DELETE', `/tasks/${id}`, s.token)
    const gone = await send('DELETE', `/lists/${s.done}?into=${s.todo}`, s.token)
    assert.equal(gone.status, 200)
    const [row] = await everyOne(s.project, 'Parcel check')
    assert.equal(row!.completed_at, null, 'its finish emptied by the move')
    if (path === 'date') {
      await dayComes(id)
      await openOnDates()
    } else {
      await owner`update task set deleted_at = now() - interval '31 days' where id = ${id} or parent_id = ${id}`
      await openBeforeClearing(30)
    }
    const all = await everyOne(s.project, 'Parcel check')
    assert.equal(all.length, 2, `the series goes on (${path})`)
    assert.equal(all.find((t) => t.deleted_at === null)?.completed_at ?? null, null)
  }
})

test('a waiting task put back between the clear-out reading it and making it makes nothing early; an archived project is not carried past it', async () => {
  const s = await setUp()
  const id = await waiting(s)
  await send('DELETE', `/tasks/${id}`, s.token)
  await owner`update task set deleted_at = now() - interval '31 days' where id = ${id} or parent_id = ${id}`
  await owner`update project set archived_at = now() where id = ${s.project}`
  await openBeforeClearing(30)
  assert.equal((await everyOne(s.project, 'Parcel check')).length, 1, 'archived: nothing made')
  await owner`update project set archived_at = null where id = ${s.project}`
  /* Put back after the clear-out read it: the still-deleted check refuses. */
  await owner`update task set deleted_at = null, deleted_by = null where id = ${id} or parent_id = ${id}`
  const out = await openOneForTests({
    id,
    workspace_id: s.workspaceId,
    project_id: s.project,
    opens_by: s.ctx.actorId,
    opens_on: addDays(today(), 1),
    finished: true,
    opens_today: today(),
    cleared: true,
  })
  assert.equal(out, 'moved')
  assert.equal((await everyOne(s.project, 'Parcel check')).length, 1)
})

test('a finished task whose day is days behind makes one next one, due today, not one for every missed day', async () => {
  const s = await setUp()
  const id = await waiting(s)
  await owner`update task set due_on = ${addDays(today(), -5)}::date, repeat_opens_on = ${addDays(today(), -4)}::date where id = ${id}`
  for (let i = 0; i < 4; i++) await openOnDates()
  const all = await everyOne(s.project, 'Parcel check')
  assert.deepEqual(
    all.map((t) => [t.due_on, t.completed_at !== null]),
    [
      [addDays(today(), -5), true],
      [today(), false],
    ],
  )
})

/* A copy taken back, its days in Recently Deleted up: the row and the line that took it back age together. */
const agedTakenBack = async (copy: string) => {
  await owner`update task set deleted_at = deleted_at - interval '31 days' where id = ${copy} or parent_id = ${copy}`
  await owner`update activity_event set at = at - interval '31 days' where object_id = ${copy} and action = 'task.delete'`
}

/* A copy taken back as it stood before the application took its rule off with it: what rows from 502 on look like. */
const asBefore = (copy: string, opensBy: string) =>
  owner`update task set repeat = ${owner.json({ every: 'day' })}, repeat_on_date = true, repeat_opens_by = ${opensBy},
                        repeat_opens_on = ${today()}::date
        where id = ${copy}`

test('a copy taken back by Undo after a skip opens nothing on its date, nor before the clear-out', async () => {
  const s = await setUp()
  const made = await send('POST', `/projects/${s.project}/tasks`, s.token, {
    title: 'Weekly',
    list_id: s.todo,
    due_on: addDays(today(), 3),
    repeat: { every: 'day' },
    repeat_on_date: true,
  })
  const gone = await send('DELETE', `/tasks/${made.body.id}`, s.token)
  const copy = gone.body.next.id as string
  assert.equal(gone.body.next.repeat_on_date, true)
  const back = await send('POST', `/tasks/${made.body.id}/restore`, s.token)
  assert.equal(back.status, 200)
  const [taken] = await owner<{ deleted_at: Date | null; repeat: unknown; repeat_on_date: boolean; repeat_opens_on: string | null }[]>`
    select deleted_at, repeat, repeat_on_date, repeat_opens_on from task where id = ${copy}`
  assert.ok(taken!.deleted_at, 'taken back')
  assert.equal(taken!.repeat, null, 'without its rule')
  assert.equal(taken!.repeat_on_date, false)
  assert.equal(taken!.repeat_opens_on, null)

  /* One taken back before that, still holding its rule: passed by all the same. */
  await asBefore(copy, s.ctx.actorId)
  await openOnDates()
  await agedTakenBack(copy)
  await openBeforeClearing(30)
  const all = await everyOne(s.project, 'Weekly')
  assert.deepEqual(
    all.map((t) => [t.id, t.deleted_at !== null]),
    [
      [made.body.id, false],
      [copy, true],
    ],
    'no second series',
  )
  const [kept] = await owner<{ waits: boolean }[]>`select task_waits_to_open(${copy}, 30) as waits`
  assert.equal(kept!.waits, false, 'and the clear-out takes it')
})

test('a copy taken back by reopening the task whose finish made it opens nothing on its date', async () => {
  const s = await setUp()
  const manager = await addManager(s.ctx, s.workspaceId, [s.project])
  const theirs = await bearerFor(manager.actorId, s.workspaceId)
  const made = await send('POST', `/projects/${s.project}/tasks`, theirs, {
    title: 'Invoices',
    list_id: s.todo,
    due_on: today(),
    repeat: { every: 'day' },
    repeat_on_date: true,
  })
  /* Its opener gone, the finish makes the next one at once, with the switch. */
  await owner`update project_member set deleted_at = now() where project_id = ${s.project} and actor_id = ${manager.actorId}`
  const done = await send('PATCH', `/tasks/${made.body.id}`, s.token, { completed: true })
  const copy = done.body.next.id as string
  assert.equal(done.body.next.repeat_on_date, true)
  await owner`update project_member set deleted_at = null where project_id = ${s.project} and actor_id = ${manager.actorId}`
  const back = await send('PATCH', `/tasks/${made.body.id}`, s.token, { completed: false })
  assert.equal(back.body.withdrawn, copy)
  const [taken] = await owner<{ repeat: unknown }[]>`select repeat from task where id = ${copy}`
  assert.equal(taken!.repeat, null)

  await asBefore(copy, manager.actorId)
  await openOnDates()
  await agedTakenBack(copy)
  await openBeforeClearing(30)
  assert.equal((await everyOne(s.project, 'Invoices')).length, 2, 'the task and the copy taken back, nothing more')
})

/* The clear-out, twice: when another row in the table holds the first
   pass to going row by row, a task can go only after its steps, on the next. */
const clearOut = async () => {
  await owner`select purge_deleted(30)`
  await owner`select purge_deleted(30)`
}

test('the clear-out keeps a task that still waits until its next one is made, and lets go of one nobody can make', async () => {
  const s = await setUp()
  const id = await waiting(s)
  await send('DELETE', `/tasks/${id}`, s.token)
  await owner`update task set deleted_at = now() - interval '31 days' where id = ${id} or parent_id = ${id}`
  /* The clear-out before the worker has made it: kept, with its step. */
  await owner`select purge_deleted(30)`
  const [still] = await owner<{ n: number }[]>`select count(*)::int as n from task where id = ${id} or parent_id = ${id}`
  assert.equal(still!.n, 2, 'kept, with its step')
  await openBeforeClearing(30)
  await clearOut()
  const [cleared] = await owner<{ n: number }[]>`select count(*)::int as n from task where id = ${id} or parent_id = ${id}`
  assert.equal(cleared!.n, 0, 'cleared once its next one is made')
  const left = await everyOne(s.project, 'Parcel check')
  assert.equal(left.length, 1)
  assert.deepEqual(await stepsOf(s.token, left[0]!.id), [['Count the boxes', null]])

  /* A rule nobody can read: nobody can make it, so it is let go and cleared. */
  const s2 = await setUp()
  const id2 = await waiting(s2)
  await send('DELETE', `/tasks/${id2}`, s2.token)
  await owner`update task set deleted_at = now() - interval '31 days', repeat = ${owner.json({ every: 'never' })} where id = ${id2}`
  await owner`update task set deleted_at = now() - interval '31 days' where parent_id = ${id2}`
  await openBeforeClearing(30)
  await clearOut()
  assert.equal((await everyOne(s2.project, 'Parcel check')).length, 0, 'let go, and cleared')
})

test('a copy taken back, put back, then finished early and deleted is waiting again, and opens', async () => {
  const s = await setUp()
  const made = await send('POST', `/projects/${s.project}/tasks`, s.token, {
    title: 'Weekly',
    list_id: s.todo,
    due_on: addDays(today(), 3),
    repeat: { every: 'day' },
    repeat_on_date: true,
  })
  const skipped = await send('DELETE', `/tasks/${made.body.id}`, s.token)
  const copy = skipped.body.next.id as string
  await send('POST', `/tasks/${made.body.id}/restore`, s.token)
  const putBack = await send('POST', `/tasks/${copy}/restore`, s.token)
  assert.equal(putBack.status, 200)
  /* The copy is work of its own now, with a rule of its own, finished early and deleted. */
  await send('PATCH', `/tasks/${copy}`, s.token, {
    title: 'Own',
    due_on: addDays(today(), 3),
    repeat: { every: 'week' },
    repeat_on_date: true,
  })
  const r = await send('PATCH', `/tasks/${copy}`, s.token, { completed: true })
  assert.equal(r.body.next ?? null, null, 'it waits')
  await send('DELETE', `/tasks/${copy}`, s.token)
  const [w] = await owner<{ waits: boolean }[]>`select task_waits_to_open(${copy}, 30) as waits`
  assert.equal(w!.waits, true, 'waiting, though it was once taken back')
  await owner`update task set deleted_at = now() - interval '31 days' where id = ${copy} or parent_id = ${copy}`
  await openBeforeClearing(30)
  assert.deepEqual(
    (await everyOne(s.project, 'Own')).map((t) => [t.due_on, t.deleted_at !== null]),
    [
      [addDays(today(), 3), true],
      [addDays(today(), 10), false],
    ],
    'its next one made',
  )
})

test('the clear-out keeps a waiting task seven days past its own at most, and clears ordinary ones in the same pass', async () => {
  const s = await setUp()
  const kept = await waiting(s)
  await send('DELETE', `/tasks/${kept}`, s.token)
  const plain = await send('POST', `/projects/${s.project}/tasks`, s.token, { title: 'Plain', list_id: s.todo })
  await send('DELETE', `/tasks/${plain.body.id}`, s.token)
  await owner`update task set deleted_at = now() - interval '31 days' where id in (${kept}, ${plain.body.id}) or parent_id = ${kept}`
  await clearOut()
  const left = async (id: string) =>
    (await owner<{ n: number }[]>`select count(*)::int as n from task where id = ${id} or parent_id = ${id}`)[0]!.n
  assert.equal(await left(plain.body.id), 0, 'the ordinary one cleared')
  assert.equal(await left(kept), 2, 'the waiting one kept, with its step')

  /* Past its days and seven more, one whose opening kept failing goes as before. */
  await owner`update task set deleted_at = now() - interval '38 days' where id = ${kept} or parent_id = ${kept}`
  await clearOut()
  assert.equal(await left(kept), 0, 'cleared past the margin')
})

test('a step deleted on its own before its waiting task is kept with it, and stays out of the next one', async () => {
  const s = await setUp()
  const id = await waiting(s)
  const other = await send('POST', `/projects/${s.project}/tasks`, s.token, { title: 'Weigh them', parent_id: id })
  await send('DELETE', `/tasks/${other.body.id}`, s.token)
  await send('DELETE', `/tasks/${id}`, s.token)
  await owner`update task set deleted_at = deleted_at - interval '31 days' where id = ${id} or parent_id = ${id}`
  await clearOut()
  const [n] = await owner<{ n: number }[]>`select count(*)::int as n from task where id = ${id} or parent_id = ${id}`
  assert.equal(n!.n, 3, 'kept, both steps with it')
  await openBeforeClearing(30)
  const next = (await everyOne(s.project, 'Parcel check')).find((t) => t.deleted_at === null)
  assert.ok(next)
  assert.deepEqual(await stepsOf(s.token, next.id), [['Count the boxes', null]], 'only the step deleted with it')
  await clearOut()
  const [after] = await owner<{ n: number }[]>`select count(*)::int as n from task where id = ${id} or parent_id = ${id}`
  assert.equal(after!.n, 0, 'all cleared once the next one is made')
})
