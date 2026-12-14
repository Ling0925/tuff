import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { app } from '../src/http/routes.js'
import { issueApiToken } from '../src/auth/flows.js'
import { addPerson, asTableOwner, bearerFor, closeDb, makeOwner, makeProject, severalOn, uuidv7, withActor } from './helpers.js'

after(async () => {
  await closeDb()
})

/*
 * Reports. The open work of everybody across every
 * project: one dashboard and the lists its numbers open, behind its own
 * right, `reports.read`, and bounded by what the reader can open.
 */
type J = Record<string, unknown>
type Person = {
  actor_id: string
  name: string
  agent: boolean
  open: number
  overdue: number
  this_week: number
  later: number
  undated: number
}
type Row = { id: string; title: string; due_on: string | null; assignee_ids: string[]; project_name: string }

async function send(method: string, path: string, token: string, body?: unknown) {
  const r = await app.request(path, {
    method,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  return { status: r.status, body: (await r.json().catch(() => ({}))) as J }
}
const get = (path: string, token: string) => send('GET', path, token)

async function task(
  ownerId: string,
  ws: string,
  project: string,
  title: string,
  extra: { due?: string; assignees?: string[]; done?: boolean; under?: string } = {},
) {
  const id = uuidv7()
  await withActor(ownerId, async (tx) => {
    await tx`
      insert into task (id, workspace_id, project_id, author_id, title, sort_key,
                        due_on, assignee_ids, completed_at, parent_id)
      values (${id}, ${ws}, ${project}, ${ownerId}, ${title}, ${'a' + title.length},
              ${extra.due ?? null}, ${extra.assignees ?? []}::uuid[],
              ${extra.done ? tx`now()` : null}, ${extra.under ?? null})`
  })
  return id
}

const LATE = '2020-01-01'
const AHEAD = '2099-01-01'

/** A workspace of two projects: Sam on both, Ann on Acme only. */
async function world() {
  const owner = await makeOwner()
  const { ctx, workspaceId } = owner
  const acme = await makeProject(ctx, workspaceId, 'Acme')
  const web = await makeProject(ctx, workspaceId, 'Website')
  const sam = await addPerson(ctx, workspaceId, 'member', [acme, web])
  const ann = await addPerson(ctx, workspaceId, 'member', [acme])
  await asTableOwner()`update actor set name = 'Sam' where id = ${sam.actorId}`
  await asTableOwner()`update actor set name = 'Ann' where id = ${ann.actorId}`
  return { owner, acme, web, sam, ann }
}

test('who may open Reports: its own right, decided in can(), defaulting to the Members screen’s switch', async () => {
  const { owner, acme, sam, ann } = await world()
  const { ctx, workspaceId, token } = owner
  const samToken = await bearerFor(sam.actorId, workspaceId)
  const annToken = await bearerFor(ann.actorId, workspaceId)
  const can = async (t: string) => (await get('/api/me', t)).body.can as string[]
  const roster = async () =>
    (await get('/api/people', token)).body.people as { actor_id: string; sees_reports: boolean; may_see_reports?: boolean | null }[]

  // The owner always; a member while the switch says members, which is the default.
  assert.equal((await get('/api/overview', token)).status, 200)
  assert.equal((await get('/api/overview', samToken)).status, 200)
  assert.equal((await can(samToken)).includes('reports.read'), true)
  assert.equal((await roster()).find((p) => p.actor_id === sam.actorId)?.sees_reports, true)

  // The owner keeps the Members screen to themselves: with nothing said about
  // anybody, Reports go with it.
  await withActor(
    ctx.actorId,
    (tx) => tx`update workspace set settings = settings || '{"who_sees_members":"owner"}' where id = ${workspaceId}`,
  )
  assert.equal((await get('/api/overview', samToken)).status, 403)
  assert.equal((await get('/api/overview?view=overdue', samToken)).status, 403)
  assert.equal((await can(samToken)).includes('reports.read'), false)
  assert.equal((await get('/api/overview', token)).status, 200)

  // The owner's word about one person wins over the switch, either way, and
  // is about Reports alone: the Members screen stays as the switch says.
  assert.equal((await send('PATCH', `/api/people/${ann.actorId}`, annToken, { may_see_reports: true })).status, 403)
  assert.equal((await send('PATCH', `/api/people/${ann.actorId}`, token, { may_see_reports: true })).status, 200)
  assert.equal((await get('/api/overview', annToken)).status, 200)
  assert.equal((await can(annToken)).includes('reports.read'), true)
  assert.equal((await can(annToken)).includes('members.read'), false)
  assert.equal((await get('/api/overview', samToken)).status, 403, 'Sam was not the one it was said about')
  assert.equal((await roster()).find((p) => p.actor_id === ann.actorId)?.sees_reports, true)

  await withActor(
    ctx.actorId,
    (tx) => tx`update workspace set settings = settings || '{"who_sees_members":"members"}' where id = ${workspaceId}`,
  )
  assert.equal((await send('PATCH', `/api/people/${sam.actorId}`, token, { may_see_reports: false })).status, 200)
  assert.equal((await get('/api/overview', samToken)).status, 403)
  assert.equal((await can(samToken)).includes('reports.read'), false)
  assert.equal((await can(samToken)).includes('members.read'), true)
  // And the Members screen's own word is not Reports'.
  assert.equal((await send('PATCH', `/api/people/${ann.actorId}`, token, { may_see_members: false })).status, 200)
  assert.equal((await get('/api/overview', annToken)).status, 200)
  // Null hands it back to the switch.
  assert.equal((await send('PATCH', `/api/people/${sam.actorId}`, token, { may_see_reports: null })).status, 200)
  assert.equal((await get('/api/overview', samToken)).status, 200)

  // Never said about the owner, who always may; nobody says it about themselves.
  assert.equal((await send('PATCH', `/api/people/${ctx.actorId}`, token, { may_see_reports: false })).status, 403)
  await asTableOwner()`update membership set may_see_reports = false where workspace_id = ${workspaceId} and actor_id = ${ctx.actorId}`
  assert.equal((await get('/api/overview', token)).status, 200)

  // The change is the audit log's line, with what was said.
  const [line] = await asTableOwner()<{ meta: { actor_id: string; may_see_reports: boolean | null } }[]>`
    select meta from activity_event
    where workspace_id = ${workspaceId} and action = 'people.rights' and meta->>'actor_id' = ${sam.actorId}
      and meta ? 'may_see_reports'
    order by id desc limit 1`
  assert.equal(line?.meta.may_see_reports, null)
  const said = await asTableOwner()<{ n: number }[]>`
    select count(*)::int as n from activity_event
    where workspace_id = ${workspaceId} and action = 'people.rights' and meta ? 'may_see_reports'`
  assert.equal(said[0]!.n, 3)

  // Never an agent, whoever connected it, whatever was said about it.
  const made = await send('POST', '/api/agents', token, { name: 'Claude Code', project_ids: [acme], reach: 'mcp' })
  assert.equal(made.status, 201)
  await asTableOwner()`update membership set may_see_reports = true where workspace_id = ${workspaceId} and actor_id = ${made.body.agent_id as string}`
  assert.equal((await get('/api/overview', made.body.token as string)).status, 403)

  // A token made for some projects is no project's answer; the owner's own
  // token for everything is the owner.
  const limited = await issueApiToken(ctx.actorId, workspaceId, 'For Acme', [acme], 30)
  const wide = await issueApiToken(ctx.actorId, workspaceId, 'Everything', [], 30)
  assert.equal((await get('/api/overview', limited)).status, 403)
  assert.equal((await get('/api/overview', wide)).status, 200)
})

/** The answer's dashboard, and the reader's today and week end in it. */
type Dash = {
  today: string
  week_ends: string
  numbers: Record<string, number | null>
  people: Person[]
  unassigned: Record<string, number>
  weeks: { from: string; to: string; done: number; added: number }[]
  projects: { id: string; name: string; total: number; done: number; late: number }[]
  days: { day: string; count: number; tasks: { id: string; title: string; project_id: string }[] }[]
  deadline_projects: { project_id: string; name: string; count: number }[]
}
const dashboard = async (token: string) => {
  const r = await get('/api/overview?view=dashboard', token)
  assert.equal(r.status, 200)
  assert.equal(r.body.view, 'dashboard')
  return r.body.dashboard as Dash
}
const plus = (day: string, n: number) => {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
const split = (p: { open?: number; overdue?: number; this_week?: number; later?: number; undated?: number } | undefined) => ({
  open: p?.open,
  overdue: p?.overdue,
  this_week: p?.this_week,
  later: p?.later,
  undated: p?.undated,
})

test('the dashboard: five numbers, each counting what its list lists', async () => {
  const { owner, acme, web, sam, ann } = await world()
  const { ctx, workspaceId, token } = owner
  const { today, week_ends } = await dashboard(token)
  assert.ok(week_ends >= today && week_ends <= plus(today, 6))
  // Monday first: the week ends on a Sunday.
  assert.equal(new Date(`${week_ends}T00:00:00Z`).getUTCDay(), 0)

  await task(ctx.actorId, workspaceId, acme, 'Sam oldest', { due: '2019-06-01', assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, acme, 'Sam today', { due: today, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Sam ahead', { due: AHEAD, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Sam undated', { assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, acme, 'Ann late', { due: LATE, assignees: [ann.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Nobody late', { due: LATE })
  await task(ctx.actorId, workspaceId, web, 'Nobody today', { due: today })
  await task(ctx.actorId, workspaceId, acme, 'Nobody undated')
  // Finished: now, eight days ago, and one finished and then put in the bin.
  await task(ctx.actorId, workspaceId, acme, 'Done now', { assignees: [sam.actorId], done: true })
  const before = await task(ctx.actorId, workspaceId, acme, 'Done before', { done: true })
  await asTableOwner()`update task set completed_at = now() - interval '8 days', created_at = now() - interval '20 days' where id = ${before}`
  const binned = await task(ctx.actorId, workspaceId, acme, 'Done and binned', { done: true })
  await asTableOwner()`update task set deleted_at = now() where id = ${binned}`
  // A project put away is nobody's work until it is brought back.
  const shelved = await makeProject(ctx, workspaceId, 'Shelved')
  await task(ctx.actorId, workspaceId, shelved, 'Shelved late', { due: LATE, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, shelved, 'Shelved done', { done: true })
  await asTableOwner()`update project set archived_at = now() where id = ${shelved}`

  const d = await dashboard(token)
  assert.deepEqual(d.numbers, {
    open: 8,
    overdue: 3,
    oldest_overdue_days: Math.round((Date.parse(today) - Date.parse('2019-06-01')) / 86_400_000),
    this_week: 2,
    this_week_unassigned: 1,
    unassigned: 3,
    unassigned_dated: 2,
    done: 1,
    done_before: 1,
  })
  // Each number is the length of the list it opens.
  const count = async (q: string) => ((await get(`/api/overview?${q}`, token)).body.tasks as Row[]).length
  assert.equal(await count('view=open'), d.numbers.open)
  assert.equal(await count('view=overdue'), d.numbers.overdue)
  assert.equal(await count('view=week'), d.numbers.this_week)
  assert.equal(await count('view=week&who=nobody'), d.numbers.this_week_unassigned)
  assert.equal(await count('view=unassigned'), d.numbers.unassigned)
  assert.equal(await count('view=done'), d.numbers.done)
})

test('the workload: each person’s open work split by when it is due, the most first', async () => {
  const { owner, acme, web, sam, ann } = await world()
  const { ctx, workspaceId, token } = owner
  const { today } = await dashboard(token)
  await task(ctx.actorId, workspaceId, acme, 'Sam late', { due: LATE, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, acme, 'Sam today', { due: today, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Sam ahead', { due: AHEAD, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Sam undated', { assignees: [sam.actorId] })
  // Finished late is history, not a problem.
  await task(ctx.actorId, workspaceId, acme, 'Sam done late', { due: LATE, assignees: [sam.actorId], done: true })
  // Two people on one task, where the project lets it: on each of them.
  await severalOn(acme)
  await task(ctx.actorId, workspaceId, acme, 'Both late', { due: LATE, assignees: [sam.actorId, ann.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Nobody late', { due: LATE })
  await task(ctx.actorId, workspaceId, acme, 'Nobody undated')

  const d = await dashboard(token)
  const by = (id: string) => d.people.find((p) => p.actor_id === id)
  assert.deepEqual(split(by(sam.actorId)), { open: 5, overdue: 2, this_week: 1, later: 1, undated: 1 })
  assert.deepEqual(split(by(ann.actorId)), { open: 1, overdue: 1, this_week: 0, later: 0, undated: 0 })
  // Somebody with nothing on them is listed: who is free is half the question.
  assert.deepEqual(split(by(ctx.actorId)), { open: 0, overdue: 0, this_week: 0, later: 0, undated: 0 })
  assert.deepEqual(d.unassigned, { open: 2, overdue: 1, this_week: 0, later: 0, undated: 1 })
  // The most open work first.
  assert.deepEqual(
    d.people.map((p) => p.actor_id),
    [sam.actorId, ann.actorId, ctx.actorId],
  )
  // A segment's list is the segment's number.
  const count = async (q: string) => ((await get(`/api/overview?${q}`, token)).body.tasks as Row[]).length
  for (const kind of ['overdue', 'week', 'later', 'undated'] as const) {
    const part = kind === 'week' ? 'this_week' : kind
    assert.equal(await count(`view=${kind}&who=${sam.actorId}`), by(sam.actorId)![part], kind)
    assert.equal(await count(`view=${kind}&who=nobody`), d.unassigned[part], `${kind}, nobody`)
  }
})

test('done and added by week: eight weeks ending today, the last one the Done number', async () => {
  const { owner, acme } = await world()
  const { ctx, workspaceId, token } = owner
  const { today } = await dashboard(token)
  const made = async (title: string, createdDaysAgo: number, doneDaysAgo?: number) => {
    const id = await task(ctx.actorId, workspaceId, acme, title, { done: doneDaysAgo !== undefined })
    await asTableOwner()`
      update task set created_at = now() - make_interval(days => ${createdDaysAgo}),
                      completed_at = ${doneDaysAgo === undefined ? null : asTableOwner()`now() - make_interval(days => ${doneDaysAgo})`}
      where id = ${id}`
  }
  await made('Made today, open', 0)
  await made('Made and done this week', 1, 0)
  await made('Made last week, done this week', 9, 2)
  await made('Made five weeks ago, done last week', 36, 10)
  // Outside the eight weeks: neither added nor done in them.
  await made('Long ago', 120, 90)
  const step = await task(ctx.actorId, workspaceId, acme, 'A step, done', { done: true })
  await asTableOwner()`update task set parent_id = (select id from task where title = 'Made today, open' and project_id = ${acme}) where id = ${step}`

  const d = await dashboard(token)
  assert.equal(d.weeks.length, 8)
  assert.deepEqual(d.weeks[7], { from: plus(today, -6), to: today, done: 2, added: 2 })
  assert.deepEqual(d.weeks[6], { from: plus(today, -13), to: plus(today, -7), done: 1, added: 1 })
  assert.equal(d.weeks[2]!.added, 1)
  assert.equal(d.weeks[0]!.from, plus(today, -55))
  assert.equal(
    d.weeks.reduce((n, w) => n + w.done, 0),
    3,
  )
  assert.equal(d.numbers.done, d.weeks[7]!.done)
  assert.equal(d.numbers.done_before, d.weeks[6]!.done)
})

test('projects: done of all, and how many are late, the most late first', async () => {
  const { owner, acme, web } = await world()
  const { ctx, workspaceId, token } = owner
  await task(ctx.actorId, workspaceId, acme, 'Acme done', { done: true })
  await task(ctx.actorId, workspaceId, acme, 'Acme open', { due: AHEAD })
  await task(ctx.actorId, workspaceId, web, 'Web late', { due: LATE })
  await task(ctx.actorId, workspaceId, web, 'Web late too', { due: LATE })
  await task(ctx.actorId, workspaceId, web, 'Web done late', { due: LATE, done: true })
  const empty = await makeProject(ctx, workspaceId, 'Empty')

  const d = await dashboard(token)
  assert.deepEqual(
    d.projects.map(({ name, total, done, late }) => ({ name, total, done, late })),
    [
      { name: 'Website', total: 3, done: 1, late: 2 },
      { name: 'Acme', total: 2, done: 1, late: 0 },
    ],
  )
  assert.equal(
    d.projects.some((p) => p.id === empty),
    false,
  )
})

test('the next two weeks: every day from today, eight deadlines a day at most, and every one counted', async () => {
  const { owner, acme, web } = await world()
  const { ctx, workspaceId, token } = owner
  const { today } = await dashboard(token)
  for (let i = 0; i < 10; i++) await task(ctx.actorId, workspaceId, acme, `Acme ${i}`, { due: today })
  await task(ctx.actorId, workspaceId, web, 'Web next week', { due: plus(today, 7) })
  await task(ctx.actorId, workspaceId, web, 'Web in two weeks', { due: plus(today, 14) })
  await task(ctx.actorId, workspaceId, web, 'Web done', { due: plus(today, 1), done: true })
  await task(ctx.actorId, workspaceId, web, 'Web late', { due: LATE })

  const d = await dashboard(token)
  assert.deepEqual(
    d.days.map((x) => x.day),
    Array.from({ length: 14 }, (_, i) => plus(today, i)),
  )
  assert.equal(d.days[0]!.count, 10)
  assert.equal(d.days[0]!.tasks.length, 8)
  assert.deepEqual(
    d.days[7]!.tasks.map((t) => t.title),
    ['Web next week'],
  )
  assert.equal(
    d.days.reduce((n, x) => n + x.count, 0),
    11,
  )
  assert.deepEqual(
    d.deadline_projects.map(({ name, count }) => ({ name, count })),
    [
      { name: 'Acme', count: 10 },
      { name: 'Website', count: 1 },
    ],
  )
})

test('steps are part of their task: not counted, not listed', async () => {
  const { owner, acme, sam } = await world()
  const { ctx, workspaceId, token } = owner
  const parent = await task(ctx.actorId, workspaceId, acme, 'Sam late', { due: LATE, assignees: [sam.actorId] })
  // A late step on Sam, and a late step nobody took, under Sam's task.
  await task(ctx.actorId, workspaceId, acme, 'Step late', { due: LATE, assignees: [sam.actorId], under: parent })
  await task(ctx.actorId, workspaceId, acme, 'Step nobody', { due: LATE, under: parent })

  const d = await dashboard(token)
  const them = d.people.find((p) => p.actor_id === sam.actorId)
  assert.deepEqual({ open: them?.open, overdue: them?.overdue }, { open: 1, overdue: 1 })
  assert.equal(d.unassigned.open, 0)
  assert.equal(d.numbers.open, 1)
  assert.deepEqual(
    d.projects.map((p) => p.total),
    [1],
  )
  for (const lens of ['overdue', 'unassigned']) {
    const titles = ((await get(`/api/overview?view=${lens}`, token)).body.tasks as Row[]).map((t) => t.title)
    assert.deepEqual(titles, lens === 'overdue' ? ['Sam late'] : [], lens)
  }
})

test('a reader’s Reports count only what they can open', async () => {
  const { owner, acme, web, sam, ann } = await world()
  const { ctx, workspaceId, token } = owner
  const { today } = await dashboard(token)
  await task(ctx.actorId, workspaceId, acme, 'Sam on Acme', { due: LATE, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Sam on Website', { due: LATE, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Nobody on Website', { due: today })
  await task(ctx.actorId, workspaceId, web, 'Done on Website', { done: true })
  const annToken = await bearerFor(ann.actorId, workspaceId)

  // Ann is not on Website: none of its work is in her answer, not even as a count.
  const d = await dashboard(annToken)
  const samRow = d.people.find((p) => p.actor_id === sam.actorId)
  assert.deepEqual({ open: samRow?.open, overdue: samRow?.overdue }, { open: 1, overdue: 1 })
  assert.equal(d.unassigned.open, 0)
  assert.equal(d.numbers.open, 1)
  assert.equal(d.numbers.done, 0)
  assert.equal(d.numbers.this_week, 0)
  assert.deepEqual(
    d.projects.map((p) => p.name),
    ['Acme'],
  )
  assert.equal(
    d.weeks.reduce((n, w) => n + w.added, 0),
    1,
  )
  assert.deepEqual(d.deadline_projects, [])
  assert.equal(
    d.days.reduce((n, x) => n + x.count, 0),
    0,
  )
  const overdue = (await get('/api/overview?view=overdue', annToken)).body.tasks as Row[]
  assert.deepEqual(
    overdue.map((t) => t.title),
    ['Sam on Acme'],
  )
  assert.deepEqual((await get('/api/overview?view=unassigned', annToken)).body.tasks, [])
  assert.deepEqual((await get('/api/overview?view=done', annToken)).body.tasks, [])
})

test('the agent with nothing on it is not a row; with work, it is', async () => {
  const { owner, acme } = await world()
  const { ctx, workspaceId, token } = owner
  const made = await send('POST', '/api/agents', token, { name: 'Claude Code', project_ids: [acme], reach: 'mcp' })
  const agent = made.body.agent_id as string
  const listed = async () => (await dashboard(token)).people.find((p) => p.actor_id === agent)
  assert.equal(await listed(), undefined)
  await task(ctx.actorId, workspaceId, acme, 'For the agent', { assignees: [agent] })
  const row = await listed()
  assert.equal(row?.agent, true)
  assert.equal(row?.open, 1)
})

test('the lists: by due day and a page at a time, one person’s or nobody’s', async () => {
  const { owner, acme, web, sam, ann } = await world()
  const { ctx, workspaceId, token } = owner
  const { today } = await dashboard(token)
  await task(ctx.actorId, workspaceId, acme, 'Oldest', { due: '2019-06-01', assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Old', { due: LATE, assignees: [ann.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Old, nobody', { due: '2020-02-01' })
  await task(ctx.actorId, workspaceId, acme, 'Done old', { due: LATE, assignees: [sam.actorId], done: true })
  await task(ctx.actorId, workspaceId, acme, 'Today', { due: today, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, acme, 'Next', { due: '2098-01-01', assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, acme, 'Later', { due: AHEAD })
  await task(ctx.actorId, workspaceId, web, 'Undated, nobody')
  await task(ctx.actorId, workspaceId, web, 'Undated, Sam', { assignees: [sam.actorId] })

  const titles = async (q: string) => ((await get(`/api/overview?${q}`, token)).body.tasks as Row[]).map((t) => t.title)
  assert.deepEqual(await titles('view=overdue'), ['Oldest', 'Old', 'Old, nobody'])
  assert.deepEqual(await titles('view=week'), ['Today'])
  assert.deepEqual(await titles('view=later'), ['Next', 'Later'])
  // The undated by id, which is the order they were made in.
  assert.deepEqual(await titles('view=undated'), ['Undated, nobody', 'Undated, Sam'])
  assert.deepEqual(await titles('view=upcoming'), ['Today', 'Next', 'Later'])
  assert.deepEqual(await titles('view=open'), ['Oldest', 'Old', 'Old, nobody', 'Today', 'Next', 'Later', 'Undated, nobody', 'Undated, Sam'])
  // Nobody's, dated first and the undated after them.
  assert.deepEqual(await titles('view=unassigned'), ['Old, nobody', 'Later', 'Undated, nobody'])
  // One person's, and nobody's: what a press on a workload segment opens.
  assert.deepEqual(await titles(`view=overdue&who=${sam.actorId}`), ['Oldest'])
  assert.deepEqual(await titles(`view=upcoming&who=${sam.actorId}`), ['Today', 'Next'])
  assert.deepEqual(await titles('view=overdue&who=nobody'), ['Old, nobody'])
  assert.deepEqual(await titles('view=undated&who=nobody'), ['Undated, nobody'])
  assert.deepEqual(await titles('view=done'), ['Done old'])
  assert.deepEqual(await titles(`view=done&who=${sam.actorId}`), ['Done old'])

  const row = ((await get('/api/overview?view=overdue', token)).body.tasks as (Row & J)[])[0]!
  assert.equal(row.project_name, 'Acme')
  assert.equal(typeof row.number, 'number')
  assert.deepEqual(row.assignee_ids, [sam.actorId])
  assert.equal('done_on' in row, false)
  const finished = ((await get('/api/overview?view=done', token)).body.tasks as (Row & J)[])[0]!
  assert.equal(finished.done_on, today)

  // A page at a time, on a cursor, and the last page says there is no more.
  const walk = async (view: string) => {
    const seen: string[] = []
    let cursor: string | null = null
    let pages = 0
    do {
      const page: { body: J } = await get(
        `/api/overview?view=${view}&limit=1${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`,
        token,
      )
      seen.push(...(page.body.tasks as Row[]).map((t) => t.title))
      cursor = (page.body.next_cursor as string | null) ?? null
      pages++
    } while (cursor && pages < 20)
    return { seen, pages }
  }
  assert.deepEqual(await walk('unassigned'), { seen: ['Old, nobody', 'Later', 'Undated, nobody'], pages: 3 })
  await task(ctx.actorId, workspaceId, web, 'Done too', { done: true })
  const done = await walk('done')
  assert.deepEqual([...done.seen].sort(), ['Done old', 'Done too'])
  assert.equal(done.pages, 2)
})

test('a question Reports cannot answer is 400', async () => {
  const { owner, sam } = await world()
  const { token } = owner
  for (const q of [
    'view=deadlines',
    'view=progress',
    'view=everything',
    // The lens the first version drew, gone with it.
    'view=people',
    'view=dashboard&who=' + sam.actorId,
    'view=unassigned&who=' + sam.actorId,
    'view=unassigned&who=nobody',
    'view=overdue&who=somebody',
    'view=overdue&cursor=nonsense',
    'view=overdue&cursor=2020-01-01_nope',
    // A date to ISO and not to Postgres: refused here, not a 500 there.
    'view=overdue&cursor=0000-01-01_' + sam.actorId,
    'view=dashboard&cursor=2020-01-01_' + sam.actorId,
  ]) {
    assert.equal((await get(`/api/overview?${q}`, token)).status, 400, q)
  }
})

test('a project called Reports steps aside from the screen’s address', async () => {
  const { owner } = await world()
  const made = await send('POST', '/api/projects', owner.token, { name: 'Reports' })
  assert.equal(made.status, 201)
  const [row] = await asTableOwner()<{ slug: string }[]>`select slug from project where id = ${made.body.id as string}`
  // `/:ws/reports` is the screen; the project is still a place of its own.
  assert.equal(row!.slug, 'reports-2')
  await assert.rejects(asTableOwner()`update project set slug = 'reports' where id = ${made.body.id as string}`)
})
