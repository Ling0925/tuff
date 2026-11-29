/**
 * One run: a fresh process of the CLI in the configured folder, its stream
 * read into steps and sent about once a second, and its end reported once.
 * Stop is SIGTERM to the process and everything it started, then SIGKILL
 * after five seconds.
 */
import { spawn } from 'node:child_process'
import { lstatSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { agentOf, argv, flat, label, MCP_NAME, mcpUrl, prompt, RUNS_CLIS, sessionId, TOKEN_ENV } from './fields.js'
import { isolation } from './mcp.js'
import { checkDirs } from './settings.js'
import { reader, TOO_OLD } from './stream.js'

export const PRODUCT = { claude: 'Claude Code', codex: 'Codex', agy: 'Antigravity', gemini: 'Gemini CLI' }

export const minutes = (ms) => (ms < 60000 ? `${Math.max(1, Math.round(ms / 1000))} s` : `${Math.round(ms / 60000)} min`)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * What the CLI is started with: this environment, less the runner's own
 * token and any agent token it inherited — plus, for Codex, the agent's
 * token under the name its MCP config reads it from. It is set on the
 * child alone; the runner's own environment is never changed.
 *
 * Claude Code also loads the connectors of the claude.ai account it is
 * signed in with, and a Tuff connector there is Tuff signed in as the
 * person. `ENABLE_CLAUDEAI_MCP_SERVERS=false` turns them all off for the
 * run — the switch Claude Code reads for that, and sets itself on the
 * processes it sandboxes; the local config cannot say which connector is
 * Tuff, so none comes.
 */
export function childEnv(env, cli, token) {
  const { TUFF_TOKEN, [TOKEN_ENV]: inherited, ...rest } = env
  return cli === 'codex' ? { ...rest, [TOKEN_ENV]: token } : { ...rest, ENABLE_CLAUDEAI_MCP_SERVERS: 'false' }
}

/* The folders holding a run's MCP config, while it runs. Each is removed
   when its run ends; whatever a crash leaves is removed as the runner
   exits, on any path that lets it, and what a hard exit leaves is swept at
   the next start (`sweepStale`). */
const configs = new Set()
process.on('exit', () => {
  for (const dir of configs) rmSync(dir, { recursive: true, force: true })
})

export const PREFIX = 'tuff-runner-'
const DAY = 24 * 60 * 60 * 1000

/**
 * The run folders a runner killed outright left behind: `tuff-runner-*`
 * in the temporary directory, older than a day, that are folders (never a
 * link to one — `lstat`, not `stat`) owned by this user. A day leaves alone
 * whatever a runner still going on this machine is using. Removing one
 * removes links inside it, never what they point at.
 */
export function sweepStale({ root = tmpdir(), now = Date.now(), uid = process.getuid?.() } = {}) {
  let names
  try {
    names = readdirSync(root)
  } catch {
    return 0
  }
  let swept = 0
  for (const name of names) {
    if (!name.startsWith(PREFIX)) continue
    const dir = join(root, name)
    try {
      const st = lstatSync(dir)
      if (!st.isDirectory() || st.isSymbolicLink()) continue
      if (uid !== undefined && st.uid !== uid) continue
      if (now - st.mtimeMs < DAY) continue
      rmSync(dir, { recursive: true, force: true })
      swept++
    } catch {}
  }
  return swept
}

/**
 * Claude Code's MCP config for one run: the agent's Tuff, in a file only
 * this user can read, in a folder of its own. The token is written into
 * it: Claude Code documents `${VAR}` in `.mcp.json` and not in a file
 * given with `--mcp-config`, and a token that failed to expand would be a
 * run that cannot reach Tuff.
 */
export function writeMcpConfig(server, token) {
  const dir = mkdtempSync(join(tmpdir(), 'tuff-runner-'))
  configs.add(dir)
  const file = join(dir, 'mcp.json')
  const config = { mcpServers: { [MCP_NAME]: { type: 'http', url: mcpUrl(server), headers: { Authorization: `Bearer ${token}` } } } }
  writeFileSync(file, `${JSON.stringify(config, null, 2)}\n`, { mode: 0o600, flag: 'wx' })
  return {
    file,
    remove() {
      rmSync(dir, { recursive: true, force: true })
      configs.delete(dir)
    },
  }
}

/**
 * Which CLI a run uses, and why it cannot when it cannot. The claim's
 * `run.agent.cli` when the server sent one — an older server sends none,
 * and the settings file's holds. `found` is what discovery found.
 */
export function chooseCli(run, settings, found = {}) {
  const agent = agentOf(run)
  const name = agent?.cli ?? settings.cli
  if (!RUNS_CLIS.includes(name))
    return { name, agent, cli: null, why: 'cli_missing', said: `${PRODUCT[name] ?? name} is not supported by this runner` }
  const c = found[name]
  if (!c || c.missing) return { name, agent, cli: null, why: 'cli_missing', said: `${PRODUCT[name]} is not on this machine` }
  if (c.outdated) return { name, agent, cli: null, why: TOO_OLD, said: `${PRODUCT[name]} ${c.version} on this machine is too old` }
  return { name, agent, cli: c, why: null, said: null }
}

/**
 * Start a run. `cli` is what discovery took (`{ path, version }`), or null
 * with `missing` saying why it cannot start; `agent` is the claim's
 * checked runtime settings; `call` is the API client. Answers `{ id, stop,
 * done }`, where `done` resolves when the run has been finished on Tuff
 * (or was closed there first).
 */
export function startRun({
  run,
  settings: base,
  cli,
  cliName,
  agent = null,
  missing = null,
  call,
  log,
  timings,
  env = process.env,
  onAuth = () => {},
}) {
  const id = run.id
  const name = label(run)
  /* The run's CLI, which the agent's settings may choose; everything else
     — the preset, the folder, what is sent — is the machine's. */
  const settings = { ...base, cli: cliName ?? base.cli }
  const read = reader(settings.cli === 'codex' ? 'codex' : 'claude', { sendOutput: settings.send_output })
  const started = Date.now()
  let stopped = false
  let closed = false
  let exited = false
  let killTimer = null
  let stderrTail = ''

  let mcp = null
  let spawnError = null
  try {
    if (settings.cli === 'claude' && cli && !missing) mcp = writeMcpConfig(settings.server, settings.token)
  } catch (e) {
    spawnError = e
  }
  const resuming = Boolean(sessionId(run.session_id))
  log(
    `Took ${name}${run.by_name ? ` (${run.reason ?? 'sent'} by ${flat(run.by_name, 40)})` : ''}${resuming ? ', continuing its session' : ''}`,
  )
  /* A run whose CLI cannot start reads nothing of the machine's config
     and builds no command: it ends at once, saying why. */
  const args = missing ? null : prepare()
  function prepare() {
    /* The more folders the Mac app gave, checked again now. */
    const dirs = checkDirs(settings.add_dirs, { dir: settings.dir })
    for (const r of dirs.refused) log(`  Not giving the agent ${r.dir}: ${r.why}`)
    /* The person's own servers that reach this Tuff, cut off for the run;
       under trusted, unless the settings file says `"isolate_mcp": false`,
       every server of theirs, since nothing asks before a tool is used. */
    const all = settings.preset === 'trusted' && settings.isolate_mcp !== false
    let cut = { cut: [], clash: false, policy: undefined }
    try {
      cut = isolation(settings.cli, { dir: settings.dir, server: settings.server, env, home: env.HOME || homedir(), all })
    } catch {}
    const strict = settings.cli === 'claude' && (all || cut.clash)
    if (cut.cut.length && !strict) log(`  Not for this run: ${cut.cut.join(', ')} — it reaches Tuff as you`)
    if (cut.clash && !all) log(`  Your own server is called ${MCP_NAME}; this run loads none of your servers`)
    return argv(settings.cli, {
      prompt: prompt(run, settings.server),
      session: run.session_id,
      preset: settings.preset,
      mcpConfig: mcp?.file,
      server: settings.server,
      cut: cut.cut,
      strict,
      policy: cut.policy,
      model: agent?.model,
      effort: agent?.thinking,
      dirs: dirs.ok,
    })
  }

  if (missing) log(`  ${missing.said}`)

  let child
  try {
    if (!spawnError && !missing)
      child = spawn(cli.path, args, {
        cwd: settings.dir,
        env: childEnv(env, settings.cli, settings.token),
        stdio: ['ignore', 'pipe', 'pipe'],
        detached: process.platform !== 'win32',
        shell: false,
      })
  } catch (e) {
    spawnError = e
  }

  const signal = (sig) => {
    if (!child || exited) return
    try {
      /* The process group: a Bash tool's own children go with it. */
      if (process.platform !== 'win32' && child.pid) process.kill(-child.pid, sig)
      else child.kill(sig)
    } catch {
      try {
        child.kill(sig)
      } catch {}
    }
  }

  function stop(why = 'stopped') {
    if (exited || stopped || closed) return
    if (why === 'closed') closed = true
    else stopped = true
    signal('SIGTERM')
    killTimer = setTimeout(() => signal('SIGKILL'), timings.killAfter)
  }

  let flushing = null
  async function flush(all = false) {
    if (flushing) return flushing
    flushing = (async () => {
      while (!closed) {
        const batch = read.steps.take(50, all)
        if (!batch.length) return
        let res
        try {
          res = await call(`/api/runner/runs/${id}/steps`, { steps: batch })
        } catch (e) {
          read.steps.putBack(batch)
          if (e?.name === 'AuthError') onAuth(e)
          return
        }
        if (res.status === 409) {
          log(`${name} was closed on Tuff — stopping it`)
          stop('closed')
          return
        }
        if (res.status >= 500 || res.status === 429) {
          read.steps.putBack(batch)
          return
        }
        if (res.body?.stop === true) stop('stopped')
        if (!all && batch.length < 50) return
      }
    })().finally(() => {
      flushing = null
    })
    return flushing
  }

  const ticker = setInterval(() => flush(false), timings.flush)

  const done = (async () => {
    let code = null
    if (!spawnError && !missing) {
      const out = createInterface({ input: child.stdout, crlfDelay: Number.POSITIVE_INFINITY })
      out.on('line', (l) => read.line(l))
      child.stderr.setEncoding('utf8')
      child.stderr.on('data', (d) => {
        read.stderr(d)
        stderrTail = (stderrTail + d).slice(-4096)
      })
      code = await new Promise((resolve) => {
        child.on('error', (e) => {
          spawnError = e
          resolve(null)
        })
        child.on('close', (c, sig) => resolve(c ?? (sig ? 128 : null)))
      })
    }
    exited = true
    /* The process is gone, and the file with the agent's token goes with
       it — done, failed or stopped alike. */
    mcp?.remove()
    clearTimeout(killTimer)
    clearInterval(ticker)
    if (flushing) await flushing

    const seen = read.seen
    let outcome = 'done'
    let errorCode = null
    if (stopped) outcome = 'stopped'
    else if (missing) {
      outcome = 'failed'
      errorCode = missing.why
      read.steps.add('error', missing.said)
    } else if (spawnError) {
      outcome = 'failed'
      errorCode = 'cli_not_started'
      read.steps.add('error', `Could not start ${settings.cli}: ${spawnError.code ?? spawnError.message}`)
    } else if (seen.errorCode) {
      outcome = 'failed'
      errorCode = seen.errorCode
    } else {
      const ok = settings.cli === 'claude' ? seen.result && !seen.isError && code === 0 : code === 0 && !seen.failed
      if (!ok) {
        outcome = 'failed'
        errorCode = seen.isError || seen.failed ? 'cli_error' : 'cli_exit'
        if (!seen.result) {
          /* What it said on its standard error carries paths and user
             names: it stays on this terminal, and Tuff is told only how
             it ended. */
          const last = stderrTail
            .split('\n')
            .reverse()
            .find((l) => flat(l))
          if (last) log(`  ${settings.cli}: ${flat(last, 300)}`)
          read.steps.add('error', `${PRODUCT[settings.cli] ?? settings.cli} exited with code ${code}`)
        }
      }
    }

    /* What is left, all of it, before the finish: the server takes steps
       only while the run is running. */
    for (let tries = 0; read.steps.pending && !closed && tries < 5; tries++) {
      await flush(true)
      if (read.steps.pending) await sleep(timings.backoffBase)
    }
    if (closed) return { outcome: 'closed' }

    const body = { outcome }
    const session = sessionId(seen.session)
    if (session) body.session_id = session
    if (errorCode) body.error_code = errorCode
    const model = flat(seen.model, 100)
    if (model) body.model = model
    if (seen.tokens) body.tokens = seen.tokens
    if (seen.cost !== undefined) body.cost_usd = seen.cost

    for (let tries = 0; tries < 4; tries++) {
      try {
        const res = await call(`/api/runner/runs/${id}/finish`, body)
        if (res.status < 500) break
      } catch (e) {
        if (e?.name === 'AuthError') {
          onAuth(e)
          break
        }
      }
      await sleep(timings.backoffBase * 2 ** tries)
    }

    const took = minutes(Date.now() - started)
    if (outcome === 'done') log(`Done ${name} in ${took}`)
    else if (outcome === 'stopped') log(`Stopped ${name} after ${took}`)
    else log(`Failed ${name} after ${took}: ${errorCode}`)
    return body
  })()

  /** At once and without waiting: SIGKILL to the process group, for a runner about to exit. */
  function kill() {
    signal('SIGKILL')
  }

  return {
    id,
    stop,
    kill,
    done,
    get running() {
      return !exited
    },
  }
}
