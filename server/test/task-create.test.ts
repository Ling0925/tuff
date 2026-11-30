import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { app } from '../src/http/routes.js'
import { issueApiToken } from '../src/auth/flows.js'
import { issueAccessToken } from '../src/auth/tokens.js'
import { closeDb, makeOwner } from './helpers.js'

after(closeDb)

const call = async (method: string, path: string, token: string, body?: unknown) => {
  const r = await app.request(path, {
    method,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  return { status: r.status, body: (await r.json()) as Record<string, unknown> }
}

type List = { id: string; name: string; finishes: boolean; icon: string; intake: boolean }
type Task = { id: string; list_id: string | null }

async function projectWithLists(token: string, name: string) {
  const created = await call('POST', '/api/projects', token, { name })
  assert.equal(created.status, 201)
  const project = created.body.id as string
  const lists = ((await call('GET', `/api/projects/${project}/lists`, token)).body.lists ?? []) as List[]
  return { project, lists }
}

async function listOf(token: string, id: string): Promise<string | null> {
  const read = await call('GET', `/api/tasks/${id}`, token)
  assert.equal(read.status, 200)
  return ((read.body.task ?? {}) as Task).list_id ?? null
}

test('a task made without a list starts in Todo, and a list asked for wins', async () => {
  const me = await makeOwner()
  const { project, lists } = await projectWithLists(me.token, `Task placement ${Date.now()}`)
  const backlog = lists.find((l) => l.icon === 'backlog')
  const todo = lists.find((l) => !l.finishes && !l.intake && l.icon === 'open')
  assert.ok(backlog && todo, 'a project starts with Backlog and Todo')

  const made = await call('POST', `/api/projects/${project}/tasks`, me.token, { title: 'Start here' })
  assert.equal(made.status, 201)
  assert.equal(await listOf(me.token, made.body.id as string), todo.id)

  const named = await call('POST', `/api/projects/${project}/tasks`, me.token, { title: 'Put away', list_id: backlog.id })
  assert.equal(named.status, 201)
  assert.equal(await listOf(me.token, named.body.id as string), backlog.id)
})

test('outside work still waits in Triage while hand-made work starts in Todo', async () => {
  const me = await makeOwner()
  const { project, lists: before } = await projectWithLists(me.token, `Triage placement ${Date.now()}`)
  const todo = before.find((l) => !l.finishes && !l.intake && l.icon === 'open')
  assert.ok(todo)
  assert.equal((await call('PUT', `/api/projects/${project}/triage`, me.token, { on: true })).status, 200)
  const lists = ((await call('GET', `/api/projects/${project}/lists`, me.token)).body.lists ?? []) as List[]
  const intake = lists.find((l) => l.intake)
  assert.ok(intake)

  const byHand = await call('POST', `/api/projects/${project}/tasks`, me.token, { title: 'Mine' })
  assert.equal(await listOf(me.token, byHand.body.id as string), todo.id)

  /* An API token is how MCP reaches the server; GitHub is its own signed origin. */
  const agent = await issueApiToken(me.ctx.actorId, me.workspaceId, 'agent')
  const byAgent = await call('POST', `/api/projects/${project}/tasks`, agent, { title: 'Filed by an agent' })
  assert.equal(byAgent.status, 201)
  assert.equal(await listOf(me.token, byAgent.body.id as string), intake.id)

  const github = await issueAccessToken({ sub: me.ctx.actorId, workspace_id: me.workspaceId, via: 'github' })
  const byGithub = await call('POST', `/api/projects/${project}/tasks`, github, { title: 'Opened on GitHub' })
  assert.equal(byGithub.status, 201)
  assert.equal(await listOf(me.token, byGithub.body.id as string), intake.id)
})
