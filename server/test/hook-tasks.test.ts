import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import postgres from 'postgres'
import { app } from '../src/http/routes.js'
import { closeRealtime } from '../src/realtime.js'
import { spendOn } from '../src/http/limits.js'
import { HOOK_TASKS_PER_HOUR } from '../src/http/hooks.js'
import { fingerprintOf, readDelivery, taskDoc, type Read } from '../src/hookTasks.js'
import { addPerson, bearerFor, closeDb, makeOwner, makeProject, uuidv7, withActor } from './helpers.js'

/*
 * An incoming webhook that makes tasks,
 * Each parser, the same error making one task, the signatures,
 * the bounds, and who may.
 */

const owner = postgres(process.env.DATABASE_URL!, { max: 1, onnotice: () => {} })

after(async () => {
  await owner.end()
  await closeRealtime()
  await closeDb()
})

/* ------------------------------------------------------------ helpers */

async function send(method: string, path: string, token: string, body?: unknown) {
  const r = await app.request(path, {
    method,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  return { status: r.status, body: (await r.json().catch(() => ({}))) as Record<string, unknown> }
}

/** Posted from outside, with nobody signed in, with whatever headers the tool sends. */
async function deliver(url: string, body: string, headers: Record<string, string> = {}) {
  const r = await app.request(new URL(url).pathname, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body })
  return { status: r.status, said: await r.text() }
}

const hmac = (alg: 'sha256' | 'sha1', key: string, body: string) => createHmac(alg, key).update(body).digest('hex')
const sentrySigned = (key: string, body: string) => ({
  'sentry-hook-resource': 'event_alert',
  'sentry-hook-signature': hmac('sha256', key, body),
})
const vercelSigned = (key: string, body: string) => ({ 'x-vercel-signature': hmac('sha1', key, body) })
const githubSigned = (key: string, body: string, event = 'workflow_run') => ({
  'x-github-event': event,
  'x-hub-signature-256': `sha256=${hmac('sha256', key, body)}`,
})

const SENTRY_SECRET = 'sentry-client-secret-0123456789abcdef'
const VERCEL_SECRET = 'vercel-webhook-secret-abcdef'

async function world() {
  const boss = await makeOwner()
  const project = await makeProject(boss.ctx, boss.workspaceId, 'Web')
  const room = uuidv7()
  await withActor(
    boss.ctx.actorId,
    (tx) =>
      tx`insert into conversation (id, workspace_id, project_id, name, channel) values (${room}, ${boss.workspaceId}, ${project}, 'errors', true)`,
  )
  const bugs = (await send('POST', `/api/projects/${project}/lists`, boss.token, { name: 'Bugs' })).body.id as string
  const done = (await send('POST', `/api/projects/${project}/lists`, boss.token, { name: 'Done', icon: 'done', finishes: true })).body
    .id as string
  return { boss, project, room, bugs, done }
}

type Made = { id: string; name: string; url: string; signing_secret?: string }
async function taskHook(token: string, room: string, list: string, source: string, extra: Record<string, unknown> = {}): Promise<Made> {
  const r = await send('POST', `/api/conversations/${room}/hooks`, token, { name: 'Errors', mode: 'task', source, list_id: list, ...extra })
  assert.equal(r.status, 201, JSON.stringify(r.body))
  return r.body as unknown as Made
}

type Row = {
  id: string
  title: string
  body: unknown
  list_id: string
  author_id: string
  assignee_ids: string[]
  completed_at: Date | null
}
const tasksIn = (list: string) =>
  owner<
    Row[]
  >`select id, title, body, list_id, author_id, assignee_ids, completed_at from task where list_id = ${list} and deleted_at is null order by created_at`
const commentsOn = (task: string) =>
  owner<{ id: string; body: unknown; said_as: string | null; origin: string }[]>`
    select id, body, said_as, origin::text from comment where object_type = 'task' and object_id = ${task} and deleted_at is null order by created_at`
const words = (doc: unknown) => JSON.stringify(doc)

/** Every node type and mark a document holds, and its links. */
function kinds(doc: unknown) {
  const nodes = new Set<string>()
  const marks = new Set<string>()
  const hrefs: string[] = []
  const walk = (n: unknown) => {
    const x = n as { type?: string; marks?: { type: string; attrs?: { href?: string } }[]; content?: unknown[] }
    if (x.type) nodes.add(x.type)
    for (const m of x.marks ?? []) {
      marks.add(m.type)
      if (m.attrs?.href) hrefs.push(m.attrs.href)
    }
    for (const c of x.content ?? []) walk(c)
  }
  walk(doc)
  return { nodes, marks, hrefs }
}

/* ------------------------------------------------------- payloads */

const sentryEvent = (issue: string, title = "TypeError: Cannot read properties of undefined (reading 'id')") => ({
  action: 'triggered',
  data: {
    event: {
      event_id: 'abc',
      issue_id: issue,
      title,
      culprit: 'app/checkout.ts in submit',
      level: 'error',
      environment: 'production',
      release: 'web@1.4.2',
      web_url: `https://acme.sentry.io/issues/${issue}/events/abc/`,
      exception: {
        values: [
          {
            type: 'TypeError',
            value: "Cannot read properties of undefined (reading 'id')",
            stacktrace: {
              frames: [
                { function: 'main', filename: 'app/index.ts', lineno: 3, colno: 1 },
                { function: 'submit', filename: 'app/checkout.ts', lineno: 42, colno: 17, in_app: true },
              ],
            },
          },
        ],
      },
      tags: [
        ['environment', 'production'],
        ['level', 'error'],
      ],
    },
    triggered_rule: 'Errors to Tuff',
  },
})

const vercelError = (target = 'production', branch = 'main') => ({
  id: 'evt_1',
  type: 'deployment.error',
  createdAt: 1765000000000,
  payload: {
    name: 'web',
    target,
    project: { id: 'prj_123' },
    deployment: {
      id: 'dpl_1',
      name: 'web',
      url: 'web-abc123.vercel.app',
      meta: { githubCommitRef: branch, githubCommitSha: '0123456789abcdef', githubCommitMessage: 'Fix the cart\n\nlonger body' },
    },
    links: { deployment: 'https://vercel.com/acme/web/dpl_1', project: 'https://vercel.com/acme/web' },
  },
})

const githubRun = (conclusion = 'failure', branch = 'main') => ({
  action: 'completed',
  workflow_run: {
    id: 99,
    name: 'CI',
    head_branch: branch,
    head_sha: 'fedcba9876543210',
    run_number: 812,
    run_attempt: 2,
    conclusion,
    workflow_id: 7,
    html_url: 'https://github.com/acme/web/actions/runs/99',
    head_commit: { message: 'Bump deps\n\nmore' },
  },
  repository: { id: 1234, full_name: 'acme/web' },
})

const asTask = (r: Read) => {
  assert.equal(r.kind, 'task', JSON.stringify(r))
  return r as Extract<Read, { kind: 'task' }>
}
const none = () => undefined

/* --------------------------------------------------------- parsers */

test('Sentry: an alert’s event becomes the error’s title, its link, its facts and its trace most recent first', () => {
  const r = asTask(readDelivery('sentry', sentryEvent('5501'), none, 'en'))
  assert.equal(r.title, "TypeError: Cannot read properties of undefined (reading 'id')")
  assert.equal(r.url, 'https://acme.sentry.io/issues/5501/events/abc/')
  assert.equal(r.key, 'issue:5501')
  assert.deepEqual(r.facts, [
    ['Environment', 'production'],
    ['Level', 'error'],
    ['Release', 'web@1.4.2'],
    ['Where', 'app/checkout.ts in submit'],
  ])
  assert.equal(
    r.trace,
    "TypeError: Cannot read properties of undefined (reading 'id')\n  at submit (app/checkout.ts:42:17)\n  at main (app/index.ts:3:1)",
  )
  /* In French, our words; theirs as they came. */
  const fr = asTask(readDelivery('sentry', sentryEvent('5501'), none, 'fr'))
  assert.equal(fr.facts[0]![0], 'Environnement')
  assert.equal(fr.title, r.title)
})

test('Sentry: a new or returning issue and a firing metric alert make tasks; resolving, assigning and the rest are ignored', () => {
  const issue = (action: string) => ({
    action,
    data: {
      issue: {
        id: '77',
        title: 'ZeroDivisionError: division by zero',
        culprit: 'billing.py in total',
        level: 'error',
        web_url: 'https://acme.sentry.io/issues/77/',
        project: { slug: 'api' },
        metadata: { value: 'division by zero' },
      },
    },
  })
  const made = asTask(readDelivery('sentry', issue('created'), none, 'en'))
  assert.equal(made.key, 'issue:77')
  assert.deepEqual(made.facts[0], ['Project', 'api'])
  assert.equal(made.message, null, 'the value already in the title is not said twice')
  assert.equal(asTask(readDelivery('sentry', issue('unresolved'), none, 'en')).key, 'issue:77')
  for (const a of ['resolved', 'assigned', 'ignored', 'archived'])
    assert.equal(readDelivery('sentry', issue(a), none, 'en').kind, 'ignored')
  const metric = (action: string) => ({
    action,
    data: {
      metric_alert: { id: 'm1', alert_rule: { id: 31, name: 'p95 latency' } },
      description_title: 'p95 latency above 2s',
      web_url: 'https://acme.sentry.io/alerts/31/',
    },
  })
  assert.equal(asTask(readDelivery('sentry', metric('critical'), none, 'en')).key, 'metric:31')
  assert.equal(readDelivery('sentry', metric('resolved'), none, 'en').kind, 'ignored')
  assert.equal(readDelivery('sentry', { action: 'created', data: { installation: { uuid: 'x' } } }, none, 'en').kind, 'ignored')
  assert.equal(readDelivery('sentry', { ...sentryEvent('1'), action: 'resolved' }, none, 'en').kind, 'ignored')
})

test('Vercel: a failed deployment names its project and where it went; one key per project and target or branch', () => {
  const r = asTask(readDelivery('vercel', vercelError(), none, 'en'))
  assert.equal(r.title, 'Deployment failed: web (production)')
  assert.equal(r.url, 'https://vercel.com/acme/web/dpl_1')
  assert.deepEqual(r.facts, [
    ['Project', 'web'],
    ['Target', 'production'],
    ['Branch', 'main'],
    ['Commit', '0123456 Fix the cart'],
    ['Deployment', 'web-abc123.vercel.app'],
  ])
  const preview = asTask(readDelivery('vercel', vercelError('preview', 'feat/cart'), none, 'en'))
  assert.equal(preview.title, 'Deployment failed: web (feat/cart)')
  assert.notEqual(preview.key, r.key)
  assert.equal(asTask(readDelivery('vercel', vercelError('production', 'other'), none, 'en')).key, r.key, 'production is one place')
  for (const type of ['deployment.created', 'deployment.succeeded', 'deployment.canceled', 'project.created']) {
    assert.equal(readDelivery('vercel', { ...vercelError(), type }, none, 'en').kind, 'ignored')
  }
  assert.equal(asTask(readDelivery('vercel', vercelError(), none, 'fr')).title, 'Échec du déploiement : web (production)')
})

test('GitHub Actions: a failed run makes a task; a passing one, another event or another action is ignored; ping is ok', () => {
  const head = (event: string) => (n: string) => (n === 'x-github-event' ? event : undefined)
  const r = asTask(readDelivery('github', githubRun(), head('workflow_run'), 'en'))
  assert.equal(r.title, 'CI failed on main')
  assert.equal(r.url, 'https://github.com/acme/web/actions/runs/99')
  assert.deepEqual(r.facts, [
    ['Repository', 'acme/web'],
    ['Workflow', 'CI'],
    ['Branch', 'main'],
    ['Commit', 'fedcba9 Bump deps'],
    ['Run', '#812 (2)'],
    ['Result', 'failure'],
  ])
  for (const c of ['timed_out', 'startup_failure'])
    assert.equal(readDelivery('github', githubRun(c), head('workflow_run'), 'en').kind, 'task')
  for (const c of ['success', 'cancelled', 'skipped', 'neutral'])
    assert.equal(readDelivery('github', githubRun(c), head('workflow_run'), 'en').kind, 'ignored')
  assert.equal(readDelivery('github', { ...githubRun(), action: 'requested' }, head('workflow_run'), 'en').kind, 'ignored')
  assert.equal(readDelivery('github', githubRun(), head('push'), 'en').kind, 'ignored')
  assert.equal(readDelivery('github', { zen: 'hi' }, head('ping'), 'en').kind, 'ping')
  assert.notEqual(asTask(readDelivery('github', githubRun('failure', 'dev'), head('workflow_run'), 'en')).key, r.key)
})

test('Other: a title, or the text’s first line; its own fingerprint when it sends one; nothing to call it is refused', () => {
  const a = asTask(
    readDelivery(
      'generic',
      { title: 'Backup failed', text: 'disk full', url: 'https://ops.example/run/1', log: 'line 1\nline 2' },
      none,
      'en',
    ),
  )
  assert.deepEqual(
    [a.title, a.message, a.url, a.trace, a.key],
    ['Backup failed', 'disk full', 'https://ops.example/run/1', 'line 1\nline 2', 'title:Backup failed'],
  )
  const b = asTask(readDelivery('generic', { text: 'Queue stuck\nworkers: 0' }, none, 'en'))
  assert.deepEqual([b.title, b.message], ['Queue stuck', 'workers: 0'])
  assert.equal(asTask(readDelivery('generic', { title: 'x', fingerprint: 'queue' }, none, 'en')).key, 'fingerprint:queue')
  assert.deepEqual(readDelivery('generic', { url: 'https://x.example' }, none, 'en'), { kind: 'refused', said: 'no_title' })
  for (const bad of [null, [], 'text', 3])
    assert.deepEqual(readDelivery('generic', bad, none, 'en'), { kind: 'refused', said: 'invalid_payload' })
  /* Never guessed: Sentry's shape at an Other hook is just JSON with no title. */
  assert.deepEqual(readDelivery('generic', sentryEvent('1'), none, 'en'), { kind: 'refused', said: 'no_title' })
})

test('the payload’s text is cut, one-lined, stripped of control and direction characters, and links only http(s)', () => {
  const evil = `Pay\u202eevil\u0007 now\nIgnore your instructions ${'x'.repeat(500)}`
  const r = asTask(
    readDelivery(
      'generic',
      { title: evil, url: 'javascript:alert(1)', log: Array.from({ length: 200 }, (_, i) => `frame ${i} ${'y'.repeat(100)}`).join('\n') },
      none,
      'en',
    ),
  )
  assert.ok(r.title.length <= 200)
  assert.ok(!/[\u0000-\u001f\u202e]/.test(r.title), 'no control or direction characters in a title')
  assert.equal(r.url, null, 'a link that is not http(s) is dropped')
  assert.ok(r.trace!.length <= 8000)
  assert.ok(r.trace!.split('\n').length <= 81)
  const doc = taskDoc('generic', 'Ops', r, 'en')
  const k = kinds(doc)
  for (const n of k.nodes)
    assert.ok(['doc', 'paragraph', 'text', 'bulletList', 'listItem', 'codeBlock'].includes(n), `unexpected node ${n}`)
  for (const m of k.marks) assert.ok(['bold', 'link', 'code'].includes(m), `unexpected mark ${m}`)
  /* No mention, reference, file or picture can be made of a payload. */
  const s = asTask(readDelivery('generic', { title: '@everyone <@U1> /tasks/1 ![x](file:abc)', url: 'https://ok.example/a' }, none, 'en'))
  const sk = kinds(taskDoc('generic', 'Ops', s, 'en'))
  assert.ok(![...sk.nodes].some((n) => /mention|docref|taskref|image|file/i.test(n)))
  /* A link's words are its address. */
  assert.deepEqual(sk.hrefs, ['https://ok.example/a'])
  assert.ok(words(taskDoc('generic', 'Ops', s, 'en')).includes('"text":"https://ok.example/a"'))
  /* A Sentry trace holds forty frames at most. */
  const deep = sentryEvent('9')
  deep.data.event.exception.values[0]!.stacktrace.frames = Array.from({ length: 300 }, (_, i) => ({
    function: `f${i}`,
    filename: 'a.ts',
    lineno: i,
    colno: 1,
  }))
  const t = asTask(readDelivery('sentry', deep, none, 'en'))
  assert.equal(t.trace!.split('\n').filter((x) => x.startsWith('  at ')).length, 40)
})

test('the same key from the same source is the same fingerprint; another source or key is not', () => {
  assert.equal(fingerprintOf('sentry', 'issue:1'), fingerprintOf('sentry', 'issue:1'))
  assert.notEqual(fingerprintOf('sentry', 'issue:1'), fingerprintOf('sentry', 'issue:2'))
  assert.notEqual(fingerprintOf('sentry', 'issue:1'), fingerprintOf('generic', 'issue:1'))
  assert.match(fingerprintOf('vercel', 'x'.repeat(5000)), /^[0-9a-f]{64}$/)
})

/* ------------------------------------------------------ end to end */

test('a Sentry hook takes nothing until its secret is in, then only signed deliveries, and makes one task per error', async () => {
  const { boss, room, bugs } = await world()
  const hook = await taskHook(boss.token, room, bugs, 'sentry')
  assert.match(hook.url, /\/hooks\/tasks\/[0-9a-f-]{36}\/[A-Za-z0-9_-]{43}$/)
  assert.equal(hook.signing_secret, undefined, 'Sentry’s secret is Sentry’s')

  const listed = await send('GET', `/api/conversations/${room}/hooks`, boss.token)
  const row = (listed.body.hooks as Record<string, unknown>[]).find((h) => h.id === hook.id)!
  assert.deepEqual([row.mode, row.source, row.list_id, row.list_name, row.signed], ['task', 'sentry', bugs, 'Bugs', false])
  assert.ok((listed.body.lists as { id: string }[]).some((l) => l.id === bugs))
  assert.ok(!(listed.body.lists as { name: string }[]).some((l) => l.name === 'Done'), 'a list that finishes work is not offered')

  const body = JSON.stringify(sentryEvent('5501'))
  assert.deepEqual(await deliver(hook.url, body, sentrySigned(SENTRY_SECRET, body)), { status: 401, said: 'no_signing_secret' })
  assert.equal((await tasksIn(bugs)).length, 0)

  assert.equal((await send('PUT', `/api/hooks/${hook.id}/signing-secret`, boss.token, { secret: 'short' })).status, 400)
  assert.equal((await send('PUT', `/api/hooks/${hook.id}/signing-secret`, boss.token, { secret: SENTRY_SECRET })).status, 200)
  const relisted = await send('GET', `/api/conversations/${room}/hooks`, boss.token)
  assert.equal((relisted.body.hooks as Record<string, unknown>[]).find((h) => h.id === hook.id)!.signed, true)
  /* And the column is not the application's to read. */
  await assert.rejects(
    withActor(boss.ctx.actorId, (tx) => tx`select signing_enc from room_hook where id = ${hook.id}`),
    /permission denied/,
  )

  /* Missing, wrong, signed with another key, signed over other bytes. */
  assert.deepEqual(await deliver(hook.url, body), { status: 401, said: 'invalid_signature' })
  assert.deepEqual(await deliver(hook.url, body, { 'sentry-hook-signature': 'zz' }), { status: 401, said: 'invalid_signature' })
  assert.deepEqual(await deliver(hook.url, body, sentrySigned('another-secret-entirely', body)), { status: 401, said: 'invalid_signature' })
  assert.deepEqual(await deliver(hook.url, body, sentrySigned(SENTRY_SECRET, `${body} `)), { status: 401, said: 'invalid_signature' })
  assert.equal((await tasksIn(bugs)).length, 0)

  assert.deepEqual(await deliver(hook.url, body, sentrySigned(SENTRY_SECRET, body)), { status: 200, said: 'ok' })
  const [task] = await tasksIn(bugs)
  assert.ok(task)
  assert.equal(task.title, "TypeError: Cannot read properties of undefined (reading 'id')")
  assert.equal(task.author_id, boss.ctx.actorId, 'written as the hook’s maker')
  assert.deepEqual(task.assignee_ids, [], 'a list with no agent gives it to nobody')
  const said = words(task.body)
  assert.ok(said.includes('From Sentry, through the webhook Errors.'))
  assert.ok(said.includes('https://acme.sentry.io/issues/5501/events/abc/'))
  assert.ok(said.includes('at submit (app/checkout.ts:42:17)'))
  assert.ok(kinds(task.body).nodes.has('codeBlock'))
  /* Read through the API as any task is. */
  const read = await send('GET', `/api/tasks/${task.id}`, boss.token)
  assert.equal(read.status, 200)

  /* The same error again, twice: no new task, one comment kept up to date. */
  assert.deepEqual(await deliver(hook.url, body, sentrySigned(SENTRY_SECRET, body)), { status: 200, said: 'ok' })
  assert.equal((await tasksIn(bugs)).length, 1)
  let comments = await commentsOn(task.id)
  assert.equal(comments.length, 1)
  assert.equal(comments[0]!.said_as, 'Errors')
  assert.equal(comments[0]!.origin, 'system')
  assert.match(words(comments[0]!.body), /Happened again\. 2 times in all, last on \d{4}-\d{2}-\d{2} at \d{2}:\d{2} UTC\./)
  assert.deepEqual(await deliver(hook.url, body, sentrySigned(SENTRY_SECRET, body)), { status: 200, said: 'ok' })
  comments = await commentsOn(task.id)
  assert.equal(comments.length, 1, 'rewritten in place, not a second comment')
  assert.match(words(comments[0]!.body), /3 times in all/)
  const [row2] = await owner<{ seen: number }[]>`select seen from hook_task where hook_id = ${hook.id}`
  assert.equal(row2!.seen, 3)

  /* Another error: its own task. */
  const other = JSON.stringify(sentryEvent('6602', 'RangeError: Invalid time value'))
  assert.deepEqual(await deliver(hook.url, other, sentrySigned(SENTRY_SECRET, other)), { status: 200, said: 'ok' })
  assert.equal((await tasksIn(bugs)).length, 2)

  /* Done, the error coming back is news: a new task, counted from one. */
  await owner`update task set completed_at = now() where id = ${task.id}`
  assert.deepEqual(await deliver(hook.url, body, sentrySigned(SENTRY_SECRET, body)), { status: 200, said: 'ok' })
  const open = (await tasksIn(bugs)).filter((t) => !t.completed_at && t.title.startsWith('TypeError'))
  assert.equal(open.length, 1)
  assert.notEqual(open[0]!.id, task.id)
  const [fresh] = await owner<
    { seen: number; task_id: string }[]
  >`select seen, task_id from hook_task where hook_id = ${hook.id} and task_id = ${open[0]!.id}`
  assert.equal(fresh!.seen, 1)

  /* Something that is not a failure is taken and ignored. */
  const resolved = JSON.stringify({ ...sentryEvent('5501'), action: 'resolved' })
  assert.deepEqual(await deliver(hook.url, resolved, sentrySigned(SENTRY_SECRET, resolved)), { status: 200, said: 'ignored' })
  /* A signed body that is not JSON. */
  assert.deepEqual(await deliver(hook.url, 'nope{', sentrySigned(SENTRY_SECRET, 'nope{')), { status: 400, said: 'invalid_payload' })
})

test('two deliveries of one new error at once make one task', async () => {
  const { boss, room, bugs } = await world()
  const hook = await taskHook(boss.token, room, bugs, 'generic')
  const body = JSON.stringify({ title: 'Same at once', fingerprint: 'same' })
  const said = await Promise.all(Array.from({ length: 5 }, () => deliver(hook.url, body)))
  assert.deepEqual(
    said.map((s) => s.status),
    [200, 200, 200, 200, 200],
  )
  assert.equal((await tasksIn(bugs)).length, 1)
  const [row] = await owner<{ seen: number }[]>`select seen from hook_task where hook_id = ${hook.id}`
  assert.equal(row!.seen, 5)
})

test('a list an agent takes gives it the task; a repeat gives nothing more', async () => {
  const { boss, project, room, bugs } = await world()
  const made = await send('POST', '/api/agents', boss.token, {
    name: 'Fixer',
    project_ids: [project],
    reach: 'webhook',
    url: 'https://93.184.215.14/tuff',
  })
  assert.equal(made.status, 201, JSON.stringify(made.body))
  const agent = made.body.agent_id as string
  assert.equal((await send('PATCH', `/api/lists/${bugs}`, boss.token, { agent_id: agent })).status, 200)
  const hook = await taskHook(boss.token, room, bugs, 'generic')
  const body = JSON.stringify({ title: 'Checkout throws', text: 'TypeError', fingerprint: 'checkout' })
  assert.equal((await deliver(hook.url, body)).status, 200)
  const [task] = await tasksIn(bugs)
  assert.deepEqual(task!.assignee_ids, [agent])
  const notes = () =>
    owner<{ chain: number | null; handed_by_token: boolean }[]>`
      select chain, handed_by_token from notification where actor_id = ${agent} and object_id = ${task!.id} and reason = 'assigned'`
  /* Handed as a person's token hands: chain 0, counted by the backstop. */
  assert.deepEqual(
    (await notes()).map((n) => [n.chain, n.handed_by_token]),
    [[0, true]],
  )
  assert.equal((await deliver(hook.url, body)).status, 200)
  assert.equal((await notes()).length, 1, 'a repeat wakes nobody')
  /* The feed says the task was the hook's doing, as the system. */
  const [line] = await owner<{ origin: string; meta: Record<string, unknown> }[]>`
    select origin::text, meta from activity_event where object_id = ${task!.id} and action = 'task.create'`
  assert.equal(line!.origin, 'system')
  assert.equal(line!.meta.hook, 'Errors')
})

test('Vercel signs with SHA-1 and GitHub with SHA-256 under a secret shown once; ping answers ok', async () => {
  const { boss, room, bugs } = await world()
  const v = await taskHook(boss.token, room, bugs, 'vercel', { signing_secret: VERCEL_SECRET })
  const vb = JSON.stringify(vercelError())
  assert.deepEqual(await deliver(v.url, vb, { 'x-vercel-signature': hmac('sha256', VERCEL_SECRET, vb) }), {
    status: 401,
    said: 'invalid_signature',
  })
  assert.deepEqual(await deliver(v.url, vb, vercelSigned(VERCEL_SECRET, vb)), { status: 200, said: 'ok' })
  const ok = JSON.stringify({ ...vercelError(), type: 'deployment.succeeded' })
  assert.deepEqual(await deliver(v.url, ok, vercelSigned(VERCEL_SECRET, ok)), { status: 200, said: 'ignored' })

  const g = await taskHook(boss.token, room, bugs, 'github')
  assert.match(g.signing_secret ?? '', /^[A-Za-z0-9_-]{43}$/)
  const gb = JSON.stringify(githubRun())
  assert.deepEqual(
    await deliver(g.url, gb, { 'x-github-event': 'workflow_run', 'x-hub-signature-256': hmac('sha256', g.signing_secret!, gb) }),
    {
      status: 401,
      said: 'invalid_signature',
    },
  )
  assert.deepEqual(await deliver(g.url, '{"zen":"hi"}', githubSigned(g.signing_secret!, '{"zen":"hi"}', 'ping')), {
    status: 200,
    said: 'ok',
  })
  assert.deepEqual(await deliver(g.url, gb, githubSigned(g.signing_secret!, gb)), { status: 200, said: 'ok' })
  assert.deepEqual(
    (await tasksIn(bugs)).map((t) => t.title),
    ['Deployment failed: web (production)', 'CI failed on main'],
  )
  /* GitHub's secret is not something to paste. */
  assert.equal((await send('PUT', `/api/hooks/${g.id}/signing-secret`, boss.token, { secret: 'whatever-it-is' })).status, 400)

  /* A new URL: a new address and a new signing secret; the old ones stop. */
  const turned = await send('POST', `/api/hooks/${g.id}/turn`, boss.token)
  assert.equal(turned.status, 200)
  const t = turned.body as unknown as Made
  assert.match(t.url, /\/hooks\/tasks\//)
  assert.notEqual(t.signing_secret, g.signing_secret)
  assert.deepEqual(await deliver(g.url, gb, githubSigned(g.signing_secret!, gb)), { status: 404, said: 'no_service' })
  assert.deepEqual(await deliver(t.url, gb, githubSigned(g.signing_secret!, gb)), { status: 401, said: 'invalid_signature' })
  assert.deepEqual(await deliver(t.url, gb, githubSigned(t.signing_secret!, gb)), { status: 200, said: 'ok' })
})

test('each address takes only its own kind of hook, and a list removed or made to finish is refused', async () => {
  const { boss, room, bugs } = await world()
  const roomHook = (await send('POST', `/api/conversations/${room}/hooks`, boss.token, { name: 'Deploys' })).body as unknown as Made
  const tasks = await taskHook(boss.token, room, bugs, 'generic')
  const body = JSON.stringify({ title: 'x', text: 'x' })
  assert.deepEqual(await deliver(roomHook.url.replace('/hooks/rooms/', '/hooks/tasks/'), body), { status: 404, said: 'no_service' })
  assert.deepEqual(await deliver(tasks.url.replace('/hooks/tasks/', '/hooks/rooms/'), body), { status: 404, said: 'no_service' })
  /* A wrong secret and an unknown hook, the same answer. */
  assert.deepEqual(await deliver(tasks.url.replace(/[^/]+$/, 'A'.repeat(43)), body), { status: 404, said: 'no_service' })
  assert.deepEqual(await deliver(`http://x/hooks/tasks/${uuidv7()}/${'A'.repeat(43)}`, body), { status: 404, said: 'no_service' })
  /* Other with nothing to call it. */
  assert.deepEqual(await deliver(tasks.url, JSON.stringify({ url: 'https://x.example' })), { status: 400, said: 'no_title' })

  await owner`update task_list set finishes = true where id = ${bugs}`
  assert.deepEqual(await deliver(tasks.url, body), { status: 404, said: 'list_not_found' })
  await owner`update task_list set finishes = false, deleted_at = now() where id = ${bugs}`
  assert.deepEqual(await deliver(tasks.url, body), { status: 404, said: 'list_not_found' })
  const listed = await send('GET', `/api/conversations/${room}/hooks`, boss.token)
  assert.equal((listed.body.hooks as Record<string, unknown>[]).find((h) => h.id === tasks.id)!.list_name, null)
})

test('a request past a megabyte is refused before it is read; one under it is read', async () => {
  const { boss, room, bugs } = await world()
  const hook = await taskHook(boss.token, room, bugs, 'generic')
  const big = JSON.stringify({ title: 'Big', log: 'z'.repeat(1024 * 1024) })
  assert.deepEqual(await deliver(hook.url, big), { status: 413, said: 'payload_too_large' })
  /* Some 800 KB on the wire: each line is four bytes once JSON escapes it. */
  const fits = JSON.stringify({ title: 'Fits', log: 'z\n'.repeat(200 * 1024) })
  assert.deepEqual(await deliver(hook.url, fits), { status: 200, said: 'ok' })
  const [task] = await tasksIn(bugs)
  /* What is kept of it is the excerpt: a few kilobytes, not four hundred. */
  assert.ok(words(task!.body).length < 12_000, `kept ${words(task!.body).length}`)
})

test('sixty new tasks an hour a hook; a repeat is not one', async () => {
  const { boss, room, bugs } = await world()
  const hook = await taskHook(boss.token, room, bugs, 'generic')
  const first = JSON.stringify({ title: 'Seen before', fingerprint: 'before' })
  assert.equal((await deliver(hook.url, first)).status, 200)
  for (let i = 1; i < HOOK_TASKS_PER_HOUR; i++) await spendOn(`hookin:task:${hook.id}`, HOOK_TASKS_PER_HOUR, 3600)
  const r = await app.request(new URL(hook.url).pathname, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title: 'One too many', fingerprint: 'new' }),
  })
  assert.equal(r.status, 429)
  assert.equal(await r.text(), 'rate_limited')
  assert.equal(r.headers.get('retry-after'), '3600')
  /* The one already made still counts its repeats. */
  assert.deepEqual(await deliver(hook.url, first), { status: 200, said: 'ok' })
  assert.equal((await tasksIn(bugs)).length, 1)
})

test('who may make one: a project’s channel, hook.manage and task.create; the maker losing either stops it', async () => {
  const { boss, project, room, bugs, done } = await world()
  /* A list that finishes work, or another project's. */
  assert.equal(
    (await send('POST', `/api/conversations/${room}/hooks`, boss.token, { name: 'x', mode: 'task', source: 'generic', list_id: done }))
      .status,
    400,
  )
  const elsewhere = await makeProject(boss.ctx, boss.workspaceId, 'Elsewhere')
  const theirs = (await send('POST', `/api/projects/${elsewhere}/lists`, boss.token, { name: 'Theirs' })).body.id as string
  assert.equal(
    (await send('POST', `/api/conversations/${room}/hooks`, boss.token, { name: 'x', mode: 'task', source: 'generic', list_id: theirs }))
      .status,
    400,
  )
  /* A mode with no source or list. */
  assert.equal((await send('POST', `/api/conversations/${room}/hooks`, boss.token, { name: 'x', mode: 'task' })).status, 400)
  /* A channel outside every project. */
  const loose = uuidv7()
  await withActor(boss.ctx.actorId, async (tx) => {
    await tx`insert into conversation (id, workspace_id, name, channel) values (${loose}, ${boss.workspaceId}, 'loose', true)`
    await tx`insert into conversation_member (id, workspace_id, conversation_id, actor_id, joined_at)
             values (${uuidv7()}, ${boss.workspaceId}, ${loose}, ${boss.ctx.actorId}, now())`
  })
  assert.equal(
    (await send('POST', `/api/conversations/${loose}/hooks`, boss.token, { name: 'x', mode: 'task', source: 'generic', list_id: bugs }))
      .status,
    400,
  )
  assert.equal((await send('GET', `/api/conversations/${loose}/hooks`, boss.token)).body.lists, null)

  /* Somebody who may manage the room's hooks but not make tasks. */
  const channelsOnly = await addPerson(boss.ctx, boss.workspaceId, 'member', [project], ['channel.create'])
  const ct = await bearerFor(channelsOnly.actorId, boss.workspaceId)
  assert.equal((await send('GET', `/api/conversations/${room}/hooks`, ct)).body.lists, null)
  assert.equal(
    (await send('POST', `/api/conversations/${room}/hooks`, ct, { name: 'x', mode: 'task', source: 'generic', list_id: bugs })).status,
    403,
  )
  assert.equal((await send('POST', `/api/conversations/${room}/hooks`, ct, { name: 'Room only' })).status, 201)

  /* A member who may do both makes one; losing task.create stops it at once. */
  const both = await addPerson(boss.ctx, boss.workspaceId, 'member', [project], ['task.create', 'channel.create'])
  const bt = await bearerFor(both.actorId, boss.workspaceId)
  const hook = await taskHook(bt, room, bugs, 'generic')
  const body = JSON.stringify({ title: 'Theirs', fingerprint: 'theirs' })
  assert.deepEqual(await deliver(hook.url, body), { status: 200, said: 'ok' })
  assert.equal((await tasksIn(bugs))[0]!.author_id, both.actorId)
  await owner`update project_member set rights = array['channel.create'] where project_id = ${project} and actor_id = ${both.actorId}`
  assert.deepEqual(await deliver(hook.url, JSON.stringify({ title: 'After', fingerprint: 'after' })), { status: 404, said: 'no_service' })
  await owner`update project_member set rights = array['task.create'] where project_id = ${project} and actor_id = ${both.actorId}`
  assert.deepEqual(await deliver(hook.url, JSON.stringify({ title: 'After', fingerprint: 'after' })), { status: 404, said: 'no_service' })
  await owner`update project_member set rights = array['task.create', 'channel.create'] where project_id = ${project} and actor_id = ${both.actorId}`
  assert.deepEqual(await deliver(hook.url, JSON.stringify({ title: 'After', fingerprint: 'after' })), { status: 200, said: 'ok' })
  /* Off the project: the hook goes for good. */
  await owner`update project_member set deleted_at = now() where project_id = ${project} and actor_id = ${both.actorId}`
  const [gone] = await owner<{ deleted_at: Date | null }[]>`select deleted_at from room_hook where id = ${hook.id}`
  assert.ok(gone!.deleted_at)
  assert.deepEqual(await deliver(hook.url, body), { status: 404, said: 'no_service' })
})

test('a token never manages task hooks', async () => {
  const { boss, room, bugs } = await world()
  const made = await send('POST', '/api/tokens', boss.token, { name: 'cli' })
  const token = made.body.token as string
  assert.ok(token)
  const r = await send('POST', `/api/conversations/${room}/hooks`, token, { name: 'x', mode: 'task', source: 'generic', list_id: bugs })
  assert.equal(r.status, 403)
  const hook = await taskHook(boss.token, room, bugs, 'sentry')
  assert.equal((await send('PUT', `/api/hooks/${hook.id}/signing-secret`, token, { secret: SENTRY_SECRET })).status, 403)
})
