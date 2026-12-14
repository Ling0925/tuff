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
 * project, by four lenses of one answer, behind the Members screen's right
 * and bounded by what the reader can open.
 */
type J = Record<string, unknown>
type Person = { actor_id: string; name: string; agent: boolean; open: number; overdue: number }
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

test('who may open Reports: the Members screen’s right, decided in can()', async () => {
  const { owner, acme, sam, ann } = await world()
  const { ctx, workspaceId, token } = owner
  const samToken = await bearerFor(sam.actorId, workspaceId)
  const annToken = await bearerFor(ann.actorId, workspaceId)

  // The owner always; a member while the switch says members, which is the default.
  assert.equal((await get('/api/overview', token)).status, 200)
  assert.equal((await get('/api/overview', samToken)).status, 200)
  assert.equal(((await get('/api/me', samToken)).body.can as string[]).includes('members.read'), true)

  // The owner keeps the Members screen to themselves: Reports go with it.
  await withActor(
    ctx.actorId,
    (tx) => tx`update workspace set settings = settings || '{"who_sees_members":"owner"}' where id = ${workspaceId}`,
  )
  assert.equal((await get('/api/overview', samToken)).status, 403)
  assert.equal((await get('/api/overview?view=overdue', samToken)).status, 403)
  assert.equal(((await get('/api/me', samToken)).body.can as string[]).includes('members.read'), false)
  assert.equal((await get('/api/overview', token)).status, 200)

  // And the owner's word about one person wins over the switch, either way.
  await asTableOwner()`update membership set may_see_members = true where workspace_id = ${workspaceId} and actor_id = ${ann.actorId}`
  assert.equal((await get('/api/overview', annToken)).status, 200)
  await withActor(
    ctx.actorId,
    (tx) => tx`update workspace set settings = settings || '{"who_sees_members":"members"}' where id = ${workspaceId}`,
  )
  await asTableOwner()`update membership set may_see_members = false where workspace_id = ${workspaceId} and actor_id = ${sam.actorId}`
  assert.equal((await get('/api/overview', samToken)).status, 403)

  // Never an agent, whoever connected it.
  const made = await send('POST', '/api/agents', token, { name: 'Claude Code', project_ids: [acme], reach: 'mcp' })
  assert.equal(made.status, 201)
  assert.equal((await get('/api/overview', made.body.token as string)).status, 403)

  // A token made for some projects is no project's answer; the owner's own
  // token for everything is the owner.
  const limited = await issueApiToken(ctx.actorId, workspaceId, 'For Acme', [acme], 30)
  const wide = await issueApiToken(ctx.actorId, workspaceId, 'Everything', [], 30)
  assert.equal((await get('/api/overview', limited)).status, 403)
  assert.equal((await get('/api/overview', wide)).status, 200)
})

test('the people lens: open and overdue per person, the unassigned their own row', async () => {
  const { owner, acme, web, sam, ann } = await world()
  const { ctx, workspaceId, token } = owner
  await task(ctx.actorId, workspaceId, acme, 'Sam late', { due: LATE, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Sam ahead', { due: AHEAD, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Sam undated', { assignees: [sam.actorId] })
  // Finished late is history, not a problem.
  await task(ctx.actorId, workspaceId, acme, 'Sam done late', { due: LATE, assignees: [sam.actorId], done: true })
  // Two people on one task, where the project lets it: on each of them.
  await severalOn(acme)
  await task(ctx.actorId, workspaceId, acme, 'Both late', { due: LATE, assignees: [sam.actorId, ann.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Nobody late', { due: LATE })
  await task(ctx.actorId, workspaceId, acme, 'Nobody undated')
  // A project put away is nobody's work until it is brought back.
  const shelved = await makeProject(ctx, workspaceId, 'Shelved')
  await task(ctx.actorId, workspaceId, shelved, 'Shelved late', { due: LATE, assignees: [sam.actorId] })
  await asTableOwner()`update project set archived_at = now() where id = ${shelved}`

  const r = await get('/api/overview?view=people', token)
  assert.equal(r.status, 200)
  assert.equal(r.body.view, 'people')
  const people = r.body.people as Person[]
  const by = (id: string) => people.find((p) => p.actor_id === id)
  assert.deepEqual({ open: by(sam.actorId)?.open, overdue: by(sam.actorId)?.overdue }, { open: 4, overdue: 2 })
  assert.deepEqual({ open: by(ann.actorId)?.open, overdue: by(ann.actorId)?.overdue }, { open: 1, overdue: 1 })
  // Somebody with nothing on them is listed: who is free is half the question.
  assert.deepEqual({ open: by(ctx.actorId)?.open, overdue: by(ctx.actorId)?.overdue }, { open: 0, overdue: 0 })
  assert.deepEqual(r.body.unassigned, { open: 2, overdue: 1 })
  // By name, so a row stays where it was when the numbers change.
  assert.deepEqual(
    people.map((p) => p.name),
    [...people.map((p) => p.name)].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())),
  )
  // The default lens is the people.
  assert.deepEqual((await get('/api/overview', token)).body.people, people)
})

test('steps are part of their task: not counted, not listed', async () => {
  const { owner, acme, sam } = await world()
  const { ctx, workspaceId, token } = owner
  const parent = await task(ctx.actorId, workspaceId, acme, 'Sam late', { due: LATE, assignees: [sam.actorId] })
  // A late step on Sam, and a late step nobody took, under Sam's task.
  await task(ctx.actorId, workspaceId, acme, 'Step late', { due: LATE, assignees: [sam.actorId], under: parent })
  await task(ctx.actorId, workspaceId, acme, 'Step nobody', { due: LATE, under: parent })

  const r = await get('/api/overview', token)
  const them = (r.body.people as Person[]).find((p) => p.actor_id === sam.actorId)
  assert.deepEqual({ open: them?.open, overdue: them?.overdue }, { open: 1, overdue: 1 })
  assert.deepEqual(r.body.unassigned, { open: 0, overdue: 0 })
  for (const lens of ['overdue', 'unassigned']) {
    const titles = ((await get(`/api/overview?view=${lens}`, token)).body.tasks as Row[]).map((t) => t.title)
    assert.deepEqual(titles, lens === 'overdue' ? ['Sam late'] : [], lens)
  }
})

test('a reader’s Reports count only what they can open', async () => {
  const { owner, acme, web, sam, ann } = await world()
  const { ctx, workspaceId } = owner
  await task(ctx.actorId, workspaceId, acme, 'Sam on Acme', { due: LATE, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Sam on Website', { due: LATE, assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Nobody on Website', { due: LATE })
  const annToken = await bearerFor(ann.actorId, workspaceId)

  // Ann is not on Website: none of its work is in her answer, not even as a count.
  const people = (await get('/api/overview?view=people', annToken)).body
  const samRow = (people.people as Person[]).find((p) => p.actor_id === sam.actorId)
  assert.deepEqual({ open: samRow?.open, overdue: samRow?.overdue }, { open: 1, overdue: 1 })
  assert.deepEqual(people.unassigned, { open: 0, overdue: 0 })
  const overdue = (await get('/api/overview?view=overdue', annToken)).body.tasks as Row[]
  assert.deepEqual(
    overdue.map((t) => t.title),
    ['Sam on Acme'],
  )
  assert.deepEqual((await get('/api/overview?view=unassigned', annToken)).body.tasks, [])
})

test('the agent with nothing on it is not a row; with work, it is', async () => {
  const { owner, acme } = await world()
  const { ctx, workspaceId, token } = owner
  const made = await send('POST', '/api/agents', token, { name: 'Claude Code', project_ids: [acme], reach: 'mcp' })
  const agent = made.body.agent_id as string
  const listed = async () => ((await get('/api/overview', token)).body.people as Person[]).find((p) => p.actor_id === agent)
  assert.equal(await listed(), undefined)
  await task(ctx.actorId, workspaceId, acme, 'For the agent', { assignees: [agent] })
  const row = await listed()
  assert.equal(row?.agent, true)
  assert.equal(row?.open, 1)
})

test('the three lists: overdue, upcoming and unassigned, by due day and a page at a time', async () => {
  const { owner, acme, web, sam, ann } = await world()
  const { ctx, workspaceId, token } = owner
  await task(ctx.actorId, workspaceId, acme, 'Oldest', { due: '2019-06-01', assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Old', { due: LATE, assignees: [ann.actorId] })
  await task(ctx.actorId, workspaceId, web, 'Old, nobody', { due: '2020-02-01' })
  await task(ctx.actorId, workspaceId, acme, 'Done old', { due: LATE, assignees: [sam.actorId], done: true })
  await task(ctx.actorId, workspaceId, acme, 'Next', { due: '2098-01-01', assignees: [sam.actorId] })
  await task(ctx.actorId, workspaceId, acme, 'Later', { due: AHEAD })
  await task(ctx.actorId, workspaceId, web, 'Undated, nobody')
  await task(ctx.actorId, workspaceId, web, 'Undated, Sam', { assignees: [sam.actorId] })

  const titles = async (q: string) => ((await get(`/api/overview?${q}`, token)).body.tasks as Row[]).map((t) => t.title)
  assert.deepEqual(await titles('view=overdue'), ['Oldest', 'Old', 'Old, nobody'])
  assert.deepEqual(await titles('view=upcoming'), ['Next', 'Later'])
  // Nobody's, dated first and the undated after them.
  assert.deepEqual(await titles('view=unassigned'), ['Old, nobody', 'Later', 'Undated, nobody'])
  // One person's: what a press on their overdue count opens.
  assert.deepEqual(await titles(`view=overdue&who=${sam.actorId}`), ['Oldest'])
  assert.deepEqual(await titles(`view=upcoming&who=${sam.actorId}`), ['Next'])

  const row = ((await get('/api/overview?view=overdue', token)).body.tasks as (Row & J)[])[0]!
  assert.equal(row.project_name, 'Acme')
  assert.equal(typeof row.number, 'number')
  assert.deepEqual(row.assignee_ids, [sam.actorId])

  // A page at a time, on a cursor, and the last page says there is no more.
  const seen: string[] = []
  let cursor: string | null = null
  let pages = 0
  do {
    const page: { body: J } = await get(
      `/api/overview?view=unassigned&limit=1${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`,
      token,
    )
    seen.push(...(page.body.tasks as Row[]).map((t) => t.title))
    cursor = (page.body.next_cursor as string | null) ?? null
    pages++
  } while (cursor && pages < 10)
  assert.deepEqual(seen, ['Old, nobody', 'Later', 'Undated, nobody'])
  assert.equal(pages, 3)
})

test('a question Reports cannot answer is 400', async () => {
  const { owner, sam } = await world()
  const { token } = owner
  for (const q of [
    'view=deadlines',
    'view=progress',
    'view=everything',
    'view=people&who=' + sam.actorId,
    'view=unassigned&who=' + sam.actorId,
    'view=overdue&who=somebody',
    'view=overdue&cursor=nonsense',
    'view=overdue&cursor=2020-01-01_nope',
    // A date to ISO and not to Postgres: refused here, not a 500 there.
    'view=overdue&cursor=0000-01-01_' + sam.actorId,
    'view=people&cursor=2020-01-01_' + sam.actorId,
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
