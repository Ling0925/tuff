import test from 'node:test'
import assert from 'node:assert/strict'
import { defaultTaskList } from '@tracker/shared-schema'

const place = (id: string, icon: string, finishes = false, intake = false) => ({ id, icon, finishes, intake })

test('the default task list is the open one before the backlog', () => {
  const lists = [place('backlog', 'backlog'), place('todo', 'open'), place('done', 'done', true)]
  assert.equal(defaultTaskList(lists)?.id, 'todo')
})

test('an open marker that ends work or takes intake is not the default', () => {
  const lists = [place('triage', 'open', false, true), place('done-open', 'open', true), place('backlog', 'backlog')]
  assert.equal(defaultTaskList(lists)?.id, 'backlog')
})

test('without an open marker the first open-ended list is the fallback', () => {
  assert.equal(defaultTaskList([place('backlog', 'backlog'), place('done', 'done', true)])?.id, 'backlog')
  assert.equal(defaultTaskList([place('triage', 'backlog', false, true), place('done', 'done', true)])?.id, 'done')
  assert.equal(defaultTaskList([]), undefined)
})
