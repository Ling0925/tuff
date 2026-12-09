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
 *
 * A call is judged on a thread of its own, with a quarter of a gigabyte of
 * memory, and a judgement that has not answered in six seconds
 * (`--limit=`, never longer), runs out of memory or breaks is a `deny`:
 * Claude Code lets a command through when its hook runs out of time or is
 * killed, so a call built to be slow or large to read must fail closed
 * before that. Nothing this file controls ends the process any other way.
 */
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads'
import { allowedKinds, GUARDED, guardsPath, namesGuarded, refusal, refused, WRITES } from './approvals.js'

/* The folder this guard runs from, which no run writes to. */
const HERE = dirname(fileURLToPath(import.meta.url))

if (!isMainThread) {
  /* The judgement, on its own thread: the main one keeps the clock. */
  const { path, command, cwd, allowed, defaults, repo, aliases } = workerData
  if (path !== undefined) parentPort.postMessage({ guarded: guardsPath(path, HERE) })
  else {
    /* Refused for running out of time or budget is told as a command not read, not as a guarded file. */
    const said = {}
    if (namesGuarded(command, HERE, cwd, false, { aliases, said }))
      parentPort.postMessage(said.unread ? { kinds: ['command.unread'] } : { guarded: true })
    else parentPort.postMessage({ kinds: refused(command, allowed, { defaults, repo, cwd, aliases }) })
  }
} else {
  let done = false
  const deny = (reason) => {
    if (done) return
    done = true
    try {
      process.stdout.write(
        JSON.stringify({
          hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason },
        }),
      )
    } catch {}
    process.exit(0)
  }
  /* Anything that throws on this thread is a refusal, never a crash that lets the call through. */
  const unread = () => deny(refusal(['command.unread']))
  process.on('uncaughtException', unread)
  process.on('unhandledRejection', unread)
  /* Judged on its own thread, against the clock and within its memory; any end but its answer is a refusal. */
  const judge = (data, answer) => {
    const timer = setTimeout(unread, LIMIT)
    const worker = new Worker(fileURLToPath(import.meta.url), { workerData: data, resourceLimits: { maxOldGenerationSizeMb: 256 } })
    worker.on('message', (said) => {
      clearTimeout(timer)
      answer(said)
    })
    worker.on('error', unread)
    worker.on('exit', unread)
  }
  const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3)

  const allowed = allowedKinds((arg('allowed') ?? '').split(','))
  /* The repository's default branch, as the runner found it — never deleted by a run. */
  const defaults = (arg('default') ?? '').split(',').filter((b) => /^[A-Za-z0-9._/-]{1,100}$/.test(b))
  /* The run's own repository, the only one a branch is deleted in through GitHub's API. */
  const repo = arg('repo') ?? null
  /* The person's git aliases that are other git commands, as the runner read them (`aliasesOf`); kindsOf checks each again. */
  let aliases = null
  try {
    if (arg('aliases') !== undefined) aliases = JSON.parse(Buffer.from(arg('aliases'), 'base64url').toString('utf8'))
  } catch {}
  /* How long a judgement may take before it is a refusal: six seconds, well inside Claude Code's ten with node's start, or less when the runner says so. */
  const said = Number(arg('limit'))
  const LIMIT = Number.isFinite(said) && said > 0 ? Math.min(said, 6000) : 6000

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
      if (typeof path !== 'string' || !path) process.exit(0)
      /* A path longer than any file needs is refused before it is read. */
      if (path.length > 4096) deny(GUARDED)
      return judge({ path }, (said) => {
        if (said.guarded) deny(GUARDED)
        process.exit(0)
      })
    }
    if (call.tool_name !== 'Bash') process.exit(0)
    const command = call.tool_input?.command
    if (typeof command !== 'string') process.exit(0)
    /* The folder Claude Code runs the command in: another repository's folder, and a relative path, are read against it. */
    const cwd = typeof call.cwd === 'string' ? call.cwd : null
    judge({ command, cwd, allowed, defaults, repo, aliases }, (said) => {
      if (said.guarded) deny(GUARDED)
      if (!said.kinds?.length) process.exit(0)
      deny(refusal(said.kinds))
    })
  })
}
