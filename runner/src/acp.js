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
 * inside the working folders is allowed — never an edit of an agent's own
 * config or of git's (`PROTECTED_DIRS`) — and nothing else: no command, no
 * fetch, no mode change, no subagent, no scheduled task. Trusted:
 * everything but a scheduled task. In both, an MCP tool on any server but
 * `tuff_agent` is refused (under trusted, `"isolate_mcp": false` lets the
 * person's own back, never one that reaches this Tuff). It answers once,
 * `allow_once` or `reject_once`, never an "always" that the program could
 * save into the person's own settings.
 *
 * Grok Build runs some tools without asking — its read-only ones, and
 * whatever its own settings, Claude Code's or a saved "always allow" let
 * through — so it is also given the same rules as its own `--deny` flags,
 * which beat every allow it has, and every tool call it reports running
 * that the runner did not allow is judged by the same rules: one that
 * fails them ends the run and the process at once.
 *
 * The person's own servers that reach this Tuff are read from every config
 * these programs load — `~/.cursor/mcp.json`, `~/.grok/config.toml`,
 * `~/.claude.json`, Claude Code's plugins, and `.cursor/mcp.json`,
 * `.grok/config.toml` and `.mcp.json` in the working folder and above, and
 * Antigravity's own (`mcp.js`). A program that runs an MCP tool other than
 * `tuff_agent` without asking, while one of those exists — or on a server
 * in no config, like Grok Build's own `cursor` — has its run cancelled.
 * Only Grok Build was seen asking before every MCP tool (1.0.92, tried
 * live): Cursor and Antigravity were not, so neither starts while such a
 * server is in its config. A server of the person's whose name starts
 * `tuff_agent` stops every run before it starts, as it could stand in for
 * the agent's own.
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
 * Folders and files careful never lets a tool change, wherever they are
 * inside the working folders: the agents' own config — a hook or an MCP
 * server written there runs the next time an agent starts, outside any
 * run — git's internals (a hook again), the editor's tasks and husky's
 * hooks, an `.mcp.json` and an `.envrc`.
 */
export const PROTECTED_DIRS = ['.grok', '.claude', '.cursor', '.codex', '.gemini', '.agents', '.git', '.vscode', '.husky']
export const PROTECTED_FILES = ['.mcp.json', '.envrc']

/** Grok Build's built-in MCP server that reaches the person's Cursor account — their Tuff there among it, seen live. */
export const GROK_CURSOR = 'cursor'

/* A name that can stand in an `MCPTool(<name>__*)` rule as itself: no glob character, nothing that ends the rule. */
const RULE_NAME = /^[A-Za-z0-9_.-]{1,100}$/
/* A folder that can start an `Edit(<folder>/**…)` rule as itself: no glob character, no comma or bracket that would end the rule. */
const RULE_PATH = /^\/[^*?[\]{}(),\0\t\n\r\\]*$/

const realOr = (d) => {
  try {
    return realpathSync(d)
  } catch {
    return resolve(d)
  }
}

/**
 * Grok Build's own deny rules for a run (`--deny`, which beat every allow
 * rule, saved grant and mode it has — its guide, "Permissions and
 * safety"): its `cursor` server and every server of the person's that
 * reaches this Tuff, always; under careful, or trusted with `isolate_mcp`
 * on, every other server of theirs too; and under careful, commands, fetches
 * and web searches, and edits of `PROTECTED_DIRS` and `PROTECTED_FILES` in
 * each working folder. `skipped` are the server names no rule can hold
 * (the permission answers still refuse their tools).
 */
export function grokDenies({ preset = 'careful', isolate = true, ours = [], theirs = [], roots = [] } = {}) {
  const careful = preset !== 'trusted'
  const deny = careful ? ['Bash', 'WebFetch', 'WebSearch'] : []
  const skipped = []
  const names = new Set([GROK_CURSOR, ...ours, ...(careful || isolate ? theirs : [])])
  for (const n of names) {
    if (typeof n !== 'string' || n === MCP_NAME) continue
    if (RULE_NAME.test(n)) deny.push(`MCPTool(${n}__*)`)
    else skipped.push(n)
  }
  if (careful) {
    for (const root of new Set(roots.flatMap((r) => [r, realOr(r)]))) {
      if (!RULE_PATH.test(root)) continue
      const r = root.endsWith('/') ? root.slice(0, -1) : root
      for (const d of PROTECTED_DIRS) deny.push(`Edit(${r}/**/${d}/**)`)
      for (const f of PROTECTED_FILES) deny.push(`Edit(${r}/**/${f})`)
    }
  }
  return { deny, skipped }
}

/**
 * The command line. Every flag is written here; the model is one argument
 * of a checked shape, the effort one of four words. `--no-leader` keeps a
 * run its own process, never attached to a Grok leader somebody else's
 * session shares. Grok Build's own rules go before `agent` — they are
 * `grok`'s flags, which `grok agent stdio` takes (1.0.92: its sandbox was
 * seen holding; a command still came to be asked about, so the runner's
 * own answers stay the rule):
 * asking on (`--permission-mode default`, whatever its config's default),
 * the deny rules above, and under careful no subagents and the
 * `workspace` sandbox — writes to the working folder, temporary folders
 * and `~/.grok` only, by the kernel — unless more folders were given,
 * which that sandbox would refuse to write. Cursor and Antigravity take the
 * model and the effort over the protocol (`session/set_config_option`),
 * not as flags.
 */
export function acpArgv(cli, { model, effort, dirs = [], cwd, preset = 'careful', isolate = true, ours = [], theirs = [] } = {}) {
  const m = modelId(model)
  if (cli === 'grok') {
    const e = ACP_EFFORT.grok[thinking(effort)] ?? null
    const careful = preset !== 'trusted'
    const roots = [cwd, ...dirs].filter((d) => typeof d === 'string' && d.startsWith('/'))
    const { deny } = grokDenies({ preset, isolate, ours, theirs, roots })
    return [
      '--permission-mode=default',
      ...deny.map((r) => `--deny=${r}`),
      ...(careful ? ['--no-subagents'] : []),
      ...(careful && !dirs.length ? ['--sandbox=workspace'] : []),
      'agent',
      '--no-leader',
      ...(m ? [`--model=${m}`] : []),
      ...(e ? [`--reasoning-effort=${e}`] : []),
      'stdio',
    ]
  }
  if (cli === 'cursor') return ['acp']
  if (cli === 'agy') {
    const more = dirs.filter((d) => typeof d === 'string' && d.startsWith('/') && !/[\0\n\r]/.test(d)).map((d) => `--add-dir=${d}`)
    return ['acp', ...more]
  }
  throw new Error(`unknown ACP CLI ${cli}`)
}

/* What each program keeps of its own variables: what signing in needs, nothing that sets its rules. */
const KEEP = { grok: ['GROK_AUTH_PATH', 'GROK_HOME'], cursor: ['CURSOR_API_KEY'], agy: [] }

/**
 * The environment, less what `childEnv` took and every inherited
 * `GROK_*` and `CURSOR_*` variable — they can set either program's mode,
 * sandbox, config overlay and MCP servers — but what signing in needs:
 * Grok Build's `GROK_AUTH_PATH` and `GROK_HOME` (where its sign-in and
 * config live, which the runner reads too), Cursor's `CURSOR_API_KEY`.
 * Grok Build is then told to load no Claude Code or Cursor servers
 * (`GROK_CLAUDE_MCPS_ENABLED`, `GROK_CURSOR_MCPS_ENABLED`), since a
 * person's Tuff is often there, and no servers or gateway tools its
 * account manages (`GROK_MANAGED_MCPS_ENABLED`,
 * `GROK_MANAGED_MCP_GATEWAY_TOOLS_ENABLED`) — the switches its guide gives.
 */
export function acpEnv(cli, env) {
  const keep = KEEP[cli] ?? []
  const out = {}
  for (const [k, v] of Object.entries(env)) {
    if (/^(GROK|CURSOR)_/i.test(k) && !keep.includes(k)) continue
    out[k] = v
  }
  if (cli === 'grok')
    Object.assign(out, {
      GROK_CLAUDE_MCPS_ENABLED: 'false',
      GROK_CURSOR_MCPS_ENABLED: 'false',
      GROK_MANAGED_MCPS_ENABLED: 'false',
      GROK_MANAGED_MCP_GATEWAY_TOOLS_ENABLED: 'false',
    })
  return out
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

/**
 * Grok Build's own: `~/.grok/config.toml` (or `$GROK_HOME`'s), the
 * managed copies beside it and in `/etc/grok`, and `.grok/config.toml` in
 * each folder and above, `[mcp_servers.*]`.
 */
export function grokServers({ dirs, home, env = {}, system = '/etc/grok' }) {
  const servers = []
  const unreadable = []
  const g = env.GROK_HOME || join(home, '.grok')
  const user = join(g, 'config.toml')
  const files = [user, join(g, 'managed_config.toml'), join(system, 'managed_config.toml')]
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
 * Claude Code's plugins' servers, which Grok Build loads whatever
 * `GROK_CLAUDE_MCPS_ENABLED` says (seen in `grok inspect`, 1.0.92: a
 * plugin's `figma`): each plugin `~/a file of the hosted service`
 * names, from its folder's `.mcp.json` and `.claude-plugin/plugin.json`. A
 * folder outside `~/.claude/plugins` is not read.
 */
export function claudePluginServers({ home, env = {} }) {
  const servers = []
  const unreadable = []
  const base = join(env.CLAUDE_CONFIG_DIR || join(home, '.claude'), 'plugins')
  const list = read(join(base, 'installed_plugins.json'))
  if (list === null) return { servers, unreadable }
  let v
  try {
    v = JSON.parse(list)
  } catch {
    unreadable.push({ file: join(base, 'installed_plugins.json'), text: list })
    return { servers, unreadable }
  }
  const paths = []
  for (const installs of Object.values(objectOf(objectOf(v)?.plugins) ?? {}))
    for (const i of Array.isArray(installs) ? installs : []) if (typeof i?.installPath === 'string') paths.push(i.installPath)
  for (const p of paths.slice(0, 200)) {
    const dir = resolve(p)
    if (!dir.startsWith(base + sep)) continue
    for (const f of ['.mcp.json', join('.claude-plugin', 'plugin.json')]) {
      const t = read(join(dir, f))
      if (t === null) continue
      const j = jsonc(t)
      if (j === undefined) {
        unreadable.push({ file: join(dir, f), text: t })
        continue
      }
      for (const [name, config] of Object.entries(objectOf(objectOf(j)?.mcpServers) ?? {})) servers.push({ name, config, source: 'plugin' })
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
  for (const got of [cursorServers({ dirs, home }), grokServers({ dirs, home, env }), claudePluginServers({ home, env })]) {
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

/** A name that could be taken for the agent's own server: `tuff_agent`, or one that starts so. */
export const clashes = (name) => typeof name === 'string' && name.toLowerCase().startsWith(MCP_NAME)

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
    if (clashes(name)) {
      clash = true
      continue
    }
    let reaches = false
    try {
      reaches = pointsAt(config, server)
    } catch {}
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
   that starts with a letter or `_`; or `mcp__server__tool`. */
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

const SERVER_KEYS = ['server', 'serverName', 'server_name', 'ServerName', 'mcp_server']
const TOOL_KEYS = ['tool', 'toolName', 'tool_name', 'ToolName']

/**
 * Whether a tool call is an MCP tool, and on which server: `{ server, tool
 * }`, `server` null when it is one and the server cannot be told — which
 * is refused as any other server is — or null when it is not one. Grok
 * Build calls MCP tools through its `use_tool` (`rawInput.tool_name`,
 * `server__tool`) and says `rawOutput.type: "MCP"` with the server when
 * done; others name the server among the input, or `mcp__server__tool`
 * in the title, whatever kind the call says it is. Every place that names
 * a server must name the same one, and a tool whose name starts with `_`
 * is not told (`tuff_agent___x` could be `tuff_agent_`'s `x`).
 */
export function mcpTarget(tc) {
  if (!tc || typeof tc !== 'object') return null
  const raw = objectOf(tc.rawInput) ?? {}
  const out = objectOf(tc.rawOutput)
  const meta = objectOf(tc._meta)
  const x = objectOf(meta?.['x.ai/tool'])
  const claude = str(objectOf(meta?.claudeCode)?.toolName)
  const title = typeof tc.title === 'string' ? tc.title.trim() : null
  const viaUse = x?.name === 'use_tool' || x?.kind === 'use_tool' || title === 'use_tool' || raw.variant === 'UseTool'
  let hint = viaUse || out?.type === 'MCP' || Boolean(claude?.startsWith('mcp__')) || Boolean(title?.startsWith('mcp__'))
  const servers = new Set()
  const tools = new Set()
  const named = (s) => {
    const p = split(s)
    if (!p) return
    servers.add(p.server)
    tools.add(p.tool)
    hint = true
  }
  named(title)
  named(claude)
  const toolName = str(raw.tool_name)
  if (toolName?.includes('__')) named(toolName)
  else if (viaUse && toolName) hint = true
  for (const k of SERVER_KEYS) {
    const s = str(raw[k])
    if (s) {
      servers.add(s)
      hint = true
    }
  }
  if (out?.type === 'MCP') {
    if (str(out.server_name)) servers.add(out.server_name)
    if (str(out.tool_name)) tools.add(out.tool_name)
  }
  if (!hint) return null
  if (!tools.size) for (const k of TOOL_KEYS) if (str(raw[k]) && !str(raw[k]).includes('__')) tools.add(raw[k])
  const tool = tools.size === 1 ? [...tools][0] : null
  if (servers.size !== 1 || tools.size > 1) return { server: null, tool }
  const server = [...servers][0]
  if (tool?.startsWith('_') || server.endsWith('_')) return { server: null, tool }
  return { server, tool }
}

/* Grok Build's tools, by its own name for them (`_meta["x.ai/tool"].name`), which its harness writes and the model cannot. */
const GROK_KIND = {
  read_file: 'read',
  list_dir: 'read',
  grep: 'search',
  search_replace: 'edit',
  write: 'edit',
  run_terminal_command: 'execute',
  monitor: 'execute',
  web_fetch: 'fetch',
  web_search: 'fetch',
}
/* Grok Build's tools that change nothing and reach nothing: finding an MCP tool, its own to-do list, a background task's output. */
const GROK_HARMLESS = new Set([
  'search_tool',
  'todo_write',
  'get_command_or_subagent_output',
  'kill_command_or_subagent',
  'scheduler_list',
  'ask_user_question',
  'enter_plan_mode',
  'exit_plan_mode',
  'send_feedback',
])
/**
 * Tools that start work the run does not hold: a scheduled task, which
 * runs later outside any run, refused under both presets; a subagent, a
 * workflow, a monitor's command, refused under careful. Asking for one
 * ends the run, as running one without asking does.
 */
const ESCAPES = { scheduler_create: 'both', spawn_subagent: 'careful', workflow: 'careful', monitor: 'careful' }

const grokName = (tc) => str(objectOf(objectOf(tc?._meta)?.['x.ai/tool'])?.name)

function escapeOf(tc) {
  for (const n of [grokName(tc), typeof tc?.title === 'string' ? tc.title.trim() : null])
    if (n && Object.hasOwn(ESCAPES, n)) return ESCAPES[n]
  return null
}

/** As many paths as one tool call may name; one that names more is refused. */
export const PATHS_MAX = 64

const PATH_KEYS = [
  'path',
  'file_path',
  'filePath',
  'abs_path',
  'absolute_path',
  'target_file',
  'target_directory',
  'directory',
  'dir',
  'cwd',
  'file',
  'destination',
  'source',
  'new_path',
  'old_path',
  'notebook_path',
]
/* Input fields that hold text, not a place: never read as a path. */
const NOT_PATH = new Set([
  'command',
  'description',
  'query',
  'prompt',
  'content',
  'old_string',
  'new_string',
  'text',
  'pattern',
  'glob',
  'title',
  'variant',
  'type',
  'tool_name',
  'question',
  'reason',
  'message',
  'summary',
  'url',
])
/* A string that looks like a place on disk: starts at the root, the home folder or a dot, or has a separator or a variable in it. Not an address. */
const looksPath = (s) =>
  typeof s === 'string' &&
  s.length > 0 &&
  s.length <= 4096 &&
  !/[\n\r]/.test(s) &&
  !/^[a-z][a-z0-9+.-]*:/i.test(s) &&
  (/^[~/.]/.test(s) || /[/\\$]/.test(s))

/**
 * Every path a tool call names, up to one more than `PATHS_MAX`: its
 * `locations`, the input's own path fields, and any other string in its
 * input that looks like a path.
 */
export function pathsOf(tc) {
  const out = []
  const push = (p) => {
    if (typeof p === 'string' && out.length <= PATHS_MAX) out.push(p)
  }
  for (const l of Array.isArray(tc?.locations) ? tc.locations : []) push(l?.path)
  const raw = objectOf(tc?.rawInput) ?? {}
  for (const k of PATH_KEYS) push(raw[k])
  for (const [k, v] of Object.entries(raw)) {
    if (PATH_KEYS.includes(k) || NOT_PATH.has(k)) continue
    if (looksPath(v)) push(v)
    else if (Array.isArray(v)) for (const p of v) if (k === 'paths' || looksPath(p)) push(p)
  }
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

/**
 * Where `p` (relative to `base`) is: `{ root, rel }` when it is inside one
 * of `roots`, links followed, or null. A path that starts with `~`, holds a
 * `$` or a `..` part is never inside: the program expands the first two
 * after it asks, and a `..` after a link leaves where the link led.
 */
export function placed(p, roots, base) {
  if (typeof p !== 'string' || !p || p.length > 4096 || /[\0\n\r]/.test(p)) return null
  if (p.startsWith('~') || p.includes('$')) return null
  if (p.split(/[\\/]+/).includes('..')) return null
  const abs = real(isAbsolute(p) ? resolve(p) : resolve(base ?? roots[0] ?? '/', p))
  for (const r of roots) {
    const pre = r.endsWith(sep) ? r : r + sep
    if (abs === r) return { root: r, rel: '' }
    if (abs.startsWith(pre)) return { root: r, rel: abs.slice(pre.length) }
  }
  return null
}

/** Whether `p` (relative to `base`) is inside one of `roots`, links followed. */
export const inside = (p, roots, base) => placed(p, roots, base) !== null

/** Whether a path inside a working folder (`rel`, from it) is in `PROTECTED_DIRS` or is one of `PROTECTED_FILES`. */
export function guarded(rel) {
  const parts = rel
    .split(/[\\/]+/)
    .filter(Boolean)
    .map((s) => s.toLowerCase())
  return parts.some((s) => PROTECTED_DIRS.includes(s)) || PROTECTED_FILES.includes(parts.at(-1))
}

const MUTATES = new Set(['edit', 'delete', 'move'])
const LOOKS = new Set(['read', 'search'])

/**
 * The answer to one tool call: `{ allow, why, escape? }`. `roots` are the
 * working folder and the more folders, real paths; `ours` the person's
 * servers that reach this Tuff (`unknown` when an unreadable config may
 * name one); `theirs` their other servers, found in a config; `isolate`
 * whether, under trusted, those stay off. A server in no config is never
 * theirs: Grok Build 1.0.92 brings one of its own, `cursor`, that reaches
 * the servers of the person's Cursor account — their Tuff among them, seen
 * live — and is in no file. Under trusted with `isolate_mcp` off, an MCP
 * call whose server cannot be told follows the same switch, unless a
 * server of theirs reaches this Tuff.
 */
export function decide(tc, { preset = 'careful', roots = [], base, ours = [], theirs = [], isolate = true, unknown = false } = {}) {
  const careful = preset !== 'trusted'
  const esc = escapeOf(tc)
  if (esc === 'both' || (esc && careful)) return { allow: false, why: 'escape', escape: true }
  const t = mcpTarget(tc)
  if (t) {
    if (t.server === MCP_NAME && t.tool) return { allow: true, why: 'tuff' }
    if (!careful && !isolate) {
      if (t.server && theirs.includes(t.server) && !ours.includes(t.server)) return { allow: true, why: 'theirs' }
      if (!t.server && !ours.length && !unknown) return { allow: true, why: 'theirs' }
    }
    return { allow: false, why: 'mcp' }
  }
  const name = grokName(tc)
  if (name && GROK_HARMLESS.has(name)) return { allow: true, why: 'harmless' }
  if (!careful) return { allow: true, why: 'trusted' }
  const kind = (name && GROK_KIND[name]) ?? (typeof tc?.kind === 'string' ? tc.kind.toLowerCase() : 'other')
  let paths = pathsOf(tc)
  if (paths.length > PATHS_MAX) return { allow: false, why: 'too_many' }
  const at = base ?? roots[0]
  if (kind === 'think') return paths.length ? { allow: false, why: 'think' } : { allow: true, why: 'think' }
  if (LOOKS.has(kind)) {
    /* Grok Build's grep searches the working folder when it is given none. */
    if (!paths.length && name === 'grep' && at) paths = [at]
    if (!paths.length) return { allow: false, why: 'no_path' }
    return paths.every((p) => placed(p, roots, at)) ? { allow: true, why: 'look' } : { allow: false, why: 'outside' }
  }
  if (MUTATES.has(kind)) {
    if (!paths.length) return { allow: false, why: 'no_path' }
    for (const p of paths) {
      const w = placed(p, roots, at)
      if (!w) return { allow: false, why: 'outside' }
      if (guarded(w.rel)) return { allow: false, why: 'protected' }
    }
    return { allow: true, why: 'edit' }
  }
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
 * A value as JSON text, whatever the agent sent: at most `depth` levels
 * and `nodes` values deep, a link back to itself written as such, cut to
 * `max` characters — so no message can make it run out of stack or time.
 */
export function safeJson(v, { max = SEARCHED, depth = 24, nodes = 4000 } = {}) {
  let left = nodes
  const seen = new Set()
  const prune = (x, d) => {
    if (--left < 0) return '…'
    if (typeof x === 'string') return x.length > max ? cut(x, max) : x
    if (x === null || typeof x !== 'object')
      return typeof x === 'bigint' || typeof x === 'function' || typeof x === 'symbol' ? String(x) : x
    if (seen.has(x)) return '[cycle]'
    if (d >= depth) return '…'
    seen.add(x)
    let o
    if (Array.isArray(x)) {
      o = []
      for (const y of x) {
        if (left < 0) break
        o.push(prune(y, d + 1))
      }
    } else {
      o = {}
      for (const k of Object.keys(x)) {
        if (left < 0) break
        o[k] = prune(x[k], d + 1)
      }
    }
    seen.delete(x)
    return o
  }
  try {
    const s = JSON.stringify(prune(v, 0))
    return typeof s === 'string' ? cut(s, max) : undefined
  } catch {
    return undefined
  }
}

/**
 * JSON-RPC 2.0 over a child's pipes, one message a line. `request`
 * answers the result or throws `{ code, message }`; requests from the
 * agent go to `onRequest`, which answers a result or throws; notifications
 * to `onNotify`. When the pipe closes, every pending request fails. A line
 * longer than `LINE_MAX` is dropped whole, and nothing one message does —
 * a throw in a handler included — reaches the runner's own process.
 */
export function rpc({ input, output, onRequest = async () => ({}), onNotify = () => {}, onBad = () => {} }) {
  let next = 0
  const pending = new Map()
  let buf = ''
  let scanned = 0
  let skipping = false
  let closed = false
  const bad = () => {
    try {
      onBad()
    } catch {}
  }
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
  async function dispatch(m) {
    if (!m || typeof m !== 'object' || m.jsonrpc !== '2.0') return bad()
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
    if (!isCall) return bad()
    if (m.id === undefined || m.id === null) return onNotify(m.method, m.params ?? {})
    try {
      const result = await onRequest(m.method, m.params ?? {})
      send({ jsonrpc: '2.0', id: m.id, result: result ?? null })
    } catch (e) {
      send({
        jsonrpc: '2.0',
        id: m.id,
        error: { code: Number.isInteger(e?.code) ? e.code : -32603, message: typeof e?.message === 'string' ? e.message : 'error' },
      })
    }
  }
  async function handle(m) {
    try {
      await dispatch(m)
    } catch {
      bad()
    }
  }
  output.setEncoding?.('utf8')
  output.on('data', (d) => {
    buf += d
    let start = 0
    for (;;) {
      const i = buf.indexOf('\n', Math.max(start, scanned))
      if (i < 0) break
      const raw = buf.slice(start, i)
      start = i + 1
      scanned = start
      /* The end of a line already dropped for its length. */
      if (skipping) {
        skipping = false
        continue
      }
      if (raw.length > LINE_MAX) {
        bad()
        continue
      }
      const line = raw.trim()
      if (!line) continue
      let m
      try {
        m = JSON.parse(line)
      } catch {
        bad()
        continue
      }
      handle(m)
    }
    buf = start ? buf.slice(start) : buf
    /* What is left has no line end in it: it is not searched again. */
    scanned = buf.length
    if (buf.length > LINE_MAX) {
      if (!skipping) bad()
      skipping = true
      buf = ''
      scanned = 0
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
  let size = 0
  for (const c of Array.isArray(tc?.content) ? tc.content : []) {
    let t = null
    if (c?.type === 'content' && c.content?.type === 'text' && typeof c.content.text === 'string') t = c.content.text
    else if (c?.type === 'diff' && typeof c.newText === 'string') t = c.newText
    if (t === null) continue
    parts.push(t.length > SEARCHED ? cut(t, SEARCHED) : t)
    size += t.length
    if (size > SEARCHED) break
  }
  if (parts.length) return parts.join('\n')
  const out = objectOf(tc?.rawOutput)
  if (!out) return typeof tc?.rawOutput === 'string' ? tc.rawOutput : undefined
  const o = out.output
  if (typeof o === 'string') return o
  if (o && typeof o === 'object') return typeof o.OkayOutput === 'string' ? o.OkayOutput : safeJson(o)
  return typeof out.content === 'string' ? out.content : undefined
}

const num = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : undefined)
/* A token count as the server takes one: a whole number, no bigger than it can hold. */
const count = (v) => (num(v) === undefined ? undefined : Math.min(Number.MAX_SAFE_INTEGER, Math.round(v)))
/* A cost as the server takes one: dollars, under a hundred million. */
const dollars = (v) => (num(v) === undefined || v >= 1e8 ? undefined : v)

/**
 * Tokens from what the program reports: ACP's `usage` on the prompt's
 * answer, or Grok Build's in its `_meta`. Input is said without what was
 * read from the cache, as Claude Code says it — Grok counts the cached
 * part in its input. Grok's cost is in ticks of 1e-10 dollars (xAI's
 * `cost_in_usd_ticks`). Counts are whole and within what the server keeps.
 */
export function spendOf(result) {
  const u = objectOf(result?.usage) ?? objectOf(objectOf(result?._meta)?.usage)
  if (!u) return null
  const input = count(u.inputTokens) ?? count(u.input_tokens)
  const output = count(u.outputTokens) ?? count(u.output_tokens)
  if (input === undefined && output === undefined) return null
  const cacheRead = count(u.cachedReadTokens) ?? count(u.cacheReadTokens) ?? count(u.cache_read_input_tokens)
  const cacheWrite = count(u.cachedWriteTokens) ?? count(u.cacheCreationTokens) ?? count(u.cache_creation_input_tokens)
  const tokens = {
    input: Math.max(0, (input ?? 0) - (cacheRead ?? 0)),
    output: output ?? 0,
    ...(cacheRead !== undefined ? { cache_read: cacheRead } : {}),
    ...(cacheWrite ? { cache_write: cacheWrite } : {}),
  }
  const ticks = num(u.costUsdTicks)
  return { tokens, cost: ticks !== undefined ? dollars(ticks / 1e10) : undefined }
}

/* Authentication that needs nobody at the keyboard: Grok's own signed-in
   token, Cursor's with a key in its environment. Anything that opens a
   browser is never chosen. */
function authMethod(cli, methods, env) {
  const ids = (Array.isArray(methods) ? methods : []).map((m) => m?.id).filter((x) => typeof x === 'string')
  if (cli === 'grok' && ids.includes('cached_token')) return 'cached_token'
  if (cli === 'cursor' && ids.includes('cursor_login') && env.CURSOR_API_KEY) return 'cursor_login'
  return null
}

export const AUTH_REQUIRED = -32000

/* The run's own words for why it was ended (`seen.errorCode`). */
export const UNASKED = 'acp_unasked'
export const UNASKED_MCP = 'acp_unasked_mcp'
export const ESCAPE = 'acp_escape'
export const OTHER_MCP = 'acp_other_mcp'

/**
 * Drive one run over a started child. `read` is the run's reader
 * (`stream.js`): its `steps`, `seen` and `say`. Answers `{ done, cancel,
 * close }`; `done` resolves when the prompt's turn is over — or failed, or
 * the program went — with `{ cancelled }` set to the error code when the
 * runner cancelled it. `kill` ends the process group at once: a tool run
 * that the rules refuse is not given the moment a cancel would take.
 *
 * Before the prompt goes, Grok Build's report of the MCP servers it
 * connected (`_x.ai/mcp/server_status`, which comes after `session/new`
 * while it connects them) is waited for, up to `mcpWaitMs`: any server
 * but `tuff_agent` that is ready fails the run, `acp_other_mcp` — but a
 * server of the person's, found in a config and not reaching this Tuff,
 * under trusted with `isolate_mcp` off. One that comes ready later ends
 * the run the same way.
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
  log: rawLog = () => {},
  kill = () => {
    try {
      child.kill?.('SIGKILL')
    } catch {}
  },
  startMs = 120000,
  mcpWaitMs = 20000,
}) {
  const { steps, seen, say } = read
  /* The terminal hears what a step would say, masked as a step is. */
  const log = (s) => rawLog(say.mask ? say.mask(s) : s)
  const roots = [cwd, ...more].map(realOr)
  const policy = { preset, roots, base: roots[0], ours, theirs, isolate, unknown }
  /* Tool calls by session and id: a subagent's or another session's are judged too. */
  const calls = new Map()
  const allowed = new Set()
  const key = (s, id) => `${s ?? ''}\u0000${id}`
  let sid = null
  let replaying = false
  let cancelled = null
  let usageCost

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

  function cancelRun(code, said, { now = false } = {}) {
    if (cancelled) return
    cancelled = code
    flushAll()
    say.settle(false)
    seen.errorCode = code
    steps.add('error', said)
    log(`  ${said}`)
    if (sid) rpcClient?.notify('session/cancel', { sessionId: sid })
    if (now) kill()
    finish({ cancelled: code })
  }

  /* A tool call the runner never allowed, that ran: judged by the same
     rules as a permission, and one they refuse ends the run and the
     process at once — an MCP tool on another server, a read outside the
     folders, a command Grok Build's own settings let through. */
  function watch(k, tc, status) {
    if (cancelled || allowed.has(k)) return
    const ran = status === 'in_progress' || status === 'completed' || objectOf(tc.rawOutput)?.type === 'MCP'
    if (!ran) return
    const d = decide(tc, policy)
    if (d.allow) return
    if (d.escape)
      return cancelRun(
        ESCAPE,
        `${product} started ${toolTitle(tc)} without asking, which this run does not allow, so the run was stopped.`,
        {
          now: true,
        },
      )
    if (mcpTarget(tc))
      return cancelRun(
        UNASKED_MCP,
        `${product} ran an MCP tool without asking, and it could reach this Tuff as you, so the run was stopped.`,
        {
          now: true,
        },
      )
    cancelRun(UNASKED, `${product} ran ${toolTitle(tc)} without asking, which ${preset} does not allow, so the run was stopped.`, {
      now: true,
    })
  }

  function track(from, u, show) {
    const id = typeof u.toolCallId === 'string' ? u.toolCallId : null
    if (!id) return
    if (show) flushAll()
    const k = key(from, id)
    const before = calls.get(k)
    const tc = { ...(before ?? {}), ...u }
    if (calls.size > 4096 && !before) calls.delete(calls.keys().next().value)
    calls.set(k, tc)
    if (show && !before) {
      say.settle(false)
      steps.add('tool', toolTitle(tc), undefined, say.toolId(id))
    }
    /* A secrets file named in its input sends no detail. */
    if (show) say.secretFor?.(id, ...pathsOf(tc))
    const status = typeof tc.status === 'string' ? tc.status : null
    watch(k, tc, status)
    if (cancelled || !show) return
    if ((status === 'completed' || status === 'failed') && !tc.reported) {
      tc.reported = true
      say.output(id, outputOf(tc))
      /* Said once: what it returned is not kept. */
      delete tc.content
      delete tc.rawOutput
    }
  }

  function onUpdate(params) {
    if (replaying || cancelled) return
    const u = objectOf(params?.update)
    if (!u) return
    const from = typeof params?.sessionId === 'string' ? params.sessionId : null
    const mine = !sid || !from || from === sid
    if (!mine) {
      if (u.sessionUpdate === 'tool_call' || u.sessionUpdate === 'tool_call_update') track(from, u, false)
      return
    }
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
      case 'tool_call_update':
        return track(from ?? sid, u, true)
      case 'plan': {
        flushAll()
        const entries = (Array.isArray(u.entries) ? u.entries : []).filter((e) => typeof e?.content === 'string')
        if (!entries.length) return
        say.settle(false)
        steps.add(
          'thought',
          entries.length === 1 ? 'Plan — 1 step' : `Plan — ${entries.length} steps`,
          say.full()
            ? entries
                .slice(0, 200)
                .map((e) => `- ${e.content}`)
                .join('\n')
            : undefined,
        )
        return
      }
      case 'usage_update': {
        /* The session's cost so far; the prompt's own answer, when it says one, replaces it rather than adding to it. */
        const c = objectOf(u.cost)
        if (c && c.currency === 'USD' && dollars(c.amount) !== undefined) seen.cost = usageCost = c.amount
        return
      }
      default:
    }
  }

  /* Grok Build's MCP servers, as it reports connecting them. */
  const mcp = { total: null, initialized: false, status: new Map() }
  let wake = null
  let prompted = false
  const foreign = (name) => name !== MCP_NAME && !(preset === 'trusted' && !isolate && theirs.includes(name) && !ours.includes(name))
  const otherSaid = (names) =>
    `${product} connected your MCP server ${names.join(', ')}, which ${preset === 'trusted' ? 'this run' : 'careful'} does not allow beside the agent’s Tuff, so the run ${prompted ? 'was stopped' : 'did not start'}. Turn it off in ${product}${preset === 'trusted' ? ', or set "isolate_mcp": false if it does not reach this Tuff' : ''}.`

  /* Grok Build says, beside ACP, whether a session runs without asking, and which MCP servers it connected. */
  function onGrok(method, params) {
    if (method === '_x.ai/sessions/changed') {
      if (preset === 'trusted' || !sid) return
      for (const s of Array.isArray(params?.upserted) ? params.upserted : [])
        if (s?.sessionId === sid && s.yolo === true)
          cancelRun(UNASKED, `${product} turned on running tools without asking, which careful does not allow, so the run was stopped.`, {
            now: true,
          })
      return
    }
    if (cli !== 'grok') return
    if (method === '_x.ai/mcp/init_progress') {
      const total = num(params?.total)
      if (total !== undefined) mcp.total = Math.min(total, 1000)
    } else if (method === '_x.ai/mcp_initialized') mcp.initialized = true
    else if (method === '_x.ai/mcp/server_status') {
      const name = str(params?.name)
      const status = str(params?.status)
      if (!name || mcp.status.size >= 1000) return
      mcp.status.set(name, status)
      if (status === 'ready' && foreign(name) && prompted) cancelRun(OTHER_MCP, otherSaid([name]), { now: true })
    } else return
    wake?.()
  }

  /* Before the prompt: Grok Build's MCP servers connected, and none but the agent's own (above). */
  async function gate() {
    if (cli !== 'grok') return true
    const until = Date.now() + mcpWaitMs
    const settled = () => mcp.total === null || (mcp.initialized && mcp.status.size >= mcp.total)
    while (!cancelled && !settled() && Date.now() < until) {
      await new Promise((r) => {
        const t = setTimeout(r, Math.max(1, Math.min(250, until - Date.now())))
        wake = () => {
          clearTimeout(t)
          r()
        }
      })
      wake = null
    }
    if (cancelled) return false
    if (!settled()) log(`  ${product} did not finish connecting its MCP servers in ${Math.round(mcpWaitMs / 1000)} s; going on`)
    const others = [...mcp.status].filter(([n, s]) => s === 'ready' && foreign(n)).map(([n]) => n)
    if (!others.length) return true
    failWith(otherSaid(others), OTHER_MCP)
    log(`  ${otherSaid(others)}`)
    return false
  }

  async function onRequest(method, params) {
    if (method === 'session/request_permission') {
      const tc = objectOf(params?.toolCall) ?? {}
      const id = typeof tc.toolCallId === 'string' ? tc.toolCallId : null
      const from = typeof params?.sessionId === 'string' ? params.sessionId : sid
      const k = id ? key(from, id) : null
      const merged = k ? { ...(calls.get(k) ?? {}), ...tc } : tc
      if (cancelled) return { outcome: { outcome: 'cancelled' } }
      const d = decide(merged, policy)
      const a = answer(params?.options, d.allow)
      if (k && a.outcome.outcome === 'selected' && d.allow) allowed.add(k)
      if (!d.allow) log(`  Refused ${toolTitle(merged)} (${d.why})`)
      if (d.escape) {
        /* Answered first, so the program hears no before its turn is cancelled. */
        setImmediate(() =>
          cancelRun(ESCAPE, `${product} asked to start ${toolTitle(merged)}, which this run does not allow, so the run was stopped.`),
        )
      }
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
    if (!(await gate())) return finish({})
    if (cancelled) return
    prompted = true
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
      seen.tokens = spend.tokens
      /* Counted once: the answer's own cost for the turn, else the session's from its last usage update. */
      if (spend.cost !== undefined) seen.cost = spend.cost
    }
    if (seen.cost === undefined && usageCost !== undefined) seen.cost = usageCost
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
