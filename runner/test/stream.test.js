import assert from 'node:assert/strict'
import { test } from 'node:test'
import { reader, TOO_OLD } from '../src/stream.js'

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
