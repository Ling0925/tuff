import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TypingGuard } from '../src/ui/kit/ime.js'

/*
 * Enter during a Chinese input method's composition accepts the letters, not
 * the field's send. Chrome marks that keydown as composing; WebKit on macOS
 * sends compositionend first and then the Enter as an ordinary keydown.
 */

const key = (over: Record<string, unknown> = {}) => ({ type: 'keydown', key: 'Enter', ...over })

test('an ordinary Enter is the field’s', () => {
  let now = 1000
  const guard = new TypingGuard(() => now)
  assert.equal(guard.busy(key()), false)
})

test('the Enter that is marked as composing is the input method’s', () => {
  const guard = new TypingGuard(() => 1000)
  guard.start()
  assert.equal(guard.busy(key({ isComposing: true })), true)
  assert.equal(guard.busy(key({ keyCode: 229 })), true)
})

test('WebKit’s Enter right after compositionend is held back once, and the next is the person’s', () => {
  let now = 1000
  const guard = new TypingGuard(() => now)
  guard.start()
  guard.end()
  assert.equal(guard.busy(key()), true)
  assert.equal(guard.busy(key()), false)
})

test('an Enter well after compositionend sends', () => {
  let now = 1000
  const guard = new TypingGuard(() => now)
  guard.start()
  guard.end()
  now += 200
  assert.equal(guard.busy(key()), false)
})

test('Chrome’s commit keydown before compositionend leaves the next Enter free', () => {
  let now = 1000
  const guard = new TypingGuard(() => now)
  guard.start()
  assert.equal(guard.busy(key({ isComposing: true })), true)
  guard.end()
  assert.equal(guard.busy(key()), false)
})

test('a key other than Enter after compositionend does not spend the held Enter', () => {
  let now = 1000
  const guard = new TypingGuard(() => now)
  guard.start()
  guard.end()
  assert.equal(guard.busy(key({ key: 'a' })), false)
  assert.equal(guard.busy(key()), true)
})
