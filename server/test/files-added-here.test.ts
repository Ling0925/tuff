import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { app } from '../src/http/routes.js'
import { closeRealtime } from '../src/realtime.js'
import { addPerson, asTableOwner, bearerFor, closeDb, makeOwner, makeProject, stamp } from './helpers.js'

/*
 * Files shows what was added to Files, and every file on request — and a
 * file shown in a body says where before it is deleted.
 * "Added to Files"; the deleting docs spec.
 */
after(async () => {
  await closeRealtime()
  await closeDb()
})

type Res = { status: number; body: Record<string, any> }
async function call(token: string, method: string, path: string, body?: unknown): Promise<Res> {
  const r = await app.request(path, {
    method,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  return { status: r.status, body: (await r.json().catch(() => ({}))) as Record<string, any> }
}
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')
async function upload(token: string, path: string, name: string): Promise<string> {
  const form = new FormData()
  form.append('file', new File([png], name, { type: 'image/png' }))
  const r = await app.request(path, { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: form })
  assert.equal(r.status, 201, `${path} ${await r.clone().text()}`)
  return ((await r.json()) as { id: string }).id
}
const text = (t: string) => ({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: t }] }] })
const showing = (fileId: string, name: string) => ({
  type: 'doc',
  content: [
    { type: 'paragraph', content: [{ type: 'text', text: 'Step one' }] },
    { type: 'attachment', attrs: { fileId, name, kind: 'image' } },
  ],
})

type Row = {
  id: string
  name: string
  kind: string
  origin_type: string | null
  origin_id: string | null
  origin_doc_title?: string | null
}

/**
 * A project with one of everything: Ann's upload, document, link, folder and
 * an upload into the folder; a screenshot pasted into a task, an
 * announcement and a published guide; a picture put into her draft; and a
 * task's screenshot she filed in the folder afterwards.
 */
async function world() {
  const owner = await makeOwner()
  const p = await makeProject(owner.ctx, owner.workspaceId, `Added ${stamp()}`)
  const ann = await addPerson(owner.ctx, owner.workspaceId, 'member', [p])
  const ben = await addPerson(owner.ctx, owner.workspaceId, 'member', [p])
  const dev = await addPerson(owner.ctx, owner.workspaceId, 'member', [])
  const t = {
    ann: await bearerFor(ann.actorId, owner.workspaceId),
    ben: await bearerFor(ben.actorId, owner.workspaceId),
    dev: await bearerFor(dev.actorId, owner.workspaceId),
  }
  const make = async (what: Record<string, unknown>) => {
    const r = await call(t.ann, 'POST', `/api/projects/${p}/files`, what)
    assert.equal(r.status, 201, JSON.stringify(r.body))
    return r.body.id as string
  }
  const ids = {} as Record<string, string>
  ids.upload = await upload(t.ann, `/api/projects/${p}/uploads`, 'brief.png')
  ids.doc = await make({ name: 'Guide', body: text('How to') })
  ids.link = await make({ name: 'Site', url: 'https://example.com/site' })
  ids.folder = await make({ name: 'Brand', is_folder: true })
  ids.filed = await upload(t.ann, `/api/projects/${p}/uploads?folder=${ids.folder}`, 'logo.png')

  /* A task's screenshot: uploaded, then put in the task's body. */
  ids.taskShot = await upload(t.ann, `/api/projects/${p}/uploads`, 'task-shot.png')
  const task = await call(t.ann, 'POST', `/api/projects/${p}/tasks`, {
    title: 'Fix the login',
    body: showing(ids.taskShot, 'task-shot.png'),
  })
  assert.equal(task.status, 201, JSON.stringify(task.body))
  ids.task = task.body.id as string
  /* An announcement's. */
  ids.postShot = await upload(t.ann, `/api/projects/${p}/uploads`, 'post-shot.png')
  const post = await call(t.ann, 'POST', `/api/projects/${p}/posts`, {
    title: 'Launch notes',
    body: showing(ids.postShot, 'post-shot.png'),
  })
  assert.ok(post.status === 200 || post.status === 201, JSON.stringify(post.body))
  ids.post = post.body.id as string
  /* A guide's, put into the document from the first byte, as the editor does. */
  ids.guide = await make({ name: 'How to set up billing', body: text('Guide') })
  ids.guideShot = await upload(t.ann, `/api/projects/${p}/uploads?into=${ids.guide}`, 'guide-shot.png')
  assert.equal((await call(t.ann, 'PATCH', `/api/files/${ids.guide}`, { body: showing(ids.guideShot, 'guide-shot.png') })).status, 200)
  /* Another task's screenshot, filed in the folder by hand. */
  ids.movedShot = await upload(t.ann, `/api/projects/${p}/uploads`, 'moved-shot.png')
  const other = await call(t.ann, 'POST', `/api/projects/${p}/tasks`, { title: 'Other', body: showing(ids.movedShot, 'moved-shot.png') })
  assert.equal(other.status, 201)
  assert.equal((await call(t.ann, 'PATCH', `/api/files/${ids.movedShot}`, { folder_id: ids.folder })).status, 200)

  const [o] = await asTableOwner()<{ task: string | null; post: string | null; guide: string | null }[]>`
    select (select origin_type from file where id = ${ids.taskShot}) as task,
           (select origin_type from file where id = ${ids.postShot}) as post,
           (select origin_type from file where id = ${ids.guideShot}) as guide`
  assert.deepEqual(o, { task: 'task', post: 'post', guide: 'file' }, 'each attachment says where it was first put')
  return { p, t, ids, ann, ben, workspaceId: owner.workspaceId }
}

const list = async (token: string, p: string, query: string) => {
  const r = await call(token, 'GET', `/api/projects/${p}/files${query ? `?${query}` : ''}`)
  assert.equal(r.status, 200, JSON.stringify(r.body))
  return r.body
}
const idsOf = (rows: Row[]) => rows.map((r) => r.id)

/* Every page of a list, walked by its cursor. */
async function walk(token: string, p: string, query: string) {
  const seen: Row[] = []
  let cursor: string | null = null
  let pages = 0
  do {
    const body: Record<string, any> = await list(token, p, `${query}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`)
    seen.push(...(body.files as Row[]))
    cursor = body.next_cursor
    pages++
  } while (cursor && pages < 100)
  return { seen, pages }
}

test('asked without origin, every file, as before; origin=all says the same', async () => {
  const { p, t, ids } = await world()
  const whole = idsOf((await list(t.ann, p, '')).files)
  const all = idsOf((await list(t.ann, p, 'origin=all')).files)
  assert.deepEqual(all, whole)
  for (const k of ['taskShot', 'postShot', 'guideShot', 'upload', 'doc', 'link', 'folder', 'filed'])
    assert.ok(whole.includes(ids[k]!), `${k} listed`)
  /* A page, the top level, a type: the same with and without origin=all. */
  for (const q of ['limit=100', 'folder=top&limit=100', 'kind=images&limit=100', 'q=shot&limit=100']) {
    assert.deepEqual(idsOf((await list(t.ann, p, q)).files), idsOf((await list(t.ann, p, `${q}&origin=all`)).files), q)
  }
  /* Anything else is refused. */
  assert.equal((await call(t.ann, 'GET', `/api/projects/${p}/files?origin=chat`)).status, 400)
})

test('origin=files keeps uploads, documents, links, folders and what was filed; hides attachments', async () => {
  const { p, t, ids } = await world()
  const here = idsOf((await list(t.ann, p, 'origin=files&limit=100')).files)
  for (const k of ['upload', 'doc', 'link', 'folder', 'filed', 'guide', 'movedShot'])
    assert.ok(here.includes(ids[k]!), `${k} is added to Files`)
  for (const k of ['taskShot', 'postShot', 'guideShot']) assert.ok(!here.includes(ids[k]!), `${k} is an attachment`)
  /* The top level: its folder and what is filed nowhere, not the attachments. */
  const top = idsOf((await list(t.ann, p, 'folder=top&origin=files&limit=100')).files)
  assert.deepEqual(new Set(top), new Set([ids.folder, ids.upload, ids.doc, ids.link, ids.guide]))
  /* A type over the whole project: the pictures added to Files, filed ones included. */
  const pictures = idsOf((await list(t.ann, p, 'kind=images&origin=files&limit=100')).files)
  assert.deepEqual(new Set(pictures), new Set([ids.upload, ids.filed, ids.movedShot]))
  /* Words find only what the chip lets through; asked for all, every one. */
  assert.deepEqual(idsOf((await list(t.ann, p, 'q=shot&origin=files&limit=100')).files), [ids.movedShot])
  assert.equal((await list(t.ann, p, 'q=shot&origin=all&limit=100')).files.length, 4)
  /* The whole list, unpaged, narrows the same way. */
  assert.deepEqual(new Set(idsOf((await list(t.ann, p, 'origin=files')).files)), new Set(here))
})

test('pages over a mix of attachments and files walk every row once', async () => {
  const { p, t, ids } = await world()
  /* More of both, so pages fall between them. */
  for (let i = 0; i < 5; i++) {
    const shot = await upload(t.ann, `/api/projects/${p}/uploads`, `more-${i}.png`)
    if (i % 2 === 0) {
      const r = await call(t.ann, 'POST', `/api/projects/${p}/tasks`, { title: `T${i}`, body: showing(shot, `more-${i}.png`) })
      assert.equal(r.status, 201)
    }
  }
  for (const q of ['origin=files&limit=2', 'folder=top&origin=files&limit=2', 'kind=images&origin=files&limit=1']) {
    const { seen, pages } = await walk(t.ann, p, q)
    const one = idsOf((await list(t.ann, p, q.replace(/limit=\d+/, 'limit=500'))).files)
    const walked = idsOf(seen)
    assert.equal(new Set(walked).size, walked.length, `${q}: nothing twice`)
    assert.deepEqual(walked, one, `${q}: the same rows in the same order as one page`)
    assert.ok(pages > 1, `${q}: more than one page`)
    for (const k of ['taskShot', 'postShot', 'guideShot']) assert.ok(!walked.includes(ids[k]!), `${q}: no ${k}`)
  }
})

test('a picture says the document it was put into, to whoever may read it', async () => {
  const { p, t, ids, ann } = await world()
  const row = (await list(t.ben, p, 'origin=all&limit=100')).files.find((f: Row) => f.id === ids.guideShot) as Row
  assert.equal(row.origin_type, 'file')
  assert.equal(row.origin_id, ids.guide)
  assert.equal(row.origin_doc_title, 'How to set up billing')
  /* An old label pointing at Ann's draft: the row is the project's, its document is not named. */
  const draft = await call(t.ann, 'POST', `/api/projects/${p}/files`, { name: 'Secret plan', body: text('x'), audience: 'author' })
  assert.equal(draft.status, 201)
  const old = await upload(t.ann, `/api/projects/${p}/uploads`, 'old.png')
  await asTableOwner()`update file set origin_type = 'file', origin_id = ${draft.body.id as string} where id = ${old}`
  const seen = (await list(t.ben, p, 'origin=all&limit=100')).files.find((f: Row) => f.id === old) as Row
  assert.ok(seen, 'Ben lists the picture, which no document holds')
  assert.equal(seen.origin_id, null)
  assert.equal(seen.origin_doc_title, null)
  assert.ok(!JSON.stringify(seen).includes('Secret plan'))
  void ann
})

test('where a file is shown names only what the asker may read', async () => {
  const { p, t, ids } = await world()
  /* Ann's screenshot shown in her published guide, a task, an announcement — and her draft. */
  const shot = await upload(t.ann, `/api/projects/${p}/uploads`, 'shared-shot.png')
  const guide = await call(t.ann, 'POST', `/api/projects/${p}/files`, { name: 'Onboarding guide', body: showing(shot, 'shared-shot.png') })
  assert.equal(guide.status, 201)
  const draft = await call(t.ann, 'POST', `/api/projects/${p}/files`, {
    name: 'Layoffs draft',
    body: showing(shot, 'shared-shot.png'),
    audience: 'author',
  })
  assert.equal(draft.status, 201)
  const task = await call(t.ann, 'POST', `/api/projects/${p}/tasks`, { title: 'Set up SSO', body: showing(shot, 'shared-shot.png') })
  assert.equal(task.status, 201)
  const post = await call(t.ann, 'POST', `/api/projects/${p}/posts`, { title: 'Week notes', body: showing(shot, 'shared-shot.png') })
  assert.ok(post.status === 200 || post.status === 201)

  const asAnn = await call(t.ann, 'GET', `/api/files/${shot}/shown-in`)
  assert.equal(asAnn.status, 200, JSON.stringify(asAnn.body))
  const annSees = asAnn.body.places as { type: string; id: string; title: string; key?: string | null; number?: number | null }[]
  assert.deepEqual(new Set(annSees.map((x) => x.id)), new Set([guide.body.id, draft.body.id, task.body.id, post.body.id]))
  assert.deepEqual(
    annSees.map((x) => x.type),
    ['file', 'file', 'task', 'post'],
    'documents first',
  )
  assert.equal(asAnn.body.more, false)

  const asBen = await call(t.ben, 'GET', `/api/files/${shot}/shown-in`)
  assert.equal(asBen.status, 200)
  const benSees = asBen.body.places as { type: string; id: string; title: string }[]
  assert.deepEqual(new Set(benSees.map((x) => x.id)), new Set([guide.body.id, task.body.id, post.body.id]), 'not Ann’s draft')
  assert.ok(!JSON.stringify(asBen.body).includes('Layoffs'), 'the draft’s title is not said')
  assert.ok(!JSON.stringify(asBen.body).includes(draft.body.id as string), 'nor its id')
  assert.equal(benSees.length, 3, 'nor counted')
  assert.equal(benSees.find((x) => x.type === 'file')?.title, 'Onboarding guide')

  /* Shown only in the draft: nothing to Ben, as for a file shown nowhere. */
  const kept = await upload(t.ann, `/api/projects/${p}/uploads`, 'kept.png')
  assert.equal((await call(t.ann, 'PATCH', `/api/files/${draft.body.id as string}`, { body: showing(kept, 'kept.png') })).status, 200)
  assert.deepEqual((await call(t.ben, 'GET', `/api/files/${kept}/shown-in`)).body, { places: [], more: false })
  assert.equal(((await call(t.ann, 'GET', `/api/files/${kept}/shown-in`)).body.places as unknown[]).length, 1)

  /* Shown nowhere; a document; a file the asker cannot see; not an id. */
  assert.deepEqual((await call(t.ann, 'GET', `/api/files/${ids.upload}/shown-in`)).body, { places: [], more: false })
  assert.deepEqual((await call(t.ann, 'GET', `/api/files/${ids.doc}/shown-in`)).body, { places: [], more: false })
  assert.equal((await call(t.dev, 'GET', `/api/files/${shot}/shown-in`)).status, 404, 'off the project')
  assert.equal((await call(t.ann, 'GET', `/api/files/not-an-id/shown-in`)).status, 404)

  /* A task deleted is not a place any more. */
  assert.equal((await call(t.ann, 'DELETE', `/api/tasks/${task.body.id as string}`)).status, 200)
  const after = (await call(t.ann, 'GET', `/api/files/${shot}/shown-in`)).body.places as { id: string }[]
  assert.ok(!after.some((x) => x.id === task.body.id))

  /* Asking deletes nothing. */
  const [still] = await asTableOwner()<{ deleted_at: string | null }[]>`select deleted_at from file where id = ${shot}`
  assert.equal(still?.deleted_at, null)
})
