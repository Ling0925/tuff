import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_SETTINGS,
  can,
  eventLinkOk,
  isZone,
  momentAt,
  occurrencesIn,
  occurrencesOf,
  wallClock,
  type PermissionInput,
} from '../src/index.js'

/**
 * Events: who may make and delete one, said by
 * `can()` as a task's rules are, and the arithmetic of their times.
 */

const member = (over: Partial<PermissionInput> = {}): PermissionInput => ({
  role: 'member',
  settings: DEFAULT_SETTINGS,
  inProject: true,
  rights: ['task.create', 'channel.create'],
  ...over,
})

test('making one is the task.create right; deleting somebody else’s is task.delete', () => {
  assert.equal(can('event.create', member()), true)
  assert.equal(can('event.create', member({ rights: [] })), false)
  assert.equal(can('event.create', member({ rights: ['manage'] })), true)
  assert.equal(can('event.create', member({ inProject: false })), false)
  assert.equal(can('event.create', { role: 'owner', settings: DEFAULT_SETTINGS, rights: [] }), true)
  assert.equal(can('event.create', member({ board: true })), false)
  assert.equal(can('event.create', member({ feedbackPage: true, onItsPage: true })), false)
  /* An agent with the right may, as it may make a task. */
  assert.equal(can('event.create', member({ agent: true, viaMcp: true })), true)

  /* One's own, always, in person. */
  assert.equal(can('event.delete', member({ isAuthor: true, rights: [] })), true)
  /* Somebody else's: task.delete or manage or the owner. */
  assert.equal(can('event.delete', member({ isAuthor: false })), false)
  assert.equal(can('event.delete', member({ isAuthor: false, rights: ['task.delete'] })), true)
  assert.equal(can('event.delete', member({ isAuthor: false, rights: ['manage'] })), true)
  assert.equal(can('event.delete', member({ isAuthor: false, rights: ['edit.any'] })), false)
  assert.equal(can('event.delete', { role: 'owner', settings: DEFAULT_SETTINGS, isAuthor: false }), true)
  assert.equal(can('event.delete', member({ isAuthor: false, inProject: false, rights: ['task.delete'] })), false)
  /* Never through a token, one's own included; never an agent. */
  assert.equal(can('event.delete', member({ isAuthor: true, viaMcp: true })), false)
  assert.equal(can('event.delete', { role: 'owner', settings: DEFAULT_SETTINGS, viaMcp: true }), false)
  assert.equal(can('event.delete', member({ isAuthor: true, agent: true })), false)
  assert.equal(can('event.delete', member({ isAuthor: false, board: true, rights: ['task.delete'] })), false)
})

test('a zone is an IANA name the platform knows', () => {
  for (const z of ['Europe/Paris', 'America/Argentina/Buenos_Aires', 'UTC', 'Asia/Kolkata']) assert.equal(isZone(z), true, z)
  for (const z of ['', 'Mars/Olympus_Mons', 'UTC+3', '../etc', 'Europe/Paris; drop', 'x'.repeat(80), 3])
    assert.equal(isZone(z), false, String(z))
})

test('a link is an absolute http or https address with no name in it', () => {
  for (const l of ['https://meet.example.com/abc', 'http://zoom.us/j/1?pwd=x', 'https://example.com']) assert.equal(eventLinkOk(l), true, l)
  for (const l of [
    'javascript:alert(1)',
    'data:text/html,x',
    'ftp://x.com',
    'https://u:p@x.com',
    'https://u@x.com',
    'meet.example.com',
    'https://x.com/ a',
    '',
  ]) {
    assert.equal(eventLinkOk(l), false, l)
  }
})

test('a wall clock in a zone and back, across the change of clock', () => {
  assert.equal(momentAt('2026-10-24', '10:00', 'Europe/Paris').toISOString(), '2026-10-24T08:00:00.000Z')
  assert.equal(momentAt('2026-10-26', '10:00', 'Europe/Paris').toISOString(), '2026-10-26T09:00:00.000Z')
  assert.deepEqual(wallClock('2026-12-03T18:30:00Z', 'Europe/Paris'), { day: '2026-12-03', time: '19:30' })
  assert.deepEqual(wallClock('2026-12-03T23:30:00Z', 'Asia/Tokyo'), { day: '2026-12-04', time: '08:30' })
})

test('occurrences: computed in the days asked for, the first day first, bounded', () => {
  /* Every weekday from a Wednesday. */
  assert.deepEqual(occurrencesOf({ every: 'week', weekdays: [1, 2, 3, 4, 5] }, '2026-12-02', '2026-12-04', '2026-12-08'), [
    '2026-12-04',
    '2026-12-07',
    '2026-12-08',
  ])
  /* Every other week, years on: the jump keeps the weeks in step. */
  const far = occurrencesOf({ every: 'week', interval: 2, weekdays: [1] }, '2026-01-05', '2036-01-01', '2036-01-31')
  assert.ok(far.length >= 2 && far.length <= 3)
  for (const d of far) assert.equal(new Date(`${d}T00:00:00Z`).getUTCDay(), 1)
  const weeks = (Date.parse(`${far[0]}T00:00:00Z`) - Date.parse('2026-01-05T00:00:00Z')) / 86_400_000 / 7
  assert.equal(weeks % 2, 0)
  /* Daily, a long way on, is a few steps and still the right day. */
  assert.deepEqual(occurrencesOf({ every: 'day', interval: 3 }, '2026-01-01', '2040-01-01', '2040-01-07'), ['2040-01-03', '2040-01-06'])
  /* Never more than asked. */
  assert.equal(occurrencesOf({ every: 'day' }, '2026-01-01', '2026-01-01', '2026-12-31', 10).length, 10)
  /* Monthly on the last day. */
  assert.deepEqual(occurrencesOf({ every: 'month', day: -1 }, '2026-01-31', '2026-02-01', '2026-04-30'), [
    '2026-02-28',
    '2026-03-31',
    '2026-04-30',
  ])

  /* A timed one keeps its clock in its zone; one without a repeat is itself. */
  const timed = {
    all_day: false,
    starts_at: '2026-10-19T08:00:00.000Z',
    ends_at: '2026-10-19T08:30:00.000Z',
    time_zone: 'Europe/Paris',
    repeat: { every: 'week' as const, weekdays: [1] },
  }
  assert.deepEqual(
    occurrencesIn(timed, '2026-10-25', '2026-10-27').map((o) => o.starts_at),
    ['2026-10-26T09:00:00.000Z'],
  )
  assert.deepEqual(occurrencesIn({ ...timed, repeat: null }, '2026-10-01', '2026-10-31'), [
    { starts_at: timed.starts_at, ends_at: timed.ends_at, starts_on: null, ends_on: null },
  ])
  assert.deepEqual(occurrencesIn({ ...timed, repeat: null }, '2026-11-01', '2026-11-30'), [])
  /* A span begun before the days asked for is on them. */
  assert.deepEqual(
    occurrencesIn({ all_day: true, starts_on: '2026-11-28', ends_on: '2026-12-02', time_zone: 'UTC' }, '2026-12-01', '2026-12-07'),
    [{ starts_at: null, ends_at: null, starts_on: '2026-11-28', ends_on: '2026-12-02' }],
  )
})
