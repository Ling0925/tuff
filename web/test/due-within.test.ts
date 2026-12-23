import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dueBy, isDueBy } from '../src/data/dueWithin.js'

/* My Tasks' due-date filter. */

test('today is due by today, the late included', () => {
  const by = dueBy('today', '2026-12-21')
  assert.equal(by, '2026-12-21')
  assert.equal(isDueBy('2026-12-01', by), true, 'late')
  assert.equal(isDueBy('2026-12-21', by), true, 'today')
  assert.equal(isDueBy('2026-12-22', by), false, 'tomorrow')
  assert.equal(isDueBy(null, by), false, 'no due date')
})

test('this week ends on the plain week’s Sunday', () => {
  /* 21 December 2026 is a Monday, 27 December a Sunday. */
  assert.equal(dueBy('week', '2026-12-21'), '2026-12-27')
  assert.equal(dueBy('week', '2026-12-27'), '2026-12-27', 'Sunday is its own last day')
  assert.equal(dueBy('week', '2026-12-31'), '2027-01-03', 'across the year')
  assert.equal(dueBy('week', '2026-12-21', { starts: 7, weekend: [5, 6] }), '2026-12-26', 'a week from Sunday ends on Saturday')
})

test('this month ends on its last day', () => {
  assert.equal(dueBy('month', '2026-12-21'), '2026-12-31')
  assert.equal(dueBy('month', '2027-02-03'), '2027-02-28')
  assert.equal(dueBy('month', '2028-02-29'), '2028-02-29', 'a leap year')
})

test('all is every task, dated or not', () => {
  assert.equal(dueBy('all', '2026-12-21'), null)
  assert.equal(isDueBy(null, null), true)
  assert.equal(isDueBy('2030-01-01', null), true)
})
