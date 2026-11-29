/**
 * The Agent Client Protocol (https://agentclientprotocol.com): JSON-RPC
 * 2.0 over the program's standard input and output, one message a line —
 * the way Zed and JetBrains drive an agent. Grok Build (`grok agent
 * stdio`), Cursor (`agent acp`) and Antigravity (`agy acp`) speak it, so
 * one module drives all three. Claude Code and Codex keep the direct
 * launch they have (`run.js`).
 *
 * A run is `initialize`, then `session/new` with the working folder and
 * the agent's Tuff as its one MCP server — `tuff_agent`, over HTTP, its
 * token in a header sent down the pipe and never written anywhere — or,
 * continuing a task, `session/resume` (or `session/load`, whose replay of
 * the old conversation is not shown again); then `session/prompt` with the
 * runner's own prompt. `authenticate` only when the session is refused for
 * want of it, and only with a method that needs nobody at the keyboard.
 *
 * The runner answers every `session/request_permission` itself, as the
 * preset says. Careful: a file read, searched, edited, moved or deleted
 * inside the working folders is allowed, and nothing else — no command, no
 * fetch, no mode change. Trusted: everything. In both, an MCP tool on any
 * server but `tuff_agent` is refused (under trusted, `"isolate_mcp": false`
 * lets the person's own back, never one that reaches this Tuff). It
 * answers once, `allow_once` or `reject_once`, never an "always" that the
 * program could save into the person's own settings.
 *
 * The person's own servers that reach this Tuff are read from every config
 * these programs load — `~/.cursor/mcp.json`, `~/.grok/config.toml`,
 * `~/.claude.json`, and `.cursor/mcp.json`, `.grok/config.toml` and
 * `.mcp.json` in the working folder and above, and Antigravity's own
 * (`mcp.js`). A program that runs an MCP tool other than `tuff_agent`
 * without asking, while one of those exists — or on a server in no
 * config, like Grok Build's own `cursor` — has its run cancelled. Only
 * Grok Build was seen asking before every MCP tool (1.0.92, tried live):
 * Cursor and Antigravity were not, so neither starts while such a server
 * is in its config. A server of the person's called `tuff_agent` stops
 * every run before it starts, as it could stand in for the agent's own.
 *
 * Nothing in this file writes a file.
 */
import { readFileSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, isAbsolute, join, resolve, sep } from 'node:path'
import { flat, MCP_NAME, mcpUrl, modelId, sessionId, thinking } from './fields.js'
import { agyServers, claudeServers, jsonc, parseCodexToml, pointsAt } from './mcp.js'
import { cut, SEARCHED } from './stream.js'

/** The CLIs driven over ACP. Antigravity only when the settings file says `"experimental_agy": "acp"`. */
export const ACP_CLIS = ['grok', 'cursor', 'agy']
export const isAcp = (cli, settings = {}) => ACP_CLIS.includes(cli) && (cli !== 'agy' || settings.experimental_agy === 'acp')

/** Seen asking before every MCP tool it runs, live: the others do not start beside a server of the person's that reaches this Tuff. */
export const ASKS_BEFORE_MCP = new Set(['grok'])

/** The protocol version this client speaks. */
export const PROTOCOL = 1

/**
 * Grok Build's `--reasoning-effort` takes minimal, low, medium, high and
 * xhigh (1.0.92, the effort list `session/new` answers with): `max` is
 * its highest, `xhigh`.
 */
export const ACP_EFFORT = { grok: { low: 'low', medium: 'medium', high: 'high', max: 'xhigh' } }

/**
 * The command line. Every flag is written here; the model is one argument
 * of a checked shape, the effort one of four words. `--no-leader` keeps a
 * run its own process, never attached to a Grok leader somebody else's
 * session shares. Cursor and Antigravity take the model and the effort
 * over the protocol (`session/set_config_option`), not as flags.
 */
export function acpArgv(cli, { model, effort, dirs = [] } = {}) {
  const m = modelId(model)
  if (cli === 'grok') {
    const e = ACP_EFFORT.grok[thinking(effort)] ?? null
    return ['agent', '--no-leader', ...(m ? [`--model=${m}`] : []), ...(e ? [`--reasoning-effort=${e}`] : []), 'stdio']
  }
  if (cli === 'cursor') return ['acp']
  if (cli === 'agy') {
    const more = dirs.filter((d) => typeof d === 'string' && d.startsWith('/') && !/[\0\n\r]/.test(d)).map((d) => `--add-dir=${d}`)
    return ['acp', ...more]
  }
  throw new Error(`unknown ACP CLI ${cli}`)
}

/**
 * The environment, less nothing more than `childEnv` took: for Grok
 * Build, its scan of Claude Code's and Cursor's MCP configs turned off
 * for this process (`GROK_CLAUDE_MCPS_ENABLED`, `GROK_CURSOR_MCPS_ENABLED`,
 * the switches its docs give), since a person's Tuff is often there.
 */
export function acpEnv(cli, env) {
  if (cli === 'grok') return { ...env, GROK_CLAUDE_MCPS_ENABLED: 'false', GROK_CURSOR_MCPS_ENABLED: 'false' }
  return env
}

/** The agent's Tuff, as `session/new` takes an MCP server: HTTP, the token in its header. */
export const tuffServer = (server, token) => ({
  type: 'http',
  name: MCP_NAME,
  url: mcpUrl(server),
  headers: [{ name: 'Authorization', value: `Bearer ${token}` }],
})

/* --------------------------------------------------------- configs read */

const read = (file) => {
  try {
    return readFileSync(file, 'utf8')
  } catch {
    return null
  }
}

function upwards(dir) {
  const out = []
  let d = resolve(dir)
  for (;;) {
    out.push(d)
    const up = dirname(d)
    if (up === d) return out
    d = up
  }
}

const objectOf = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null)

/** Cursor's servers: `~/.cursor/mcp.json` and `.cursor/mcp.json` in each folder and above, JSON with comments. */
export function cursorServers({ dirs, home }) {
  const servers = []
  const unreadable = []
  const user = join(home, '.cursor', 'mcp.json')
  const files = [user]
  for (const d of dirs) for (const up of upwards(d)) if (up !== home) files.push(join(up, '.cursor', 'mcp.json'))
  for (const file of new Set(files)) {
    const t = read(file)
    if (t === null) continue
    const v = jsonc(t)
    if (v === undefined) {
      unreadable.push({ file, text: t })
      continue
    }
    for (const [name, config] of Object.entries(objectOf(objectOf(v)?.mcpServers) ?? {}))
      servers.push({ name, config, source: file === user ? 'user' : 'project' })
  }
  return { servers, unreadable }
}

/** Grok Build's own: `~/.grok/config.toml` (or `$GROK_HOME`'s) and `.grok/config.toml` in each folder and above, `[mcp_servers.*]`. */
export function grokServers({ dirs, home, env = {} }) {
  const servers = []
  const unreadable = []
  const user = join(env.GROK_HOME || join(home, '.grok'), 'config.toml')
  const files = [user]
  for (const d of dirs) for (const up of upwards(d)) if (up !== home) files.push(join(up, '.grok', 'config.toml'))
  for (const file of new Set(files)) {
    const t = read(file)
    if (t === null) continue
    try {
      for (const [name, strings] of parseCodexToml(t).servers)
        servers.push({ name, config: strings, source: file === user ? 'user' : 'project' })
    } catch {
      unreadable.push({ file, text: t })
    }
  }
  return { servers, unreadable }
}

/**
 * Every server of the person's these programs may load, whichever one
 * runs: what one program reads, another often reads too (Grok Build
 * reads Claude Code's and Cursor's), and a server counted that the
 * program does not load costs nothing but care.
 */
export function acpServers({ cli, dir, more = [], home = homedir(), env = {} }) {
  const dirs = [dir, ...more]
  const out = []
  const unreadable = []
  for (const d of dirs) for (const [name, config] of claudeServers({ dir: d, home, env })) out.push({ name, config })
  for (const got of [cursorServers({ dirs, home }), grokServers({ dirs, home, env })]) {
    out.push(...got.servers)
    unreadable.push(...got.unreadable)
  }
  if (cli === 'agy') {
    const got = agyServers({ dir, more, home })
    for (const s of got.servers) for (const name of s.names) out.push({ name, config: s.config })
    unreadable.push(...got.unreadable)
  }
  return { servers: out, unreadable }
}

/**
 * What a run must know before it starts: `ours`, the names of the
 * person's servers that reach this Tuff (with `unknown` when a config
 * that cannot be read names it); `theirs`, the names of the others, found
 * in a config; and `refuse`, why it may not start.
 */
export function acpIsolation({ cli, dir, more = [], server, home = homedir(), env = {} }) {
  const { servers, unreadable } = acpServers({ cli, dir, more, home, env })
  const ours = []
  const theirs = []
  let clash = false
  for (const { name, config } of servers) {
    if (name === MCP_NAME) clash = true
    let reaches = false
    try {
      reaches = pointsAt(config, server)
    } catch {}
    if (name === MCP_NAME) continue
    if (reaches && !ours.includes(name)) ours.push(name)
    else if (!reaches && !theirs.includes(name)) theirs.push(name)
  }
  const unknown = unreadable.some(({ text }) => {
    try {
      return pointsAt(text, server)
    } catch {
      return false
    }
  })
  const refuse = []
  if (clash) refuse.push({ why: 'clash' })
  if (!ASKS_BEFORE_MCP.has(cli) && (ours.length || unknown)) refuse.push({ why: 'unasked', names: ours })
  return { ours, theirs: theirs.filter((n) => !ours.includes(n)), unknown, refuse }
}

/* ---------------------------------------------------------- permissions */

const str = (v) => (typeof v === 'string' && v ? v : null)

/* `server__tool`, as Grok Build names an MCP tool: one `__`, a server name
   that starts with a letter or `_`. */
function split(name) {
  if (typeof name !== 'string') return null
  const m = name.match(/^mcp__([A-Za-z0-9_.-]+?)__(.+)$/)
  if (m) return { server: m[1], tool: m[2] }
  const at = name.indexOf('__')
  if (at <= 0) return null
  const server = name.slice(0, at)
  const tool = name.slice(at + 2)
  if (!/^[A-Za-z_][A-Za-z0-9_-]*$/.test(server) || !/^[A-Za-z0-9_-]+$/.test(tool)) return null
  return { server, tool }
}

/**
 * Whether a tool call is an MCP tool, and on which server: `{ server, tool
 * }`, `server` null when it is one and the server cannot be told — which
 * is refused as any other server is — or null when it is not one. Grok
 * Build calls MCP tools through its `use_tool` (`rawInput.tool_name`,
 * `server__tool`) and says `rawOutput.type: "MCP"` with the server when
 * done; others name the server among the input, or `mcp__server__tool`.
 */
export function mcpTarget(tc) {
  if (!tc || typeof tc !== 'object') return null
  const raw = objectOf(tc.rawInput) ?? {}
  const out = objectOf(tc.rawOutput)
  const x = objectOf(objectOf(tc._meta)?.['x.ai/tool'])
  if (out?.type === 'MCP') return { server: str(out.server_name), tool: str(out.tool_name) }
  if (x?.name === 'use_tool' || x?.kind === 'use_tool' || tc.title === 'use_tool' || raw.variant === 'UseTool') {
    return split(str(raw.tool_name)) ?? split(str(tc.title)) ?? { server: null, tool: null }
  }
  const server = str(raw.server) ?? str(raw.serverName) ?? str(raw.server_name) ?? str(raw.ServerName) ?? str(raw.mcp_server)
  if (server) return { server, tool: str(raw.tool) ?? str(raw.toolName) ?? str(raw.tool_name) ?? str(raw.ToolName) }
  const claude = str(objectOf(objectOf(tc._meta)?.claudeCode)?.toolName)
  if (claude?.startsWith('mcp__')) return split(claude)
  if (typeof tc.title === 'string' && (tc.title.startsWith('mcp__') || !tc.kind || tc.kind === 'other')) return split(tc.title.trim())
  return null
}

const PATH_KEYS = [
  'path',
  'file_path',
  'filePath',
  'abs_path',
  'absolute_path',
  'target_file',
  'destination',
  'source',
  'new_path',
  'old_path',
  'notebook_path',
]

/** Every path a tool call names: its `locations`, and the input's own path fields. */
export function pathsOf(tc) {
  const out = []
  for (const l of Array.isArray(tc?.locations) ? tc.locations : []) if (typeof l?.path === 'string') out.push(l.path)
  const raw = objectOf(tc?.rawInput) ?? {}
  for (const k of PATH_KEYS) if (typeof raw[k] === 'string') out.push(raw[k])
  if (Array.isArray(raw.paths)) for (const p of raw.paths) if (typeof p === 'string') out.push(p)
  return out
}

/* A path as it is on disk: the deepest part that exists, through its links, and the rest after it. */
function real(p) {
  let head = p
  const rest = []
  for (;;) {
    try {
      return join(realpathSync(head), ...rest.reverse())
    } catch {
      const up = dirname(head)
      if (up === head) return p
      rest.push(basename(head))
      head = up
    }
  }
}

/** Whether `p` (relative to `base`) is inside one of `roots`, links followed. */
export function inside(p, roots, base) {
  if (typeof p !== 'string' || !p || /[\0]/.test(p)) return false
  const abs = real(isAbsolute(p) ? resolve(p) : resolve(base, p))
  return roots.some((r) => abs === r || abs.startsWith(r.endsWith(sep) ? r : r + sep))
}

const MUTATES = new Set(['edit', 'delete', 'move'])
const LOOKS = new Set(['read', 'search'])

/**
 * The answer to one permission request: `{ allow, why }`. `roots` are the
 * working folder and the more folders, real paths; `ours` the person's
 * servers that reach this Tuff; `theirs` their other servers, found in a
 * config; `isolate` whether, under trusted, those stay off. A server in
 * no config is never theirs: Grok Build 1.0.92 brings one of its own,
 * `cursor`, that reaches the servers of the person's Cursor account —
 * their Tuff among them, seen live — and is in no file.
 */
export function decide(tc, { preset = 'careful', roots = [], base, ours = [], theirs = [], isolate = true } = {}) {
  const t = mcpTarget(tc)
  if (t) {
    if (t.server === MCP_NAME) return { allow: true, why: 'tuff' }
    if (preset === 'trusted' && !isolate && t.server && theirs.includes(t.server) && !ours.includes(t.server))
      return { allow: true, why: 'theirs' }
    return { allow: false, why: 'mcp' }
  }
  if (preset === 'trusted') return { allow: true, why: 'trusted' }
  const kind = typeof tc?.kind === 'string' ? tc.kind.toLowerCase() : 'other'
  if (kind === 'think') return { allow: true, why: 'think' }
  const paths = pathsOf(tc)
  const within = paths.every((p) => inside(p, roots, base ?? roots[0]))
  if (LOOKS.has(kind)) return within ? { allow: true, why: 'look' } : { allow: false, why: 'outside' }
  if (MUTATES.has(kind))
    return paths.length && within ? { allow: true, why: 'edit' } : { allow: false, why: paths.length ? 'outside' : 'no_path' }
  return { allow: false, why: kind === 'execute' ? 'command' : kind }
}

/** The option that says so, once: `allow_once` or `reject_once`, never one that is saved. */
export function answer(options, allow) {
  const list = Array.isArray(options) ? options : []
  const want = allow ? 'allow_once' : 'reject_once'
  const o = list.find((x) => x?.kind === want && typeof x.optionId === 'string')
  if (o) return { outcome: { outcome: 'selected', optionId: o.optionId } }
  /* No way to allow once is no allowing; no way to refuse once ends the turn. */
  if (allow) return answer(list, false)
  return { outcome: { outcome: 'cancelled' } }
}

/* ------------------------------------------------------------- JSON-RPC */

export const LINE_MAX = 16 << 20

/**
 * JSON-RPC 2.0 over a child's pipes, one message a line. `request`
 * answers the result or throws `{ code, message }`; requests from the
 * agent go to `onRequest`, which answers a result or throws; notifications
 * to `onNotify`. When the pipe closes, every pending request fails.
 */
export function rpc({ input, output, onRequest = async () => ({}), onNotify = () => {}, onBad = () => {} }) {
  let next = 0
  const pending = new Map()
  let buf = ''
  let closed = false
  const send = (m) => {
    if (closed || input.destroyed) return
    try {
      input.write(`${JSON.stringify(m)}\n`)
    } catch {}
  }
  const fail = (why) => {
    if (closed) return
    closed = true
    for (const { reject } of pending.values()) reject(why)
    pending.clear()
  }
  async function handle(m) {
    if (!m || typeof m !== 'object' || m.jsonrpc !== '2.0') return onBad()
    const isCall = typeof m.method === 'string'
    if (!isCall && m.id !== undefined && m.id !== null) {
      const p = pending.get(m.id)
      if (!p) return
      pending.delete(m.id)
      if (m.error)
        p.reject({ code: m.error.code, message: typeof m.error.message === 'string' ? m.error.message : 'error', data: m.error.data })
      else p.resolve(m.result ?? null)
      return
    }
    if (!isCall) return onBad()
    if (m.id === undefined || m.id === null) return onNotify(m.method, m.params ?? {})
    try {
      const result = await onRequest(m.method, m.params ?? {})
      send({ jsonrpc: '2.0', id: m.id, result: result ?? null })
    } catch (e) {
      send({ jsonrpc: '2.0', id: m.id, error: { code: e?.code ?? -32603, message: e?.message ?? 'error' } })
    }
  }
  output.setEncoding?.('utf8')
  output.on('data', (d) => {
    buf += d
    if (buf.length > LINE_MAX && buf.indexOf('\n') < 0) {
      buf = ''
      onBad()
      return
    }
    let i
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim()
      buf = buf.slice(i + 1)
      if (!line) continue
      let m
      try {
        m = JSON.parse(line)
      } catch {
        onBad()
        continue
      }
      handle(m)
    }
  })
  output.on('end', () => fail({ code: 'closed', message: 'The program closed its output' }))
  output.on('close', () => fail({ code: 'closed', message: 'The program closed its output' }))
  return {
    request(method, params, { timeoutMs } = {}) {
      if (closed) return Promise.reject({ code: 'closed', message: 'The program closed its output' })
      const id = ++next
      return new Promise((res, rej) => {
        let timer = null
        const done = (f) => (v) => {
          clearTimeout(timer)
          f(v)
        }
        pending.set(id, { resolve: done(res), reject: done(rej) })
        if (timeoutMs) {
          timer = setTimeout(() => {
            pending.delete(id)
            rej({ code: 'timeout', message: `No answer to ${method} in ${Math.round(timeoutMs / 1000)} s` })
          }, timeoutMs)
        }
        send({ jsonrpc: '2.0', id, method, params })
      })
    },
    notify(method, params) {
      send({ jsonrpc: '2.0', method, params })
    },
    close: () => fail({ code: 'closed', message: 'closed' }),
    get closed() {
      return closed
    },
  }
}

/* ----------------------------------------------------------------- a run */

const KIND_WORD = {
  read: 'Read',
  edit: 'Edit',
  delete: 'Delete',
  move: 'Move',
  search: 'Search',
  execute: 'Shell',
  think: 'Think',
  fetch: 'Fetch',
  switch_mode: 'Mode',
}

/**
 * A tool's step title: an MCP tool as `mcp__<server>__<tool>`, as the
 * other CLIs' are; anything else by its kind or the program's own label
 * for it — never the call's own title, which carries the command it runs
 * or the path it opens.
 */
export function toolTitle(tc) {
  const t = mcpTarget(tc)
  if (t) return `mcp__${flat(t.server, 40) ?? 'server'}__${flat(t.tool, 60) ?? 'tool'}`
  const x = objectOf(objectOf(tc?._meta)?.['x.ai/tool'])
  const label = flat(x?.label, 60)
  if (label) return label
  const kind = typeof tc?.kind === 'string' ? tc.kind.toLowerCase() : null
  return KIND_WORD[kind] ?? flat(x?.name, 60) ?? 'Tool'
}

/** A tool's output as text: its content blocks' text, or what it said it returned. */
function outputOf(tc) {
  const parts = []
  for (const c of Array.isArray(tc?.content) ? tc.content : []) {
    if (c?.type === 'content' && c.content?.type === 'text' && typeof c.content.text === 'string') parts.push(c.content.text)
    else if (c?.type === 'diff' && typeof c.newText === 'string') parts.push(c.newText)
  }
  if (parts.length) return parts.join('\n')
  const out = objectOf(tc?.rawOutput)
  if (!out) return typeof tc?.rawOutput === 'string' ? tc.rawOutput : undefined
  const o = out.output
  if (typeof o === 'string') return o
  if (o && typeof o === 'object') return typeof o.OkayOutput === 'string' ? o.OkayOutput : JSON.stringify(o)
  return typeof out.content === 'string' ? out.content : undefined
}

const num = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : undefined)

/**
 * Tokens from what the program reports: ACP's `usage` on the prompt's
 * answer, or Grok Build's in its `_meta`. Input is said without what was
 * read from the cache, as Claude Code says it — Grok counts the cached
 * part in its input. Grok's cost is in ticks of 1e-10 dollars (xAI's
 * `cost_in_usd_ticks`).
 */
export function spendOf(result) {
  const u = objectOf(result?.usage) ?? objectOf(objectOf(result?._meta)?.usage)
  if (!u) return null
  const input = num(u.inputTokens) ?? num(u.input_tokens)
  const output = num(u.outputTokens) ?? num(u.output_tokens)
  if (input === undefined && output === undefined) return null
  const cacheRead = num(u.cachedReadTokens) ?? num(u.cacheReadTokens) ?? num(u.cache_read_input_tokens)
  const cacheWrite = num(u.cachedWriteTokens) ?? num(u.cacheCreationTokens) ?? num(u.cache_creation_input_tokens)
  const tokens = {
    input: Math.max(0, (input ?? 0) - (cacheRead ?? 0)),
    output: output ?? 0,
    ...(cacheRead !== undefined ? { cache_read: cacheRead } : {}),
    ...(cacheWrite ? { cache_write: cacheWrite } : {}),
  }
  const ticks = num(u.costUsdTicks)
  return { tokens, cost: ticks !== undefined ? ticks / 1e10 : undefined }
}

const add = (a, b) => {
  if (!a) return b
  const out = { input: a.input + b.input, output: a.output + b.output }
  if (a.cache_read !== undefined || b.cache_read !== undefined) out.cache_read = (a.cache_read ?? 0) + (b.cache_read ?? 0)
  if (a.cache_write !== undefined || b.cache_write !== undefined) out.cache_write = (a.cache_write ?? 0) + (b.cache_write ?? 0)
  return out
}

/* Authentication that needs nobody at the keyboard: Grok's own signed-in
   token, Cursor's with a key in its environment. Anything that opens a
   browser is never chosen. */
function authMethod(cli, methods, env) {
  const ids = (Array.isArray(methods) ? methods : []).map((m) => m?.id).filter((x) => typeof x === 'string')
  if (cli === 'grok' && ids.includes('cached_token')) return 'cached_token'
  if (cli === 'cursor' && ids.includes('cursor_login') && (env.CURSOR_API_KEY || env.CURSOR_AUTH_TOKEN)) return 'cursor_login'
  return null
}

export const AUTH_REQUIRED = -32000

/**
 * Drive one run over a started child. `read` is the run's reader
 * (`stream.js`): its `steps`, `seen` and `say`. Answers `{ done, cancel,
 * close }`; `done` resolves when the prompt's turn is over — or failed, or
 * the program went — with `{ cancelled }` set to the error code when the
 * runner cancelled it (a tool run without asking).
 */
export function driveAcp({
  child,
  cli,
  read,
  product,
  prompt: text,
  session,
  server,
  token,
  cwd,
  more = [],
  preset = 'careful',
  isolate = true,
  ours = [],
  theirs = [],
  unknown = false,
  model,
  effort,
  env = {},
  log = () => {},
  startMs = 120000,
}) {
  const { steps, seen, say } = read
  const roots = [cwd, ...more].map((d) => {
    try {
      return realpathSync(d)
    } catch {
      return resolve(d)
    }
  })
  const policy = { preset, roots, base: roots[0], ours, theirs, isolate }
  const calls = new Map()
  const allowed = new Set()
  let sid = null
  let replaying = false
  let cancelled = null

  /* What the model is writing, gathered chunk by chunk until something else comes. */
  let message = null
  let thought = null
  const flushThought = () => {
    if (thought?.trim()) say.thought(thought)
    thought = null
  }
  const flushMessage = () => {
    if (message?.trim()) say.text(message)
    message = null
  }
  const flushAll = () => {
    flushThought()
    flushMessage()
  }
  /* Held to what is searched and sent: past it a long answer is cut anyway. */
  const gather = (have, chunk) => {
    const h = have ?? ''
    return h.length > SEARCHED ? h : cut(h + chunk, SEARCHED + 1)
  }

  let rpcClient
  let finish
  const done = new Promise((r) => {
    finish = r
  })

  function cancelRun(code, said) {
    if (cancelled) return
    cancelled = code
    flushAll()
    say.settle(false)
    seen.errorCode = code
    steps.add('error', said)
    log(`  ${said}`)
    if (sid) rpcClient?.notify('session/cancel', { sessionId: sid })
    finish({ cancelled: code })
  }

  /* A tool call the runner never allowed, that ran: an MCP tool on
     another server, beside a server of the person's that reaches this
     Tuff — or on a server in no config, whose reach cannot be known. */
  function watch(id, tc, status) {
    const t = mcpTarget(tc)
    if (!t || t.server === MCP_NAME || allowed.has(id)) return
    const ran = status === 'in_progress' || status === 'completed' || objectOf(tc.rawOutput)?.type === 'MCP'
    if (!ran) return
    if (ours.length || unknown || !t.server || !theirs.includes(t.server))
      cancelRun(
        'acp_unasked_mcp',
        `${product} ran an MCP tool without asking, and it could reach this Tuff as you, so the run was stopped.`,
      )
  }

  function onUpdate(params) {
    if (replaying || cancelled) return
    if (sid && params?.sessionId && params.sessionId !== sid) return
    const u = objectOf(params?.update)
    if (!u) return
    switch (u.sessionUpdate) {
      case 'agent_message_chunk': {
        if (thought !== null) flushThought()
        if (u.content?.type === 'text' && typeof u.content.text === 'string') message = gather(message, u.content.text)
        return
      }
      case 'agent_thought_chunk': {
        if (message !== null) flushMessage()
        if (u.content?.type === 'text' && typeof u.content.text === 'string') thought = gather(thought, u.content.text)
        return
      }
      case 'tool_call':
      case 'tool_call_update': {
        const id = typeof u.toolCallId === 'string' ? u.toolCallId : null
        if (!id) return
        flushAll()
        const before = calls.get(id)
        const tc = { ...(before ?? {}), ...u }
        if (calls.size > 4096 && !before) calls.delete(calls.keys().next().value)
        calls.set(id, tc)
        if (!before) {
          say.settle(false)
          steps.add('tool', toolTitle(tc), undefined, say.toolId(id))
        }
        const status = typeof tc.status === 'string' ? tc.status : null
        watch(id, tc, status)
        if (status === 'completed' || status === 'failed') {
          if (!tc.reported) {
            tc.reported = true
            say.output(id, outputOf(tc))
          }
        }
        return
      }
      case 'plan': {
        flushAll()
        const entries = (Array.isArray(u.entries) ? u.entries : []).filter((e) => typeof e?.content === 'string')
        if (!entries.length) return
        say.settle(false)
        steps.add(
          'thought',
          entries.length === 1 ? 'Plan — 1 step' : `Plan — ${entries.length} steps`,
          say.full() ? entries.map((e) => `- ${e.content}`).join('\n') : undefined,
        )
        return
      }
      case 'usage_update': {
        const c = objectOf(u.cost)
        if (c && c.currency === 'USD' && num(c.amount) !== undefined) seen.cost = c.amount
        return
      }
      default:
    }
  }

  /* Grok Build says, beside ACP, whether a session runs without asking; under careful that ends it. */
  function onGrok(method, params) {
    if (method !== '_x.ai/sessions/changed' || preset === 'trusted' || !sid) return
    for (const s of Array.isArray(params?.upserted) ? params.upserted : [])
      if (s?.sessionId === sid && s.yolo === true)
        cancelRun('acp_unasked', `${product} turned on running tools without asking, which careful does not allow, so the run was stopped.`)
  }

  async function onRequest(method, params) {
    if (method === 'session/request_permission') {
      const tc = objectOf(params?.toolCall) ?? {}
      const id = typeof tc.toolCallId === 'string' ? tc.toolCallId : null
      const merged = id ? { ...(calls.get(id) ?? {}), ...tc } : tc
      if (cancelled) return { outcome: { outcome: 'cancelled' } }
      const d = decide(merged, policy)
      const a = answer(params?.options, d.allow)
      if (id && a.outcome.outcome === 'selected' && d.allow) allowed.add(id)
      if (!d.allow) log(`  Refused ${toolTitle(merged)} (${d.why})`)
      return a
    }
    /* Nothing else was offered (no files, no terminal): the program does those itself. */
    throw { code: -32601, message: 'Not supported by this client' }
  }

  rpcClient = rpc({
    input: child.stdin,
    output: child.stdout,
    onRequest,
    onNotify: (method, params) => {
      if (method === 'session/update') onUpdate(params)
      else onGrok(method, params)
    },
  })

  const failWith = (said, code = 'cli_error') => {
    if (cancelled) return
    flushAll()
    say.settle(false)
    seen.result = true
    seen.isError = true
    if (code !== 'cli_error') seen.errorCode = code
    steps.add('error', said)
  }
  const why = (e) => flat(typeof e?.message === 'string' ? e.message.split('\n')[0] : '', 160) ?? 'no reason given'

  ;(async () => {
    const t = { timeoutMs: startMs }
    let init
    try {
      init = await rpcClient.request(
        'initialize',
        {
          protocolVersion: PROTOCOL,
          clientCapabilities: { fs: { readTextFile: false, writeTextFile: false }, terminal: false },
          clientInfo: { name: 'tuff-runner', version: '1' },
        },
        t,
      )
    } catch (e) {
      if (e?.code !== 'closed') failWith(`${product} did not start: ${why(e)}`)
      return finish({})
    }
    const caps = objectOf(init?.agentCapabilities) ?? {}
    if (objectOf(caps.mcpCapabilities)?.http !== true) {
      failWith(`${product} cannot reach an MCP server over HTTP here, so the run cannot reach Tuff as the agent.`, 'acp_no_http')
      return finish({})
    }
    const servers = [tuffServer(server, token)]
    /* Grok Build: asking stays on for the session, whatever its config's default. */
    const meta = cli === 'grok' ? { _meta: { yoloMode: false, autoMode: false } } : {}
    const extra = more.length ? { additionalDirectories: more } : {}
    const resumeId = sessionId(session)
    const canResume = Boolean(objectOf(objectOf(caps.sessionCapabilities)?.resume))
    const canLoad = caps.loadSession === true

    async function open() {
      if (resumeId && canResume) {
        await rpcClient.request('session/resume', { sessionId: resumeId, cwd, mcpServers: servers, ...extra, ...meta }, t)
        return { sessionId: resumeId }
      }
      if (resumeId && canLoad) {
        /* Its replay of the old conversation is not shown again. */
        replaying = true
        try {
          const r = await rpcClient.request('session/load', { sessionId: resumeId, cwd, mcpServers: servers, ...extra, ...meta }, t)
          return { ...objectOf(r), sessionId: resumeId }
        } finally {
          replaying = false
        }
      }
      if (resumeId) log(`  ${product} cannot continue a session over ACP; starting a new one`)
      return rpcClient.request('session/new', { cwd, mcpServers: servers, ...extra, ...meta }, t)
    }

    let opened
    try {
      opened = await open()
    } catch (e) {
      if (e?.code === AUTH_REQUIRED) {
        const method = authMethod(cli, init?.authMethods, env)
        if (!method) {
          failWith(`${product} is not signed in on this machine. Sign in to it once in a terminal, then try again.`, 'cli_not_signed_in')
          return finish({})
        }
        try {
          await rpcClient.request('authenticate', { methodId: method }, t)
          opened = await open()
        } catch (e2) {
          if (e2?.code !== 'closed') failWith(`${product} could not sign in: ${why(e2)}`, 'cli_not_signed_in')
          return finish({})
        }
      } else {
        if (e?.code !== 'closed') failWith(`${product} did not open a session: ${why(e)}`)
        return finish({})
      }
    }
    sid = typeof opened?.sessionId === 'string' ? opened.sessionId : null
    if (!sid) {
      failWith(`${product} answered without a session`)
      return finish({})
    }
    seen.session = sessionId(sid) ?? seen.session
    const models = objectOf(opened?.models)
    if (typeof models?.currentModelId === 'string') seen.model = models.currentModelId

    /* Cursor and Antigravity: the model and the effort over the protocol, each only when the session offers it. */
    if (cli !== 'grok') await tune(opened, models)

    if (cancelled) return
    let result
    try {
      result = await rpcClient.request('session/prompt', { sessionId: sid, prompt: [{ type: 'text', text }] })
    } catch (e) {
      if (!cancelled && e?.code !== 'closed') failWith(`${product} failed: ${why(e)}`)
      return finish({})
    }
    if (cancelled) return
    flushAll()
    const stop = typeof result?.stopReason === 'string' ? result.stopReason : null
    const spend = spendOf(result)
    if (spend) {
      seen.tokens = add(seen.tokens, spend.tokens)
      if (spend.cost !== undefined) seen.cost = (seen.cost ?? 0) + spend.cost
    }
    const m = objectOf(result?._meta)?.modelId
    if (typeof m === 'string') seen.model = m
    seen.result = true
    seen.isError = stop !== 'end_turn'
    say.settle(!seen.isError)
    if (seen.isError) steps.add('error', stop ? `Ended: ${flat(stop, 40)}` : 'Ended without a reason')
    finish({})
  })()

  async function tune(opened, models) {
    const options = Array.isArray(opened?.configOptions) ? opened.configOptions : []
    const valuesOf = (o) =>
      (Array.isArray(o?.options) ? o.options : [])
        .flatMap((x) => (Array.isArray(x?.options) ? x.options : [x]))
        .map((x) => x?.value ?? x?.id)
        .filter((v) => typeof v === 'string')
    const m = modelId(model)
    if (m) {
      const opt = options.find((o) => o?.id === 'model' || o?.category === 'model')
      try {
        if (opt && (valuesOf(opt).length === 0 || valuesOf(opt).includes(m))) {
          await rpcClient.request('session/set_config_option', { sessionId: sid, configId: opt.id, value: m }, { timeoutMs: startMs })
          seen.model = m
        } else if (Array.isArray(models?.availableModels) && models.availableModels.some((x) => x?.modelId === m)) {
          await rpcClient.request('session/set_model', { sessionId: sid, modelId: m }, { timeoutMs: startMs })
          seen.model = m
        } else log(`  ${product} does not offer the model ${m} here; its own default holds`)
      } catch (e) {
        log(`  ${product} would not take the model ${m}: ${why(e)}`)
      }
    }
    const e = thinking(effort)
    if (e) {
      const opt = options.find((o) => o?.category === 'thought_level' || o?.id === 'reasoning_effort' || o?.id === 'effort')
      const values = opt ? valuesOf(opt) : []
      const v = [e, ...(e === 'max' ? ['xhigh'] : [])].find((x) => values.includes(x))
      if (opt && v) {
        try {
          await rpcClient.request('session/set_config_option', { sessionId: sid, configId: opt.id, value: v }, { timeoutMs: startMs })
        } catch (err) {
          log(`  ${product} would not take the thinking ${e}: ${why(err)}`)
        }
      }
    }
  }

  return {
    done,
    /** Ask the program to end the turn; the process is ended after this regardless. */
    cancel() {
      if (sid) rpcClient.notify('session/cancel', { sessionId: sid })
    },
    close: () => rpcClient.close(),
  }
}
