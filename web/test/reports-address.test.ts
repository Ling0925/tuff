import { test } from 'node:test'
import assert from 'node:assert/strict'

/*
 * Reports' address: `/:ws/reports`, the lens in
 * `?view=`, People saying nothing, and one person only where the lens is a
 * list that can be narrowed to them.
 */
;(globalThis as { location?: unknown }).location = new URL('https://usetuff.test/')
const { format, known, parse } = await import('../src/data/route.js')

const A = '0190a000-0000-7000-8000-0000000000aa'
const R = '0190a000-0000-7000-8000-0000000000bb'
known({ workspace: 'acme', projects: [{ id: R, slug: 'reports-2' }] })

test('Reports is a screen of its own, People saying nothing', () => {
  assert.deepEqual(parse('/acme/reports'), { view: 'reports' })
  assert.equal(format({ view: 'reports' }), '/acme/reports')
  assert.equal(format({ view: 'reports', lens: 'people' }), '/acme/reports')
  assert.deepEqual(parse('/acme/reports?view=people'), { view: 'reports' })
})

test('each lens is read and written back, and a person with the lists that take one', () => {
  for (const lens of ['overdue', 'upcoming', 'unassigned'] as const) {
    assert.deepEqual(parse(`/acme/reports?view=${lens}`), { view: 'reports', lens })
    assert.equal(format({ view: 'reports', lens }), `/acme/reports?view=${lens}`)
  }
  const theirs = parse(`/acme/reports?view=overdue&who=${A}`)
  assert.deepEqual(theirs, { view: 'reports', lens: 'overdue', who: A })
  assert.equal(format(theirs), `/acme/reports?view=overdue&who=${A}`)
})

test('what means nothing where it lands is not carried', () => {
  assert.deepEqual(parse('/acme/reports?view=progress'), { view: 'reports' })
  assert.deepEqual(parse(`/acme/reports?who=${A}`), { view: 'reports' })
  assert.deepEqual(parse(`/acme/reports?view=unassigned&who=${A}`), { view: 'reports', lens: 'unassigned' })
  assert.deepEqual(parse('/acme/reports?view=overdue&who=somebody'), { view: 'reports', lens: 'overdue' })
  assert.equal(format({ view: 'reports', who: A }), '/acme/reports')
})

test('reports is not taken for a project', () => {
  assert.notEqual(parse('/acme/reports').view, 'projects')
})

test('an old link under /reports/ is the project that was called that, now reports-2', () => {
  for (const rest of ['tasks', 'tasks/41', 'chat', 'files/7', 'tasks?view=board']) {
    const old = parse(`/acme/reports/${rest}`)
    assert.deepEqual(old, parse(`/acme/reports-2/${rest}`), rest)
    assert.equal((old as { projectId?: string }).projectId, R, rest)
  }
  // Reports itself is still Reports, with or without a lens.
  assert.deepEqual(parse('/acme/reports'), { view: 'reports' })
  assert.deepEqual(parse('/acme/reports/'), { view: 'reports' })
})
