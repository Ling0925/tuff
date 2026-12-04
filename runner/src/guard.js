#!/usr/bin/env node
/**
 * Claude Code's `PreToolUse` hook for a run.
 *
 * A file-writing tool aimed at a file that keeps the guard and git's lock in
 * place — Claude Code's settings and hooks, git's config, this folder — and
 * a shell command that names one, are refused whatever the run may do.
 *
 * Claude Code hands it the tool call as JSON on its standard input; for a
 * `Bash` command that would push, delete a branch on the remote or merge a
 * pull request, and the run was not allowed that (`--allowed=`, the
 * runner's own list), it answers `deny` with the line the agent reads. A
 * call it cannot read is refused too, as a blocking error: a guard that
 * waves through what it cannot read is no guard. Anything else it lets
 * pass by saying nothing.
 */
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { allowedKinds, GUARDED, guardsPath, namesGuarded, refusal, refused, WRITES } from './approvals.js'

/* The folder this guard runs from, which no run writes to. */
const HERE = dirname(fileURLToPath(import.meta.url))
const deny = (reason) => {
  process.stdout.write(
    JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } }),
  )
  process.exit(0)
}

const flag = process.argv.find((a) => a.startsWith('--allowed='))
const allowed = allowedKinds((flag ? flag.slice('--allowed='.length) : '').split(','))
/* The repository's default branch, as the runner found it — never deleted by a run. */
const said = process.argv.find((a) => a.startsWith('--default='))
const defaults = (said ? said.slice('--default='.length) : '').split(',').filter((b) => /^[A-Za-z0-9._/-]{1,100}$/.test(b))
/* The run's own repository, the only one a branch is deleted in through GitHub's API. */
const own = process.argv.find((a) => a.startsWith('--repo='))
const repo = own ? own.slice('--repo='.length) : null

const MOST = 4 * 1024 * 1024
let text = ''
let over = false
process.stdin.setEncoding('utf8')
process.stdin.on('data', (d) => {
  if (over) return
  text += d
  if (text.length > MOST) over = true
})
process.stdin.on('end', () => {
  let call = null
  try {
    if (!over) call = JSON.parse(text)
  } catch {}
  if (!call || typeof call !== 'object') {
    process.stderr.write('Refused by the Tuff runner: the command could not be read.\n')
    process.exit(2)
  }
  /* A file-writing tool: never into what keeps the guard and the lock in place. */
  if (WRITES.includes(call.tool_name)) {
    const path = call.tool_input?.file_path ?? call.tool_input?.notebook_path ?? call.tool_input?.path
    if (guardsPath(path, HERE)) deny(GUARDED)
    process.exit(0)
  }
  if (call.tool_name !== 'Bash') process.exit(0)
  const command = call.tool_input?.command
  if (typeof command !== 'string') process.exit(0)
  if (namesGuarded(command, HERE)) deny(GUARDED)
  const kinds = refused(command, allowed, { defaults, repo })
  if (!kinds.length) process.exit(0)
  deny(refusal(kinds))
})
