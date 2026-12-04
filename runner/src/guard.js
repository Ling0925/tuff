#!/usr/bin/env node
/**
 * Claude Code's `PreToolUse` hook for a run.
 *
 * Claude Code hands it the tool call as JSON on its standard input; for a
 * `Bash` command that would push, delete a branch on the remote or merge a
 * pull request, and the run was not allowed that (`--allowed=`, the
 * runner's own list), it answers `deny` with the line the agent reads. A
 * call it cannot read is refused too, as a blocking error: a guard that
 * waves through what it cannot read is no guard. Anything else it lets
 * pass by saying nothing.
 */
import { allowedKinds, refusal, refused } from './approvals.js'

const flag = process.argv.find((a) => a.startsWith('--allowed='))
const allowed = allowedKinds((flag ? flag.slice('--allowed='.length) : '').split(','))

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
  if (call.tool_name !== 'Bash') process.exit(0)
  const command = call.tool_input?.command
  if (typeof command !== 'string') process.exit(0)
  const kinds = refused(command, allowed)
  if (!kinds.length) process.exit(0)
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: refusal(kinds) },
    }),
  )
  process.exit(0)
})
