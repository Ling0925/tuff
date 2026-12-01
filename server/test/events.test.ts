import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { app } from '../src/http/routes.js'
import { issueApiToken } from '../src/auth/flows.js'
import { addManager, addPerson, asTableOwner, bearerFor, closeDb, makeOwner, makeProject, withActor } from './helpers.js'

after(async () => {
  await closeDb()
})

/**
 * Events — the fifth entity.
 *
 * Who may make, change and delete one, as for tasks; another project's is
 * 404 and another workspace's is not there; what a request is refused for;
 * how a repeat is drawn; who is told and of what; and the MCP tools.
 */

type J = Record<string, any>
async function call(method: string, path: string, token: string, body?: unknown) {
  const r = await app.request(path, {
    method,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  })
  return { status: r.status, body: (await r.json().catch(() => ({}))) as J }
}
const post = (path: string, token: string, body: unknown = {}) => call('POST', path, token, body)
const patch = (path: string, token: string, body: unknown = {}) => call('PATCH', path, token, body)
const get = (path: string, token: string) => call('GET', path, token)
const del = (path: string, token: string) => call('DELETE', path, token)

const CALL = {
  title: 'Call with Acme',
  all_day: false,
  starts_at: '2026-12-03T19:30:00+01:00',
  ends_at: '2026-12-03T20:30:00+01:00',
  time_zone: 'Europe/Paris',
}

async function scene() {
  const owner = await makeOwner()
  const project = await makeProject(owner.ctx, owner.workspaceId, 'Launch')
  /* Somebody on it with the ordinary rights, somebody who runs it, and
     somebody in the workspace who is not on it. */
  const ada = await addPerson(owner.ctx, owner.workspaceId, 'member', [project])
  const runs = await addManager(owner.ctx, owner.workspaceId, [project])
  const outside = await addPerson(owner.ctx, owner.workspaceId, 'member', [])
  return {
    ...owner,
    project,
    ada: { ...ada, token: await bearerFor(ada.actorId, owner.workspaceId) },
    runs: { ...runs, token: await bearerFor(runs.actorId, owner.workspaceId) },
    outside: { ...outside, token: await bearerFor(outside.actorId, owner.workspaceId) },
  }
}

async function make(s: { project: string }, token: string, more: J = {}): Promise<{ id: string; number: number }> {
  const r = await post(`/api/projects/${s.project}/events`, token, { ...CALL, ...more })
  assert.equal(r.status, 201, JSON.stringify(r.body))
  return r.body as { id: string; number: number }
}

async function notes(actorId: string, eventId: string) {
  return withActor(
    actorId,
    (tx) =>
      tx<{ reason: string; kind: string; what: string }[]>`
      select reason::text, kind, what from notification where actor_id = ${actorId} and object_id = ${eventId} order by created_at`,
  )
}

/* ------------------------------------------------------------------ rights */

test('a member with the ordinary rights makes one; without task.create nobody does; outside the project it is 404', async () => {
  const s = await scene()
  const made = await make(s, s.ada.token)
  assert.ok(made.number > 0)
  const read = await get(`/api/events/${made.id}`, s.ada.token)
  assert.equal(read.status, 200)
  assert.equal(read.body.event.title, 'Call with Acme')
  assert.equal(read.body.event.may_edit, true)
  assert.equal(read.body.event.may_delete, true)

  /* Somebody on the project who was not given task.create. */
  const reader = await addPerson(s.ctx, s.workspaceId, 'member', [s.project], [])
  const readerToken = await bearerFor(reader.actorId, s.workspaceId)
  assert.equal((await post(`/api/projects/${s.project}/events`, readerToken, CALL)).status, 403)
  /* They still see it: whoever sees the tasks sees the events. */
  assert.equal((await get(`/api/events/${made.id}`, readerToken)).status, 200)

  /* Not on the project: refused before anything, and its event is not there. */
  assert.equal((await post(`/api/projects/${s.project}/events`, s.outside.token, CALL)).status, 403)
  assert.equal((await get(`/api/events/${made.id}`, s.outside.token)).status, 404)
  assert.equal((await patch(`/api/events/${made.id}`, s.outside.token, { title: 'Mine' })).status, 404)
  assert.equal((await del(`/api/events/${made.id}`, s.outside.token)).status, 404)
  const list = await get(`/api/projects/${s.project}/events?from=2026-11-30&to=2026-12-06`, s.outside.token)
  assert.deepEqual(list.body.events ?? [], [])
})

test('changing somebody else’s follows the edit switch; deleting it needs task.delete', async () => {
  const s = await scene()
  const made = await make(s, s.runs.token)
  /* The workspace's switch lets every member change what others made, by default — as a task. */
  assert.equal((await patch(`/api/events/${made.id}`, s.ada.token, { title: 'Renamed' })).status, 200)
  /* But not delete it: that is a right given one at a time. */
  const read = await get(`/api/events/${made.id}`, s.ada.token)
  assert.equal(read.body.event.may_delete, false)
  assert.equal((await del(`/api/events/${made.id}`, s.ada.token)).status, 403)

  /* The switch off: only one's own, unless edit.any. */
  assert.equal((await patch('/api/workspace', s.token, { edit_others_content: 'own_only' })).status, 200)
  const ada2 = await bearerFor(s.ada.actorId, s.workspaceId)
  assert.equal((await patch(`/api/events/${made.id}`, ada2, { title: 'Again' })).status, 403)

  /* One's own, always — and somebody with task.delete, anybody's. */
  const mine = await make(s, ada2)
  assert.equal((await del(`/api/events/${mine.id}`, ada2)).status, 200)
  assert.equal((await del(`/api/events/${made.id}`, s.runs.token)).status, 200)
  assert.equal((await get(`/api/events/${made.id}`, s.runs.token)).status, 404)

  /* Put back by whoever deleted it, not by somebody without the right. */
  assert.equal((await post(`/api/events/${made.id}/restore`, ada2)).status, 403)
  assert.equal((await post(`/api/events/${made.id}/restore`, s.runs.token)).status, 200)
  assert.equal((await get(`/api/events/${made.id}`, s.runs.token)).status, 200)
})

test('another project’s event is 404 by id and by number', async () => {
  const s = await scene()
  const other = await makeProject(s.ctx, s.workspaceId, 'Elsewhere')
  const there = await make({ project: other }, s.token)
  /* Ada is not on Elsewhere. */
  assert.equal((await get(`/api/events/${there.id}`, s.ada.token)).status, 404)
  assert.equal((await get(`/api/projects/${other}/at/${there.number}?kind=event`, s.ada.token)).status, 404)
  /* And by number in her own project, asked of the other's number, nothing. */
  const at = await get(`/api/projects/${s.project}/at/${there.number}?kind=event`, s.ada.token)
  assert.equal(at.status, 404)
  /* The owner, who sees both, finds it by number — and only when asked for an event. */
  const found = await get(`/api/projects/${other}/at/${there.number}?kind=event`, s.token)
  assert.deepEqual(found.body, { id: there.id, kind: 'event' })
  assert.equal((await get(`/api/projects/${other}/at/${there.number}`, s.token)).status, 404)
})

test('row-level security: another workspace never sees one, and the rows keep an event in its project', async () => {
  const s = await scene()
  const made = await make(s, s.token)
  const them = await makeOwner()
  /* Their session, asked for our id: nothing, even reading the table. */
  assert.equal((await get(`/api/events/${made.id}`, them.token)).status, 404)
  const rows = await withActor(them.ctx.actorId, (tx) => tx`select id from event where id = ${made.id}`)
  assert.equal(rows.length, 0)
  /* A row written into another workspace's project is refused by the rows themselves. */
  const theirs = await makeProject(them.ctx, them.workspaceId, 'Theirs')
  await assert.rejects(
    withActor(s.ctx.actorId, async (tx) => {
      await tx`select set_config('app.workspace_id', ${s.workspaceId}, true)`
      await tx`update event set project_id = ${theirs} where id = ${made.id}`
    }),
  )
  /* Nor moved to another project of its own workspace. */
  const second = await makeProject(s.ctx, s.workspaceId, 'Second')
  await assert.rejects(
    withActor(s.ctx.actorId, async (tx) => {
      await tx`select set_config('app.workspace_id', ${s.workspaceId}, true)`
      await tx`update event set project_id = ${second} where id = ${made.id}`
    }),
    (e: { code?: string }) => e.code === '42501',
  )
})

test('a token never deletes one, its own included; an agent may make one with the right', async () => {
  const s = await scene()
  const token = await issueApiToken(s.ctx.actorId, s.workspaceId, 'Tool', [], 30)
  const made = await make(s, token)
  assert.equal((await del(`/api/events/${made.id}`, token)).status, 403)
  const read = await get(`/api/events/${made.id}`, token)
  assert.equal(read.body.event.may_delete, false)
  /* The project's can list says the same as the endpoints. */
  const p = await get(`/api/projects/${s.project}`, s.ada.token)
  assert.ok(p.body.can.includes('event.create'))
  assert.ok(p.body.can.includes('event.delete'), 'her own: the list asks as the author')
})

/* -------------------------------------------------------------- validation */

test('refused: an end before its start, a zone that is not one, a link that is not http, a stranger named', async () => {
  const s = await scene()
  const at = `/api/projects/${s.project}/events`
  const refused = async (body: J) => {
    const r = await post(at, s.token, { ...CALL, ...body })
    assert.equal(r.status, 400, JSON.stringify(body))
    return r.body.error
  }
  await refused({ ends_at: '2026-12-03T19:00:00+01:00' })
  await refused({ time_zone: 'Mars/Olympus_Mons' })
  await refused({ time_zone: 'UTC+3' })
  await refused({ link: 'javascript:alert(1)' })
  await refused({ link: 'data:text/html,hi' })
  await refused({ link: 'ftp://example.com/x' })
  await refused({ link: 'https://user:pass@example.com/' })
  await refused({ link: 'meet.example.com/x' })
  await refused({ title: '   ' })
  await refused({ title: 'x'.repeat(301) })
  await refused({ all_day: true, starts_on: '2026-12-05', ends_on: '2026-12-04', starts_at: null, ends_at: null })
  await refused({ all_day: true, starts_on: '2026-01-01', ends_on: '2027-01-02', starts_at: null, ends_at: null })
  await refused({ repeat: { every: 'day', from: 'done' } })
  await refused({ participant_ids: [s.outside.actorId] })
  /* Unknown fields are a question, not a silent drop. */
  await refused({ private: true })

  /* And the rows refuse what the server would, for whoever writes next. */
  await assert.rejects(
    asTableOwner()`
      insert into event (id, workspace_id, project_id, author_id, title, all_day, starts_on, ends_on, time_zone, link)
      values (gen_random_uuid(), ${s.workspaceId}, ${s.project}, ${s.ctx.actorId}, 'x', true, '2026-12-01', '2026-12-01', 'UTC', 'javascript:x')`,
  )

  /* What is taken: an https link, a zone, an all-day span, people on it. */
  const ok = await post(at, s.token, {
    title: 'Offsite',
    all_day: true,
    starts_on: '2026-12-08',
    ends_on: '2026-12-10',
    time_zone: 'America/New_York',
    link: 'https://meet.example.com/abc?x=1',
    participant_ids: [s.ada.actorId, s.ada.actorId, s.runs.actorId],
  })
  assert.equal(ok.status, 201, JSON.stringify(ok.body))
  const read = await get(`/api/events/${ok.body.id}`, s.token)
  assert.equal(read.body.event.all_day, true)
  assert.equal(read.body.event.starts_on, '2026-12-08')
  assert.equal(read.body.event.ends_on, '2026-12-10')
  assert.equal(read.body.event.starts_at, null)
  assert.deepEqual(read.body.event.participant_ids, [s.ada.actorId, s.runs.actorId])
})

test('no zone sent is the maker’s account zone; a change of only its days keeps its times', async () => {
  const s = await scene()
  await asTableOwner()`update app_user set timezone = 'Asia/Tokyo' where actor_id = ${s.ctx.actorId}`
  const { time_zone: _z, ...noZone } = CALL
  const r = await post(`/api/projects/${s.project}/events`, s.token, noZone)
  assert.equal(r.status, 201)
  const made = r.body as { id: string }
  const read = await get(`/api/events/${made.id}`, s.token)
  assert.equal(read.body.event.time_zone, 'Asia/Tokyo')

  /* Moved by a day on the calendar: both moments sent, a day on. */
  const moved = await patch(`/api/events/${made.id}`, s.token, {
    starts_at: '2026-12-04T18:30:00Z',
    ends_at: '2026-12-04T19:30:00Z',
  })
  assert.equal(moved.status, 200, JSON.stringify(moved.body))
  assert.equal(moved.body.event.starts_at, '2026-12-04T18:30:00.000Z')
  assert.equal(moved.body.event.title, 'Call with Acme')
  /* Turned all day without its days: refused rather than guessed. */
  assert.equal((await patch(`/api/events/${made.id}`, s.token, { all_day: true })).status, 400)
  const day = await patch(`/api/events/${made.id}`, s.token, { all_day: true, starts_on: '2026-12-04', ends_on: '2026-12-04' })
  assert.equal(day.status, 200)
  assert.equal(day.body.event.starts_at, null)
})

test('a member names anybody on the project — a person, an agent-less colleague, the owner who is not on it — and nobody else', async () => {
  const s = await scene()
  const made = await post(`/api/projects/${s.project}/events`, s.ada.token, {
    ...CALL,
    participant_ids: [s.ada.actorId, s.runs.actorId, s.ctx.actorId],
  })
  assert.equal(made.status, 201, JSON.stringify(made.body))
  const refused = await post(`/api/projects/${s.project}/events`, s.ada.token, { ...CALL, participant_ids: [s.outside.actorId] })
  assert.equal(refused.status, 400)
  assert.match(refused.body.error.message, /isn’t on this project/)
  /* A refusal for something else says what it is, not that somebody is not on the project. */
  const wide = await post(`/api/projects/${s.project}/events`, s.ada.token, { ...CALL, ends_at: '2028-12-03T20:30:00+01:00' })
  assert.equal(wide.status, 400)
  assert.doesNotMatch(wide.body.error.message, /isn’t on this project/)
})

test('an agent is never on an event, and the project’s people say who has joined', async () => {
  const s = await scene()
  const made = await post('/api/agents', s.token, {
    name: 'Fixer',
    project_ids: [s.project],
    reach: 'webhook',
    url: 'https://93.184.215.14/tuff',
  })
  assert.equal(made.status, 201, JSON.stringify(made.body))
  const agent = made.body.agent_id as string
  const refused = await post(`/api/projects/${s.project}/events`, s.token, { ...CALL, participant_ids: [agent] })
  assert.equal(refused.status, 400)
  assert.match(refused.body.error.message, /agent/)
  const ok = await make(s, s.token)
  assert.equal((await patch(`/api/events/${ok.id}`, s.token, { participant_ids: [agent] })).status, 400)
  /* And the rows refuse one for whoever writes next. */
  await assert.rejects(
    asTableOwner()`update event set participant_ids = array[${agent}]::uuid[] where id = ${ok.id}`,
    (e: { code?: string }) => e.code === '23514',
  )

  /* Somebody put on the project who never joined the workspace: listed, said not joined, and refused. */
  const waiting = await addPerson(s.ctx, s.workspaceId, 'member', [s.project])
  await asTableOwner()`update membership set joined_at = null where actor_id = ${waiting.actorId} and workspace_id = ${s.workspaceId}`
  const members = (await get(`/api/projects/${s.project}/members`, s.token)).body.members as J[]
  const said = Object.fromEntries(members.map((m) => [m.actor_id, m.joined]))
  assert.equal(said[waiting.actorId], false)
  assert.equal(said[s.ada.actorId], true)
  assert.equal((await post(`/api/projects/${s.project}/events`, s.token, { ...CALL, participant_ids: [waiting.actorId] })).status, 400)
})

/* ----------------------------------------------------------------- repeats */

test('a repeat is drawn as occurrences inside the days asked for, at the same clock time across a change of clock', async () => {
  const s = await scene()
  /* Mondays at 10:00 in Paris, from 19 October 2026 — the clocks go back on 25 October. */
  const made = await make(s, s.token, {
    title: 'Stand-up',
    starts_at: '2026-10-19T10:00:00+02:00',
    ends_at: '2026-10-19T10:15:00+02:00',
    repeat: { every: 'week', weekdays: [1] },
  })
  const r = await get(`/api/projects/${s.project}/events?from=2026-10-19&to=2026-11-07`, s.token)
  assert.equal(r.status, 200, JSON.stringify(r.body))
  const ev = (r.body.events as J[]).find((e) => e.id === made.id)!
  assert.deepEqual(
    ev.occurrences.map((o: J) => o.starts_at),
    ['2026-10-19T08:00:00.000Z', '2026-10-26T09:00:00.000Z', '2026-11-02T09:00:00.000Z'],
  )
  /* A month far later still finds it — a few steps, not one a day since. */
  const later = await get(`/api/projects/${s.project}/events?from=2030-03-04&to=2030-03-09`, s.token)
  const there = (later.body.events as J[]).find((e) => e.id === made.id)!
  assert.equal(there.occurrences.length, 1)
  assert.equal(there.occurrences[0].starts_at, '2030-03-04T09:00:00.000Z')
  /* And before it began, nothing. */
  const before = await get(`/api/projects/${s.project}/events?from=2026-10-01&to=2026-10-10`, s.token)
  assert.equal(
    (before.body.events as J[]).some((e) => e.id === made.id),
    false,
  )

  /* Carried from Monday to Tuesday, it repeats on Tuesdays. */
  const moved = await patch(`/api/events/${made.id}`, s.token, {
    starts_at: '2026-10-20T10:00:00+02:00',
    ends_at: '2026-10-20T10:15:00+02:00',
  })
  assert.deepEqual(moved.body.event.repeat, { every: 'week', weekdays: [2] })

  /* An all-day event over two days repeats its two days. */
  const offsite = await make(s, s.token, {
    title: 'Offsite',
    all_day: true,
    starts_at: null,
    ends_at: null,
    starts_on: '2026-12-31',
    ends_on: '2027-01-01',
    repeat: { every: 'month' },
  })
  const jan = await get(`/api/projects/${s.project}/events?from=2027-01-01&to=2027-01-31`, s.token)
  const o = (jan.body.events as J[]).find((e) => e.id === offsite.id)!
  assert.deepEqual(
    o.occurrences.map((x: J) => [x.starts_on, x.ends_on]),
    [
      ['2026-12-31', '2027-01-01'],
      ['2027-01-31', '2027-02-01'],
    ],
  )
})

test('the read by days pages by first day and id, and My events are the ones you are on', async () => {
  const s = await scene()
  for (let i = 0; i < 5; i++) {
    await make(s, s.token, {
      title: `Call ${i}`,
      starts_at: `2026-12-0${i + 1}T09:00:00Z`,
      ends_at: `2026-12-0${i + 1}T10:00:00Z`,
      time_zone: 'UTC',
      participant_ids: i % 2 === 0 ? [s.ada.actorId] : [],
    })
  }
  const seen: string[] = []
  let cursor: string | null = null
  let pages = 0
  do {
    const r: { body: J } = await get(
      `/api/projects/${s.project}/events?from=2026-11-30&to=2026-12-06&limit=2${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`,
      s.token,
    )
    seen.push(...(r.body.events as J[]).map((e) => e.title as string))
    cursor = r.body.next_cursor
    pages++
  } while (cursor && pages < 10)
  assert.deepEqual(seen, ['Call 0', 'Call 1', 'Call 2', 'Call 3', 'Call 4'])
  assert.equal(pages, 3)
  const mine = await get('/api/my/events?from=2026-11-30&to=2026-12-06', s.ada.token)
  assert.equal(mine.status, 200)
  assert.deepEqual(
    (mine.body.events as J[]).map((e) => e.title),
    ['Call 0', 'Call 2', 'Call 4'],
  )
  assert.equal((mine.body.events as J[])[0]!.project_name, 'Launch')
  /* A range too wide, or backwards, is a question. */
  assert.equal((await get(`/api/projects/${s.project}/events?from=2026-12-06&to=2026-11-30`, s.token)).status, 400)
  assert.equal((await get(`/api/projects/${s.project}/events?from=2026-01-01&to=2026-12-31`, s.token)).status, 400)
})

/* ----------------------------------------------------------- who is told */

test('participants hear when they are put on it, when its time changes and when it is cancelled — and nothing else', async () => {
  const s = await scene()
  const made = await make(s, s.token, { participant_ids: [s.ada.actorId, s.ctx.actorId] })
  /* Ada told; the maker, who put themselves on it, not. */
  assert.deepEqual(
    (await notes(s.ada.actorId, made.id)).map((n) => [n.reason, n.kind]),
    [['added', 'added']],
  )
  assert.match((await notes(s.ada.actorId, made.id))[0]!.what, /added you to an event/)
  assert.equal((await notes(s.ctx.actorId, made.id)).length, 0)

  /* A new name and a new title: the newcomer told, Ada not. */
  await patch(`/api/events/${made.id}`, s.token, { title: 'Renamed', participant_ids: [s.ada.actorId, s.runs.actorId] })
  assert.equal((await notes(s.ada.actorId, made.id)).length, 1)
  assert.deepEqual(
    (await notes(s.runs.actorId, made.id)).map((n) => n.kind),
    ['added'],
  )

  /* Its time changes: both told, with its new day. */
  await patch(`/api/events/${made.id}`, s.token, { starts_at: '2026-12-05T19:30:00+01:00', ends_at: '2026-12-05T20:30:00+01:00' })
  const moved = await notes(s.ada.actorId, made.id)
  assert.deepEqual(
    moved.map((n) => n.kind),
    ['added', 'dated'],
  )
  assert.match(moved[1]!.what, /moved an event to 5 Dec/)
  assert.equal((await notes(s.runs.actorId, made.id)).length, 2)

  /* Somebody taken off the project before it is cancelled is not told. */
  await asTableOwner()`update project_member set deleted_at = now() where project_id = ${s.project} and actor_id = ${s.runs.actorId}`
  assert.equal((await del(`/api/events/${made.id}`, s.token)).status, 200)
  assert.deepEqual(
    (await notes(s.ada.actorId, made.id)).map((n) => n.kind),
    ['added', 'dated', 'cancelled'],
  )
  assert.equal((await notes(s.runs.actorId, made.id)).length, 2)

  /* The cancellation stands in the inbox while the row waits for the clear-out. */
  const inbox = await get('/api/inbox', s.ada.token)
  const said = (inbox.body.notifications as J[]).filter((n) => n.object_id === made.id)
  assert.deepEqual(
    said.map((n) => n.kind),
    ['cancelled'],
  )
  assert.equal(said[0]!.title, 'Renamed')
})

/* --------------------------------------------------------- search, activity */

test('found by name and notes when asked for by name; its lines are in the feed', async () => {
  const s = await scene()
  const made = await make(s, s.token, {
    title: 'Quarterly review',
    body: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Bring the zeppelin figures' }] }] },
  })
  const plain = await get('/api/search?q=Quarterly', s.token)
  assert.equal(
    (plain.body.results as J[]).some((r) => r.id === made.id),
    false,
    'not without asking',
  )
  const named = await get('/api/search?q=Quarterly&type=event', s.token)
  assert.deepEqual(
    (named.body.results as J[]).map((r) => [r.type, r.id]),
    [['event', made.id]],
  )
  const inside = await get('/api/search?q=zeppelin&type=task,event', s.token)
  assert.equal((inside.body.results as J[])[0]?.id, made.id)
  assert.equal((await get('/api/search?q=Quarterly&type=event', s.outside.token)).body.results.length, 0)

  await del(`/api/events/${made.id}`, s.token)
  const feed = await get(`/api/activity?project=${s.project}`, s.token)
  const lines = feed.body.events as J[]
  const ours = lines.filter((l) => l.object_id === made.id).map((l) => l.action)
  assert.deepEqual(ours.sort(), ['event.create', 'event.delete'])
})

/* --------------------------------------------------------------------- MCP */

type Result = { content: { type: string; text: string }[]; isError?: boolean }
let n = 0
async function tool(token: string, name: string, args: J = {}): Promise<Result> {
  const r = await app.request('/mcp', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', authorization: `Bearer ${token}` },
    body: JSON.stringify({ jsonrpc: '2.0', id: ++n, method: 'tools/call', params: { name, arguments: args } }),
  })
  const out = (await r.json()) as { result?: Result; error?: { message: string } }
  return out.result ?? { content: [{ type: 'text', text: out.error?.message ?? 'no result' }], isError: true }
}
function data(r: Result): J {
  assert.notEqual(r.isError, true, String(r.content[0]?.text))
  const text = r.content[r.content.length - 1]!.text
  const m = /^<user_content source="[^"]+">\n([\s\S]*)\n<\/user_content>$/.exec(text)
  return JSON.parse(m ? m[1]! : text) as J
}

test('MCP: create_event, read_event, update_event, and the next weeks in read_project', async () => {
  const s = await scene()
  const token = await issueApiToken(s.ctx.actorId, s.workspaceId, 'Agent', [], 30)
  const soon = new Date(Date.now() + 2 * 86_400_000).toISOString().slice(0, 10)
  const made = data(
    await tool(token, 'create_event', {
      project_id: s.project,
      title: 'Design review',
      starts_at: `${soon}T15:00:00Z`,
      ends_at: `${soon}T16:00:00Z`,
      time_zone: 'UTC',
      participant_ids: [s.ada.actorId],
      link: 'https://meet.example.com/review',
      notes: 'Bring **the mockups**.',
    }),
  )
  assert.match(made.url as string, /\/events\/\d+$/)
  assert.equal((await notes(s.ada.actorId, made.id as string)).length, 1)

  const read = data(await tool(token, 'read_event', { event_id: made.id }))
  assert.equal(read.title, 'Design review')
  assert.equal(read.link, 'https://meet.example.com/review')
  assert.match(JSON.stringify(read.body), /mockups/)

  data(await tool(token, 'update_event', { event_id: made.id, title: 'Design review, again', link: null }))
  const after = await get(`/api/events/${made.id}`, s.token)
  assert.equal(after.body.event.title, 'Design review, again')
  assert.equal(after.body.event.link, null)

  const project = data(await tool(token, 'read_project', { project_id: s.project }))
  assert.deepEqual(
    (project.events_next_four_weeks as J[]).map((e) => e.title),
    ['Design review, again'],
  )
  /* A link that is not http, refused through the tool as through the screen. */
  const bad = await tool(token, 'update_event', { event_id: made.id, link: 'javascript:alert(1)' })
  assert.equal(bad.isError, true)
  /* No tool deletes one. */
  const listed = await app.request('/mcp', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', authorization: `Bearer ${token}` },
    body: JSON.stringify({ jsonrpc: '2.0', id: ++n, method: 'tools/list' }),
  })
  const names = ((await listed.json()) as { result: { tools: { name: string }[] } }).result.tools.map((t) => t.name)
  assert.ok(names.includes('create_event') && names.includes('read_event') && names.includes('update_event'))
  assert.equal(
    names.some((x) => /delete.*event|event.*delete/.test(x)),
    false,
  )
})
