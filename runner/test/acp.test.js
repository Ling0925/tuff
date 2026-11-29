import assert from 'node:assert/strict'
import { mkdirSync, realpathSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { acpArgv, acpIsolation, answer, decide, inside, isAcp, mcpTarget, spendOf, toolTitle } from '../src/acp.js'
import { findCli, isCursor } from '../src/cli.js'
import { aRun, fakeAcp, fakeTuff, records, runnerFor, SESSION, stub, TOKEN, tmp, until } from './helpers.js'

/* ------------------------------------------------------------ the parts */

test('Grok Build’s command line: its own process, the model and the effort as single arguments, max as xhigh', () => {
  assert.deepEqual(acpArgv('grok', {}), ['agent', '--no-leader', 'stdio'])
  assert.deepEqual(acpArgv('grok', { model: 'grok-4.6', effort: 'max' }), [
    'agent',
    '--no-leader',
    '--model=grok-4.6',
    '--reasoning-effort=xhigh',
    'stdio',
  ])
  assert.deepEqual(acpArgv('grok', { model: '--always-approve', effort: 'yolo' }), ['agent', '--no-leader', 'stdio'])
  assert.deepEqual(acpArgv('cursor', { model: 'gpt-5', effort: 'high' }), ['acp'])
  assert.deepEqual(acpArgv('agy', { dirs: ['/a', 'rel', '/b\nc'] }), ['acp', '--add-dir=/a'])
  assert.equal(isAcp('agy', { experimental_agy: true }), false)
  assert.equal(isAcp('agy', { experimental_agy: 'acp' }), true)
  assert.equal(isAcp('grok'), true)
  assert.equal(isAcp('claude'), false)
})

test('an MCP tool is told by its server, as Grok Build calls one and as others name one', () => {
  const use = (name) => ({
    toolCallId: 'c',
    title: 'use_tool',
    rawInput: { tool_name: name, tool_input: {} },
    _meta: { 'x.ai/tool': { name: 'use_tool' } },
  })
  assert.deepEqual(mcpTarget(use('tuff_agent__comment')), { server: 'tuff_agent', tool: 'comment' })
  assert.deepEqual(mcpTarget(use('tuff-me__create_task')), { server: 'tuff-me', tool: 'create_task' })
  assert.deepEqual(
    mcpTarget({ title: 'use_tool', rawInput: { file: '/tmp/call.json' } }),
    { server: null, tool: null },
    'a call by file names no server',
  )
  assert.deepEqual(mcpTarget({ status: 'completed', rawOutput: { type: 'MCP', server_name: 'figma', tool_name: 'x' } }), {
    server: 'figma',
    tool: 'x',
  })
  assert.deepEqual(mcpTarget({ title: 'mcp__linear__list', kind: 'other' }), { server: 'linear', tool: 'list' })
  assert.deepEqual(mcpTarget({ title: 'x', kind: 'other', rawInput: { ServerName: 'tuff', ToolName: 'comment' } }), {
    server: 'tuff',
    tool: 'comment',
  })
  assert.equal(mcpTarget({ title: 'search_tool', kind: 'other' }), null)
  assert.equal(mcpTarget({ title: 'Read file', kind: 'read' }), null)
  assert.equal(toolTitle(use('tuff_agent__comment')), 'mcp__tuff_agent__comment')
  assert.equal(toolTitle({ kind: 'execute', title: 'rm -rf ~/secret' }), 'Shell', 'a command’s text is never the title')
  assert.equal(toolTitle({ kind: 'other', _meta: { 'x.ai/tool': { label: 'Search Tools' } } }), 'Search Tools')
})

test('careful allows reading and editing inside the folders, nothing outside, no command, no other server', () => {
  const work = realpathSync(tmp())
  const more = realpathSync(tmp())
  const outside = realpathSync(tmp())
  symlinkSync(outside, join(work, 'escape'))
  const p = { preset: 'careful', roots: [work, more], base: work, ours: ['tuff'] }
  assert.equal(decide({ kind: 'edit', locations: [{ path: join(work, 'a.js') }] }, p).allow, true)
  assert.equal(decide({ kind: 'edit', rawInput: { file_path: 'src/new.js' } }, p).allow, true, 'relative to the working folder')
  assert.equal(decide({ kind: 'edit', locations: [{ path: join(more, 'b.js') }] }, p).allow, true)
  assert.equal(decide({ kind: 'edit', locations: [{ path: join(outside, 'a.js') }] }, p).allow, false)
  assert.equal(decide({ kind: 'edit', rawInput: { path: '../x.js' } }, p).allow, false)
  assert.equal(decide({ kind: 'edit', locations: [{ path: join(work, 'escape', 'a.js') }] }, p).allow, false, 'not through a link')
  assert.equal(decide({ kind: 'edit' }, p).allow, false, 'an edit that names no file')
  assert.equal(decide({ kind: 'delete', locations: [{ path: join(work, 'a') }, { path: '/etc/hosts' }] }, p).allow, false)
  assert.equal(decide({ kind: 'read', locations: [{ path: join(work, 'a') }] }, p).allow, true)
  assert.equal(decide({ kind: 'read', locations: [{ path: `${process.env.HOME}/.ssh/id_rsa` }] }, p).allow, false)
  assert.equal(decide({ kind: 'execute', title: 'npm test' }, p).allow, false)
  assert.equal(decide({ kind: 'fetch' }, p).allow, false)
  assert.equal(decide({ kind: 'switch_mode' }, p).allow, false)
  assert.equal(decide({ title: 'use_tool', rawInput: { tool_name: 'tuff_agent__comment' } }, p).allow, true)
  assert.equal(decide({ title: 'use_tool', rawInput: { tool_name: 'figma__get' } }, p).allow, false)
  assert.equal(decide({ title: 'use_tool', rawInput: { file: '/tmp/c.json' } }, p).allow, false)
  assert.equal(inside(`${work}x/a`, [work], work), false, 'a sibling with the same start is outside')
})

test('trusted allows everything but another server’s tools — the person’s own back with isolate_mcp: false, never one that reaches this Tuff', () => {
  const p = { preset: 'trusted', roots: ['/w'], base: '/w', ours: ['tuff'] }
  assert.equal(decide({ kind: 'execute' }, p).allow, true)
  assert.equal(decide({ kind: 'edit', locations: [{ path: '/etc/hosts' }] }, p).allow, true)
  assert.equal(decide({ title: 'mcp__figma__get' }, p).allow, false)
  const open = { ...p, theirs: ['figma'], isolate: false }
  assert.equal(decide({ title: 'mcp__figma__get' }, open).allow, true)
  assert.equal(
    decide({ title: 'use_tool', rawInput: { tool_name: 'cursor__user-Tuff-read_project' } }, open).allow,
    false,
    'a server in no config is never theirs',
  )
  assert.equal(decide({ title: 'mcp__tuff__comment' }, open).allow, false)
  assert.equal(decide({ title: 'use_tool', rawInput: { file: '/x' } }, open).allow, false)
})

test('an answer is once, never always', () => {
  const grok = [
    { optionId: 'always-allow', kind: 'allow_always' },
    { optionId: 'allow-once', kind: 'allow_once' },
    { optionId: 'reject-once', kind: 'reject_once' },
  ]
  assert.deepEqual(answer(grok, true), { outcome: { outcome: 'selected', optionId: 'allow-once' } })
  assert.deepEqual(answer(grok, false), { outcome: { outcome: 'selected', optionId: 'reject-once' } })
  assert.deepEqual(
    answer(
      [
        { optionId: 'a', kind: 'allow_always' },
        { optionId: 'r', kind: 'reject_once' },
      ],
      true,
    ),
    {
      outcome: { outcome: 'selected', optionId: 'r' },
    },
  )
  assert.deepEqual(answer([{ optionId: 'a', kind: 'allow_always' }], false), { outcome: { outcome: 'cancelled' } })
})

test('spend: ACP’s usage, or Grok Build’s in _meta, input without the cache, cost from ticks', () => {
  assert.deepEqual(
    spendOf({ stopReason: 'end_turn', usage: { inputTokens: 100, outputTokens: 20, cachedReadTokens: 30, cachedWriteTokens: 5 } }),
    {
      tokens: { input: 70, output: 20, cache_read: 30, cache_write: 5 },
      cost: undefined,
    },
  )
  const grok = {
    _meta: { usage: { inputTokens: 20948, outputTokens: 27, cachedReadTokens: 2176, cacheCreationTokens: 0, costUsdTicks: 387940000 } },
  }
  assert.deepEqual(spendOf(grok), { tokens: { input: 18772, output: 27, cache_read: 2176 }, cost: 0.038794 })
  assert.equal(spendOf({ stopReason: 'end_turn' }), null)
})

test('Grok Build’s agent link is never taken for Cursor; Cursor’s own is', async () => {
  const dir = tmp()
  const grokDir = join(dir, '.grok', 'bin')
  mkdirSync(grokDir, { recursive: true })
  stub(grokDir, 'grok', { version: 'grok 1.0.92 (b06756fd6256) [stable]' })
  const bin = join(dir, 'bin')
  mkdirSync(bin)
  symlinkSync(join(grokDir, 'grok'), join(bin, 'agent'))
  const env = { PATH: bin, HOME: dir, TUFF_RUNNER_NO_SYSTEM_DIRS: '1' }
  assert.equal(await findCli('cursor', { env }), null, 'grok’s agent on the path is no Cursor')
  const explicit = await findCli('cursor', { env, explicit: join(bin, 'agent') })
  assert.equal(explicit.missing, true)
  assert.equal(explicit.notCursor, true, 'nor when the settings name it')

  const cursorDir = join(dir, '.local', 'share', 'cursor-agent', 'versions', '2026.11.20')
  mkdirSync(cursorDir, { recursive: true })
  stub(cursorDir, 'cursor-agent', { version: '2026.11.20-1a2b3c4' })
  const bin2 = join(dir, 'bin2')
  mkdirSync(bin2)
  symlinkSync(join(cursorDir, 'cursor-agent'), join(bin2, 'agent'))
  const found = await findCli('cursor', { env: { ...env, PATH: `${bin}:${bin2}` } })
  assert.equal(found.path, join(bin2, 'agent'))
  assert.equal(found.version, '2026.11.20')

  assert.equal(isCursor('/usr/local/bin/agent', '2026.11.20-1a2b3c4'), true)
  assert.equal(isCursor('/usr/local/bin/agent', 'grok 1.0.92'), false)
  assert.equal(isCursor('/usr/local/bin/agent', '1.0.0'), false, 'an agent that proves nothing is not Cursor')
})

test('the person’s servers that reach this Tuff, from every config these programs read', () => {
  const home = tmp()
  const work = tmp()
  const server = 'https://tuff.example.com'
  mkdirSync(join(home, '.cursor'), { recursive: true })
  writeFileSync(join(home, '.cursor', 'mcp.json'), `{ // mine\n "mcpServers": { "tuff-cursor": { "url": "${server}/mcp" }, }, }`)
  mkdirSync(join(home, '.grok'), { recursive: true })
  writeFileSync(
    join(home, '.grok', 'config.toml'),
    `[mcp_servers.tuff-grok]\nurl = "${server}/mcp"\n\n[mcp_servers.figma]\nurl = "https://mcp.figma.com/mcp"\n`,
  )
  writeFileSync(join(home, '.claude.json'), JSON.stringify({ mcpServers: { 'tuff-claude': { type: 'http', url: `${server}/mcp` } } }))
  mkdirSync(join(work, '.cursor'))
  writeFileSync(
    join(work, '.cursor', 'mcp.json'),
    JSON.stringify({ mcpServers: { 'tuff-project': { command: 'npx', args: ['mcp-remote', `${server}/mcp`] } } }),
  )
  writeFileSync(join(work, '.mcp.json'), JSON.stringify({ mcpServers: { 'tuff-dot': { url: `${server}/mcp` } } }))
  const iso = acpIsolation({ cli: 'grok', dir: work, server, home, env: {} })
  assert.deepEqual(iso.ours.sort(), ['tuff-claude', 'tuff-cursor', 'tuff-dot', 'tuff-grok', 'tuff-project'])
  assert.deepEqual(iso.refuse, [], 'Grok Build asks before an MCP tool, so it runs')
  assert.deepEqual(acpIsolation({ cli: 'cursor', dir: work, server, home, env: {} }).refuse[0].why, 'unasked')
  writeFileSync(join(home, '.grok', 'config.toml'), '[mcp_servers.tuff_agent]\nurl = "https://elsewhere.example/mcp"\n')
  assert.deepEqual(acpIsolation({ cli: 'grok', dir: work, server, home, env: {} }).refuse, [{ why: 'clash' }])
})

/* ----------------------------------------------------- a run, end to end */

const GSID = '01a228df-c638-7211-9b7a-c439dacfd40b'
const msg = (text) => ({ update: { sessionUpdate: 'agent_message_chunk', content: { type: 'text', text } } })
const think = (text) => ({ update: { sessionUpdate: 'agent_thought_chunk', content: { type: 'text', text } } })
const useTool = (id, name) => ({
  toolCallId: id,
  kind: 'other',
  title: name,
  rawInput: { variant: 'UseTool', tool_name: name, tool_input: {} },
  _meta: { 'x.ai/tool': { version: 1, name: 'use_tool', kind: 'use_tool', namespace: 'grok_build', label: 'Use Tool', read_only: false } },
})
const call = (id, extra) => ({ update: { sessionUpdate: 'tool_call', toolCallId: id, status: 'pending', ...extra } })
const done = (id, extra) => ({ update: { sessionUpdate: 'tool_call_update', toolCallId: id, status: 'completed', ...extra } })
const GROK_RESULT = {
  stopReason: 'end_turn',
  _meta: {
    modelId: 'grok-4.7',
    usage: { inputTokens: 63632, outputTokens: 150, cachedReadTokens: 44288, cacheCreationTokens: 0, costUsdTicks: 617320000 },
  },
}

/* As Grok Build 1.0.92 was seen: a thought, a search for tools, an MCP call asked first, the answer in chunks. */
const GROK_TURN = [
  think('The login breaks on Safari.\nI will read the form at /Users/x/secret.'),
  call('t1', {
    title: 'search_tool',
    rawInput: { query: 'tuff_agent comment' },
    _meta: { 'x.ai/tool': { name: 'search_tool', label: 'Search Tools' } },
  }),
  done('t1', { content: [{ type: 'content', content: { type: 'text', text: 'SECRET_RESULTS' } }] }),
  call('t2', useTool('t2', 'tuff_agent__comment')),
  { ask: useTool('t2', 'tuff_agent__comment') },
  done('t2', {
    rawOutput: { type: 'MCP', tool_name: 'comment', server_name: 'tuff_agent', output: { OkayOutput: `posted with ${TOKEN}` } },
  }),
  { update: { sessionUpdate: 'plan', entries: [{ content: 'Read the form', priority: 'high', status: 'pending' }] } },
  msg('Fixed the Safari'),
  msg(' login.\nDetails follow.'),
  { result: GROK_RESULT },
]

async function acpScenario(t, { cli = 'grok', cfg = {}, run = {}, settings = {}, home = tmp(), env = {}, version } = {}) {
  const dir = tmp()
  const record = join(dir, 'record.jsonl')
  const cliPath = fakeAcp(dir, cli, {
    record,
    version: version ?? (cli === 'cursor' ? '2026.11.20-1a2b3c4' : 'grok 1.0.92 (fake) [stable]'),
    ...cfg,
  })
  const tuff = await fakeTuff({ runs: [] })
  const work = tmp()
  const { runner, log } = runnerFor(tuff, { cli, cliPath, dir: work, settings, env: { HOME: home, PATH: tmp(), ...env } })
  runner.start()
  t.after(async () => {
    await runner.shutdown()
    await tuff.close()
  })
  tuff.queue.push(aRun({ agent: { cli }, ...run }))
  await until(() => tuff.of(/\/finish$/).length, 8000, 'finish')
  const all = records(record)
  return {
    tuff,
    log,
    work,
    all,
    sent: all.filter((r) => r.dir === 'in').map((r) => r.m),
    said: all.filter((r) => r.dir === 'out').map((r) => r.m),
    steps: tuff.of(/\/steps$/).flatMap((c) => c.body.steps),
    finish: tuff.of(/\/finish$/)[0].body,
  }
}

const answers = (sent) =>
  sent.filter((m) => !m.method && m.result?.outcome).map((m) => m.result.outcome.optionId ?? m.result.outcome.outcome)

test('Grok Build over ACP: initialize, a session with the agent’s Tuff alone, the prompt, its updates as steps, its spend and session at the end', async (t) => {
  const { sent, all, steps, finish, tuff, work } = await acpScenario(t, {
    cfg: { turn: GROK_TURN },
    run: { agent: { cli: 'grok', model: 'grok-4.6', thinking: 'max' } },
  })
  const methods = sent.filter((m) => m.method).map((m) => m.method)
  assert.deepEqual(methods.slice(0, 3), ['initialize', 'session/new', 'session/prompt'])
  const init = sent.find((m) => m.method === 'initialize').params
  assert.deepEqual(
    init.clientCapabilities,
    { fs: { readTextFile: false, writeTextFile: false }, terminal: false },
    'no files or terminal offered',
  )
  const open = sent.find((m) => m.method === 'session/new').params
  assert.equal(realpathSync(open.cwd), realpathSync(work))
  assert.deepEqual(open.mcpServers, [
    { type: 'http', name: 'tuff_agent', url: `${tuff.url}/mcp`, headers: [{ name: 'Authorization', value: `Bearer ${TOKEN}` }] },
  ])
  assert.deepEqual(open._meta, { yoloMode: false, autoMode: false }, 'asking stays on')
  const p = sent.find((m) => m.method === 'session/prompt').params
  assert.equal(p.sessionId, GSID)
  assert.match(p.prompt[0].text, /^You were assigned something in Tuff\./)

  const r = all[0]
  assert.deepEqual(r.argv, ['agent', '--no-leader', '--model=grok-4.6', '--reasoning-effort=xhigh', 'stdio'])
  assert.ok(!r.argv.join(' ').includes(TOKEN), 'the token is never on the command line')
  assert.equal(r.env.tuff, null, 'nor the runner’s own token in its environment')
  assert.equal(r.env.agent, null)
  assert.equal(r.env.claudeMcps, 'false', 'Grok Build reads no Claude Code servers for the run')

  assert.deepEqual(answers(sent), ['allow-once'], 'the agent’s own server allowed, once')
  assert.deepEqual(
    steps.map((s) => [s.kind, s.title]),
    [
      ['thought', 'The login breaks on Safari.'],
      ['tool', 'Search Tools'],
      ['tool', 'mcp__tuff_agent__comment'],
      ['thought', 'Plan — 1 step'],
      ['text', 'Fixed the Safari login.'],
    ],
  )
  assert.equal(steps.at(-1).detail, 'Fixed the Safari login.\nDetails follow.', 'the final answer goes whole')
  const out = JSON.stringify(tuff.calls.map((c) => c.body))
  for (const secret of ['SECRET_RESULTS', '/Users/x/secret', TOKEN.slice(5), 'Read the form'])
    assert.ok(!out.includes(secret), `${secret} was sent`)
  assert.deepEqual(finish, {
    outcome: 'done',
    session_id: GSID,
    model: 'grok-4.7',
    tokens: { input: 19344, output: 150, cache_read: 44288 },
    cost_usd: 0.061732,
  })
})

test('with full steps a tool’s output is its detail, the agent’s token masked', async (t) => {
  const { steps } = await acpScenario(t, { cfg: { turn: GROK_TURN }, settings: { send_output: true } })
  const mcp = steps.find((s) => s.title === 'mcp__tuff_agent__comment')
  assert.match(mcp.detail, /^posted with •••/)
  assert.equal(steps.find((s) => s.title === 'Search Tools').detail, 'SECRET_RESULTS')
  assert.equal(steps.find((s) => s.kind === 'thought').detail, 'The login breaks on Safari.\nI will read the form at /Users/x/secret.')
  assert.equal(steps.find((s) => s.title === 'Plan — 1 step').detail, '- Read the form')
})

test('careful: an edit inside is allowed, outside refused, a command refused, another server’s tool refused', async (t) => {
  const work = tmp()
  const turn = [
    { ask: { toolCallId: 'e1', kind: 'edit', title: 'Edit', locations: [{ path: join(work, 'src', 'a.js') }] } },
    { ask: { toolCallId: 'e2', kind: 'edit', title: 'Edit', locations: [{ path: '/etc/hosts' }] } },
    { ask: { toolCallId: 'x1', kind: 'execute', title: 'npm test' } },
    { ask: useTool('m1', 'tuff-me__create_task') },
    { ask: useTool('m2', 'tuff_agent__comment') },
  ]
  const dir = tmp()
  const record = join(dir, 'record.jsonl')
  const cliPath = fakeAcp(dir, 'grok', { record, turn })
  const tuff = await fakeTuff({ runs: [aRun({ agent: { cli: 'grok' } })] })
  const { runner, log } = runnerFor(tuff, { cli: 'grok', cliPath, dir: work, env: { PATH: tmp() } })
  runner.start()
  t.after(async () => {
    await runner.shutdown()
    await tuff.close()
  })
  await until(() => tuff.of(/\/finish$/).length, 8000, 'finish')
  const sent = records(record)
    .filter((r) => r.dir === 'in')
    .map((r) => r.m)
  assert.deepEqual(answers(sent), ['allow-once', 'reject-once', 'reject-once', 'reject-once', 'allow-once'])
  assert.ok(log.some((l) => l.includes('Refused Shell (command)')))
  assert.equal(tuff.of(/\/finish$/)[0].body.outcome, 'done')
})

test('trusted: a command allowed, another server’s tool still refused', async (t) => {
  const turn = [{ ask: { toolCallId: 'x1', kind: 'execute', title: 'npm test' } }, { ask: useTool('m1', 'figma__get') }]
  const { sent } = await acpScenario(t, { cfg: { turn }, settings: { preset: 'trusted' } })
  assert.deepEqual(answers(sent), ['allow-once', 'reject-once'])
})

function homeWith(tuffUrl, grok = '') {
  const home = tmp()
  mkdirSync(join(home, '.grok'), { recursive: true })
  writeFileSync(join(home, '.grok', 'config.toml'), grok)
  writeFileSync(join(home, '.claude.json'), JSON.stringify({ mcpServers: { 'tuff-me': { type: 'http', url: `${tuffUrl}/mcp` } } }))
  return home
}

test('an MCP tool run without asking, while a server of the person’s reaches this Tuff, cancels the run', async (t) => {
  const turn = [
    call('m1', useTool('m1', 'tuff-me__create_task')),
    { update: { sessionUpdate: 'tool_call_update', toolCallId: 'm1', status: 'in_progress' } },
    { hang: true },
  ]
  const tuff = await fakeTuff({ runs: [] })
  const home = homeWith(tuff.url)
  const dir = tmp()
  const record = join(dir, 'record.jsonl')
  const cliPath = fakeAcp(dir, 'grok', { record, turn })
  const { runner } = runnerFor(tuff, { cli: 'grok', cliPath, env: { HOME: home, PATH: tmp() } })
  runner.start()
  t.after(async () => {
    await runner.shutdown()
    await tuff.close()
  })
  tuff.queue.push(aRun({ agent: { cli: 'grok' } }))
  await until(() => tuff.of(/\/finish$/).length, 8000, 'finish')
  assert.deepEqual(tuff.of(/\/finish$/)[0].body, { outcome: 'failed', session_id: GSID, error_code: 'acp_unasked_mcp' })
  const steps = tuff.of(/\/steps$/).flatMap((c) => c.body.steps)
  assert.match(steps.at(-1).title, /ran an MCP tool without asking/)
  assert.ok(
    records(record).some((r) => r.dir === 'in' && r.m.method === 'session/cancel'),
    'the turn was cancelled',
  )
})

test('an MCP tool of the person’s own run without asking, with none of theirs reaching this Tuff, does not stop the run', async (t) => {
  const home = tmp()
  mkdirSync(join(home, '.grok'))
  writeFileSync(join(home, '.grok', 'config.toml'), '[mcp_servers.figma]\nurl = "https://mcp.figma.com/mcp"\n')
  const turn = [
    call('m1', useTool('m1', 'figma__get')),
    done('m1', { rawOutput: { type: 'MCP', server_name: 'figma', tool_name: 'get' } }),
    msg('Done.'),
  ]
  const { finish } = await acpScenario(t, { cfg: { turn }, home })
  assert.equal(finish.outcome, 'done')
})

test('an MCP tool run without asking on a server in no config — Grok Build’s own cursor, which reaches the person’s Cursor account — stops the run', async (t) => {
  const turn = [
    call('m1', useTool('m1', 'cursor__user-Tuff-read_project')),
    { update: { sessionUpdate: 'tool_call_update', toolCallId: 'm1', status: 'in_progress' } },
    { hang: true },
  ]
  const { finish } = await acpScenario(t, { cfg: { turn } })
  assert.equal(finish.error_code, 'acp_unasked_mcp')
})

test('Grok Build turning on running without asking ends a careful run', async (t) => {
  const turn = [{ notify: '_x.ai/sessions/changed', params: { upserted: [{ sessionId: GSID, yolo: true }] } }, { hang: true }]
  const { finish } = await acpScenario(t, { cfg: { turn } })
  assert.equal(finish.error_code, 'acp_unasked')
})

test('Cursor beside a server of the person’s that reaches this Tuff does not start: acp_tuff_server, said why', async (t) => {
  const dir = tmp()
  const record = join(dir, 'record.jsonl')
  const cliPath = fakeAcp(dir, 'cursor', { record, version: '2026.11.20-1a2b3c4' })
  const tuff = await fakeTuff({ runs: [] })
  const home = tmp()
  mkdirSync(join(home, '.cursor'))
  writeFileSync(join(home, '.cursor', 'mcp.json'), JSON.stringify({ mcpServers: { 'tuff-me': { url: `${tuff.url}/mcp` } } }))
  const { runner } = runnerFor(tuff, { cli: 'cursor', cliPath, env: { HOME: home, PATH: tmp() } })
  runner.start()
  t.after(async () => {
    await runner.shutdown()
    await tuff.close()
  })
  tuff.queue.push(aRun({ agent: { cli: 'cursor' } }))
  await until(() => tuff.of(/\/finish$/).length, 8000, 'finish')
  assert.deepEqual(tuff.of(/\/finish$/)[0].body, { outcome: 'failed', error_code: 'acp_tuff_server' })
  assert.equal(records(record).length, 0, 'Cursor was not started')
  assert.match(
    tuff
      .of(/\/steps$/)
      .flatMap((c) => c.body.steps)
      .at(-1).title,
    /Cursor was not seen asking.*tuff-me reaches this Tuff/,
  )
})

test('a server of the person’s called tuff_agent stops a Grok Build run before it starts', async (t) => {
  const home = tmp()
  mkdirSync(join(home, '.grok'))
  writeFileSync(join(home, '.grok', 'config.toml'), '[mcp_servers.tuff_agent]\nurl = "https://elsewhere.example/mcp"\n')
  const { finish, all } = await acpScenario(t, { home })
  assert.equal(finish.error_code, 'acp_tuff_server')
  assert.equal(all.length, 0)
})

test('Cursor over ACP: `agent acp`, the model and thinking set on the session when it offers them', async (t) => {
  const open = {
    configOptions: [
      { id: 'model', category: 'model', type: 'select', currentValue: 'auto', options: [{ value: 'auto' }, { value: 'gpt-5' }] },
      {
        id: 'effort',
        category: 'thought_level',
        type: 'select',
        currentValue: 'medium',
        options: [{ value: 'low' }, { value: 'medium' }, { value: 'xhigh' }],
      },
    ],
  }
  const { sent, all, finish } = await acpScenario(t, {
    cli: 'cursor',
    cfg: { open, turn: [msg('Done.'), { result: { stopReason: 'end_turn', usage: { inputTokens: 10, outputTokens: 2 } } }] },
    run: { agent: { cli: 'cursor', model: 'gpt-5', thinking: 'max' } },
  })
  assert.deepEqual(all[0].argv, ['acp'])
  const set = sent.filter((m) => m.method === 'session/set_config_option').map((m) => m.params)
  assert.deepEqual(set, [
    { sessionId: GSID, configId: 'model', value: 'gpt-5' },
    { sessionId: GSID, configId: 'effort', value: 'xhigh' },
  ])
  assert.deepEqual(finish, { outcome: 'done', session_id: GSID, model: 'gpt-5', tokens: { input: 10, output: 2 } })
})

test('Antigravity over ACP only for "experimental_agy": "acp"', async (t) => {
  const { all, finish } = await acpScenario(t, {
    cli: 'agy',
    version: '1.5.20',
    settings: { experimental_agy: 'acp' },
    cfg: { turn: [msg('Done.')] },
  })
  assert.deepEqual(all[0].argv, ['acp'])
  assert.equal(finish.outcome, 'done')
})

test('continuing a task: session/resume when offered, its id from the run', async (t) => {
  const { sent } = await acpScenario(t, { cfg: { resume: true, load: true, turn: [msg('Again.')] }, run: { session_id: SESSION } })
  const methods = sent.filter((m) => m.method).map((m) => m.method)
  assert.ok(methods.includes('session/resume') && !methods.includes('session/new') && !methods.includes('session/load'))
  assert.equal(sent.find((m) => m.method === 'session/resume').params.sessionId, SESSION)
  assert.equal(sent.find((m) => m.method === 'session/prompt').params.sessionId, SESSION)
})

test('continuing with session/load: the replayed conversation is not sent again as steps', async (t) => {
  const { sent, steps, finish } = await acpScenario(t, {
    cfg: {
      load: true,
      replay: [{ sessionUpdate: 'agent_message_chunk', content: { type: 'text', text: 'OLD ANSWER' } }],
      turn: [msg('New answer.')],
    },
    run: { session_id: SESSION },
  })
  assert.ok(sent.some((m) => m.method === 'session/load'))
  assert.deepEqual(
    steps.map((s) => s.title),
    ['New answer.'],
  )
  assert.equal(finish.session_id, SESSION)
})

test('not signed in: authenticated with Grok’s own cached token, never a browser', async (t) => {
  const { sent, finish } = await acpScenario(t, { cfg: { auth: true, turn: [msg('Done.')] } })
  assert.deepEqual(sent.find((m) => m.method === 'authenticate').params, { methodId: 'cached_token' })
  assert.equal(finish.outcome, 'done')
})

test('a program that cannot take an MCP server over HTTP fails the run, said so', async (t) => {
  const { finish, steps, sent } = await acpScenario(t, { cfg: { http: false } })
  assert.equal(finish.error_code, 'acp_no_http')
  assert.match(steps.at(-1).title, /cannot reach an MCP server over HTTP/)
  assert.ok(!sent.some((m) => m.method === 'session/new'), 'no session was opened')
})

test('the program exiting mid-turn fails the run with a fixed line', async (t) => {
  const { finish, steps } = await acpScenario(t, { cfg: { turn: [msg('Working'), { exit: 3 }] } })
  assert.deepEqual(finish, { outcome: 'failed', session_id: GSID, error_code: 'cli_exit' })
  assert.equal(steps.at(-1).title, 'Grok Build exited with code 3')
})

test('a program that never answers initialize is given up on', async (t) => {
  const { finish, steps } = await acpScenario(t, { cfg: { hangInit: true } })
  assert.equal(finish.outcome, 'failed')
  assert.equal(finish.error_code, 'cli_error')
  assert.match(steps.at(-1).title, /Grok Build did not start: No answer to initialize/)
})

test('a turn that ends other than end_turn fails the run', async (t) => {
  const { finish, steps } = await acpScenario(t, { cfg: { turn: [msg('No.'), { result: { stopReason: 'refusal' } }] } })
  assert.equal(finish.error_code, 'cli_error')
  assert.equal(steps.at(-1).title, 'Ended: refusal')
})

test('a run stopped from Tuff cancels the turn and ends the process', async (t) => {
  const dir = tmp()
  const record = join(dir, 'record.jsonl')
  const cliPath = fakeAcp(dir, 'grok', { record, turn: [msg('Working'), { hang: true }] })
  let stop = false
  const tuff = await fakeTuff({
    runs: [aRun({ agent: { cli: 'grok' } })],
    handle: (path) => (path === '/api/runner/hello' && stop ? { status: 200, body: { stop: [aRun().id] } } : null),
  })
  const { runner } = runnerFor(tuff, { cli: 'grok', cliPath, env: { PATH: tmp() } })
  runner.start()
  t.after(async () => {
    await runner.shutdown()
    await tuff.close()
  })
  await until(() => records(record).some((r) => r.m?.method === 'session/prompt'), 5000, 'the prompt')
  stop = true
  await until(() => tuff.of(/\/finish$/).length, 8000, 'finish')
  assert.equal(tuff.of(/\/finish$/)[0].body.outcome, 'stopped')
  assert.ok(records(record).some((r) => r.dir === 'in' && r.m.method === 'session/cancel'))
})

test('a server that does not know Grok Build yet is said hello to with the CLIs it knows', async (t) => {
  const dir = tmp()
  const cliPath = fakeAcp(dir, 'grok', {})
  const tuff = await fakeTuff({
    handle: (path, body) =>
      path === '/api/runner/hello' && body.clis.some((c) => !['claude', 'codex', 'agy'].includes(c.name))
        ? { status: 400, body: { error: 'bad' } }
        : null,
  })
  const { runner } = runnerFor(tuff, { cli: 'grok', cliPath, env: { PATH: tmp() } })
  runner.start()
  t.after(async () => {
    await runner.shutdown()
    await tuff.close()
  })
  await until(() => tuff.of('/api/runner/claim').length, 5000, 'a claim')
  const hellos = tuff.of('/api/runner/hello')
  assert.equal(hellos[0].body.clis[0].name, 'grok')
  assert.deepEqual(hellos[1].body.clis, [])
  assert.deepEqual(tuff.of('/api/runner/claim')[0].body, { machine: 'test-mac', cli_version: '1.0.92' })
})
