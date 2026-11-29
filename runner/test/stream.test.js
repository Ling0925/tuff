import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CUT_NOTE, DETAIL_MAX, KEPT_MAX, reader, SEARCHED, TOO_OLD } from '../src/stream.js'
import { mask } from '../src/mask.js'

const feed = (cli, lines, opts) => {
  const r = reader(cli, opts)
  for (const l of lines) r.line(JSON.stringify(l))
  return r
}
const sent = (r) => r.steps.take(100, true).map((s) => [s.kind, s.title, s.detail])

const msg = (id, text) => ({ type: 'item.completed', item: { id, type: 'agent_message', text } })

test('Codex: a message followed by more work is its first line; the turn’s last message goes whole', () => {
  const r = feed('codex', [
    msg('m1', 'Looking at it.\nThe .env says X.'),
    { type: 'item.started', item: { id: 'c1', type: 'command_execution', command: 'ls' } },
    { type: 'item.completed', item: { id: 'c1', type: 'command_execution', aggregated_output: 'a\nb' } },
    msg('m2', 'Fixed it.\nThe form posts again.'),
    { type: 'turn.completed', usage: {} },
  ])
  assert.deepEqual(sent(r), [
    ['text', 'Looking at it.', undefined],
    ['tool', 'Shell', undefined],
    ['text', 'Fixed it.', 'Fixed it.\nThe form posts again.'],
  ])
})

test('a held message keeps the steps after it waiting, so the order stays', () => {
  const r = feed('claude', [{ type: 'assistant', message: { content: [{ type: 'text', text: 'One.\nTwo.' }] } }])
  assert.deepEqual(r.steps.take(50), [], 'not yet known whether it is the last')
  r.line(JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 't', name: 'Read', input: {} }] } }))
  assert.deepEqual(
    r.steps.take(50).map((s) => [s.title, s.detail]),
    [
      ['One.', undefined],
      ['Read', undefined],
    ],
  )
})

test('with send_output every thought and text goes whole', () => {
  const r = feed(
    'claude',
    [
      { type: 'assistant', message: { content: [{ type: 'thinking', thinking: 'Hmm.\nMore.' }] } },
      { type: 'assistant', message: { content: [{ type: 'text', text: 'Step.\nDetail.' }] } },
      { type: 'assistant', message: { content: [{ type: 'text', text: 'Done.\nAll.' }] } },
    ],
    { sendOutput: true },
  )
  assert.deepEqual(sent(r), [
    ['thought', 'Hmm.', 'Hmm.\nMore.'],
    ['text', 'Step.', 'Step.\nDetail.'],
    ['text', 'Done.', 'Done.\nAll.'],
  ])
})

test('a failed result’s answer is not sent whole', () => {
  const r = feed('claude', [
    { type: 'assistant', message: { content: [{ type: 'text', text: 'Trying.\nmore' }] } },
    { type: 'result', subtype: 'error_during_execution', is_error: true, result: 'Broke.' },
  ])
  assert.deepEqual(sent(r)[0], ['text', 'Trying.', undefined])
})

/* Antigravity's stream as agy 1.5.18 wrote it for a run that called a denied
   server, then the agent's own, then answered. */
const CONV = '5f61085c-7272-4ce7-94dc-b8d6a08ded2c'
const up = (step_update) => ({ event: 'step_update', step_update: { conversation_id: CONV, ...step_update } })
const AGY_LINES = [
  { event: 'init', conversation_id: CONV, init: { cwd: '/w', tools: ['call_mcp_tool', 'run_command'], permission_mode: 'request-review' } },
  up({ step_index: 0, state: 'DONE', step_type: 'user_input' }),
  up({ step_index: 1, state: 'ACTIVE', step_type: 'agent_response', text_delta: 'Reading the task.\nThe .env ' }),
  up({ step_index: 1, state: 'DONE', step_type: 'agent_response', text_delta: 'says X.', usage: { input_tokens: 10 } }),
  up({
    step_index: 2,
    state: 'ACTIVE',
    step_type: 'tool',
    tool_name: 'run_command',
    tool_info: { name: 'run_command', parameters: { CommandLine: 'cat .env' } },
  }),
  up({
    step_index: 2,
    state: 'DONE',
    step_type: 'tool',
    tool_name: 'run_command',
    tool_info: { name: 'run_command', parameters: { CommandLine: 'cat .env' }, output: 'SECRET_KEY=abc' },
  }),
  up({
    step_index: 3,
    state: 'ACTIVE',
    step_type: 'tool',
    tool_name: 'call_mcp_tool',
    tool_info: { name: 'call_mcp_tool', parameters: { Arguments: {}, ServerName: 'personal', ToolName: 'comment' } },
  }),
  up({
    step_index: 3,
    state: 'ERROR',
    step_type: 'tool',
    tool_name: 'call_mcp_tool',
    tool_info: {
      name: 'call_mcp_tool',
      parameters: { ServerName: 'personal', ToolName: 'comment' },
      error: { type: 'TOOL_ERROR', message: 'Permission denied for mcp(personal/comment).' },
    },
  }),
  up({
    step_index: 4,
    state: 'DONE',
    step_type: 'tool',
    tool_name: 'call_mcp_tool',
    tool_info: { name: 'call_mcp_tool', parameters: { ServerName: 'tuff_agent', ToolName: 'comment' }, output: 'ok' },
  }),
  up({ step_index: 5, state: 'DONE', step_type: 'agent_response', usage: { input_tokens: 5 } }),
  up({ step_index: 6, state: 'ACTIVE', step_type: 'agent_response', text_delta: 'Fixed the login.\n' }),
  up({ step_index: 6, state: 'DONE', step_type: 'agent_response', text_delta: 'The form posts again.' }),
  {
    event: 'result',
    result: {
      conversation_id: CONV,
      status: 'SUCCESS',
      response: 'Fixed the login.\nThe form posts again.',
      num_turns: 1,
      usage: { input_tokens: 20012, output_tokens: 605, thinking_tokens: 343, cache_read_tokens: 33996, total_tokens: 20617 },
    },
  },
]

test('Antigravity: deltas make one text, its tools are steps by name — an MCP call by its server and tool — and the last text goes whole', () => {
  const r = feed('agy', AGY_LINES)
  assert.deepEqual(sent(r), [
    ['text', 'Reading the task.', undefined],
    ['tool', 'run_command', undefined],
    ['tool', 'mcp__personal__comment', undefined],
    ['tool', 'mcp__tuff_agent__comment', undefined],
    ['text', 'Fixed the login.', 'Fixed the login.\nThe form posts again.'],
  ])
  assert.equal(r.seen.session, CONV)
  assert.equal(r.seen.result, true)
  assert.equal(r.seen.isError, false)
  assert.deepEqual(r.seen.tokens, { input: 20012, output: 605, cache_read: 33996 })
  assert.equal(r.seen.model, null, 'agy says no model')
})

test('Antigravity with send_output: a tool’s output or error is its detail; without a text step the response is the answer; a failed result is an error', () => {
  const r = feed('agy', AGY_LINES, { sendOutput: true })
  const steps = r.steps.take(100, true)
  assert.equal(steps[1].detail, 'SECRET_KEY=•••')
  assert.match(steps[2].detail, /Permission denied/)
  const bare = feed('agy', [
    { event: 'result', result: { conversation_id: CONV, status: 'SUCCESS', response: 'Done.\nAll of it.', usage: {} } },
  ])
  assert.deepEqual(sent(bare), [['text', 'Done.', 'Done.\nAll of it.']])
  const failed = feed('agy', [
    up({ step_index: 1, state: 'DONE', step_type: 'agent_response', text_delta: 'Partial.' }),
    { event: 'result', result: { status: 'ERROR', error: { message: 'quota exhausted' }, finished_reason: 'error' } },
  ])
  assert.equal(failed.seen.isError, true)
  assert.deepEqual(sent(failed), [
    ['text', 'Partial.', undefined],
    ['error', 'quota exhausted', undefined],
  ])
})

test('too old is read from the result, an error event and standard error — not from what the model or a tool said', () => {
  const said = feed('claude', [
    { type: 'assistant', message: { content: [{ type: 'text', text: TOO_OLD }] }, error: TOO_OLD },
    { type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 'x', content: TOO_OLD }] } },
    { type: 'result', subtype: 'success', is_error: false, result: TOO_OLD },
  ])
  assert.equal(said.seen.errorCode, null)
  assert.equal(feed('claude', [{ type: 'result', is_error: true, result: `API Error: 400 ${TOO_OLD}` }]).seen.errorCode, TOO_OLD)
  assert.equal(feed('claude', [{ type: 'error', error: { type: TOO_OLD } }]).seen.errorCode, TOO_OLD)
  const r = reader('claude')
  r.stderr(`{"error":{"type":"${TOO_OLD}"}}`)
  assert.equal(r.seen.errorCode, TOO_OLD)
})

/* Full steps — the settings file's `send_output`, or the Mac app's
 *Show full steps*. */
const AGENT_TOKEN = 'tuff_agent_own_token'
const thinking = (s) => ({ type: 'assistant', message: { content: [{ type: 'thinking', thinking: s }] } })
const toolUse = (id, name = 'Bash', description) => ({
  type: 'assistant',
  message: { content: [{ type: 'tool_use', id, name, input: description ? { description } : {} }] },
})
const toolResult = (id, content, extra = {}) => ({
  type: 'user',
  message: { content: [{ type: 'tool_result', tool_use_id: id, content }] },
  ...extra,
})

test('full steps on: a thought’s whole text and a tool’s result reach the detail, masked, the first line still the title', () => {
  const r = feed(
    'claude',
    [
      thinking(`Reading the config.\nIt has OPENAI_API_KEY=sk-proj-abcdefghijklmnopqrstuvwx and ${AGENT_TOKEN}.`),
      toolUse('t1', 'Bash', 'Show the config'),
      toolResult('t1', [{ type: 'text', text: `token=${AGENT_TOKEN}\nport 80` }]),
    ],
    { sendOutput: true, secrets: [AGENT_TOKEN] },
  )
  assert.deepEqual(sent(r), [
    ['thought', 'Reading the config.', 'Reading the config.\nIt has OPENAI_API_KEY=••• and •••.'],
    ['tool', 'Bash — Show the config', 'token=•••\nport 80'],
  ])
})

test('full steps off: as before — a thought is its first line, a tool has no output, and nothing waits', () => {
  const r = feed(
    'claude',
    [thinking('Reading the config.\nIt has a key.'), toolUse('t1', 'Bash', 'Show the config'), toolResult('t1', 'SECRET')],
    { sendOutput: false },
  )
  assert.deepEqual(sent(r), [
    ['thought', 'Reading the config.', undefined],
    ['tool', 'Bash — Show the config', undefined],
  ])
  const waiting = feed('claude', [toolUse('t2')])
  assert.equal(waiting.steps.take(50).length, 1, 'a tool’s step goes at once without full steps')
})

test('a long tool result and a long thought are cut to what the server keeps, with a line saying so', () => {
  const r = feed('claude', [thinking(`First.\n${'y'.repeat(9000)}`), toolUse('t1'), toolResult('t1', 'x'.repeat(50_000))], {
    sendOutput: true,
  })
  const [thought, tool] = r.steps.take(100, true)
  for (const s of [thought, tool]) {
    assert.equal(s.detail.length, DETAIL_MAX)
    assert.ok(s.detail.endsWith(CUT_NOTE))
  }
  assert.equal(thought.title, 'First.')
  /* Exactly at the cap: whole, and no line. */
  const fits = feed('claude', [toolUse('t1'), toolResult('t1', 'z'.repeat(DETAIL_MAX))], { sendOutput: true })
  assert.equal(fits.steps.take(10, true)[0].detail, 'z'.repeat(DETAIL_MAX))
})

test('the agent’s own token is masked by its value, even cut in half at the end of a long output', () => {
  const token = `zz${'Q'.repeat(30)}`
  const out = `${'a'.repeat(SEARCHED - 10)}${token}`
  const r = feed('claude', [toolUse('t1'), toolResult('t1', out), toolUse('t2', 'Bash', `Use ${token}`)], {
    sendOutput: true,
    secrets: [token],
  })
  const steps = r.steps.take(10, true)
  assert.ok(!JSON.stringify(steps).includes(token.slice(0, 8)), 'not even its start')
  assert.equal(steps[1].title, 'Bash — Use •••')
  /* The start of one at the end of a text that was cut is masked; not in a text that ended there. */
  assert.equal(mask(`key ${token.slice(0, 12)}`, [token], { cut: true }), 'key •••')
  assert.equal(mask(`key ${token.slice(0, 12)}`, [token]), `key ${token.slice(0, 12)}`)
  assert.equal(mask(`a ${token} b ${token}`, [token]), 'a ••• b •••')
  /* Too short to be one, and not a string: masks nothing. */
  const short = feed('claude', [thinking('a b c')], { sendOutput: true, secrets: ['a', null, 7] })
  assert.equal(short.steps.take(10, true)[0].title, 'a b c')
})

test('an edit’s result is its diff, when Claude Code says it, without the file’s path', () => {
  const r = feed(
    'claude',
    [
      toolUse('t1', 'Edit'),
      toolResult('t1', 'The file /Users/me/work/a.js has been updated.', {
        tool_use_result: {
          filePath: '/Users/me/work/a.js',
          structuredPatch: [{ oldStart: 3, oldLines: 1, newStart: 3, newLines: 1, lines: ['-const a = 1', '+const a = 2'] }],
        },
      }),
    ],
    { sendOutput: true },
  )
  assert.deepEqual(sent(r), [['tool', 'Edit', '@@ -3,1 +3,1 @@\n-const a = 1\n+const a = 2']])
})

test('turned off while a run goes, what follows is sent as without, and a step waiting for its output still goes', () => {
  let on = true
  const r = reader('claude', { sendOutput: () => on })
  const line = (o) => r.line(JSON.stringify(o))
  line(thinking('One.\nwhole'))
  line(toolUse('t1'))
  assert.equal(r.steps.take(50).length, 1, 'the tool waits for its output')
  on = false
  line(toolResult('t1', 'printed'))
  line(thinking('Two.\nhidden'))
  assert.deepEqual(
    r.steps.take(50).map((s) => [s.title, s.detail]),
    [
      ['Bash', undefined],
      ['Two.', undefined],
    ],
  )
  /* Only true is on. */
  for (const v of ['true', 1, {}, () => 'true']) {
    const x = feed('claude', [thinking('T.\nmore')], { sendOutput: v })
    assert.equal(x.steps.take(10, true)[0].detail, undefined, String(v))
  }
})

test('Codex with full steps: a command’s output and a reasoning’s whole text are details', () => {
  const codex = feed(
    'codex',
    [
      { type: 'item.completed', item: { id: 'r1', type: 'reasoning', text: 'Plan.\nRead the file first.' } },
      { type: 'item.started', item: { id: 'c1', type: 'command_execution', command: 'ls' } },
      { type: 'item.completed', item: { id: 'c1', type: 'command_execution', aggregated_output: 'a.js\nb.js' } },
    ],
    { sendOutput: true },
  )
  assert.deepEqual(sent(codex), [
    ['thought', 'Plan.', 'Plan.\nRead the file first.'],
    ['tool', 'Shell', 'a.js\nb.js'],
  ])
})

test('Antigravity’s text deltas are held to what is searched and sent, however many come', () => {
  const r = reader('agy')
  const delta = 'x'.repeat(1000)
  r.line(JSON.stringify(up({ step_index: 1, state: 'ACTIVE', step_type: 'agent_response', text_delta: 'Answer.\n' })))
  for (let i = 0; i < 200; i++)
    r.line(JSON.stringify(up({ step_index: 1, state: 'ACTIVE', step_type: 'agent_response', text_delta: delta })))
  r.line(JSON.stringify({ event: 'result', result: { status: 'SUCCESS', usage: {} } }))
  const [answer] = r.steps.take(10, true)
  assert.equal(answer.title, 'Answer.')
  assert.equal(answer.detail.length, DETAIL_MAX)
  assert.ok(answer.detail.endsWith(CUT_NOTE))
})

test('a step that waits for an output never sent keeps at most what the server keeps behind it', () => {
  const r = reader('claude', { sendOutput: true })
  r.line(JSON.stringify(toolUse('never')))
  for (let i = 0; i < KEPT_MAX + 50; i++) r.line(JSON.stringify(thinking(`T${i}.`)))
  assert.equal(r.steps.pending, KEPT_MAX)
})
