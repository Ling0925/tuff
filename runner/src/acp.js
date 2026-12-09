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
 * Grok Build runs only under trusted for now (`needsTrusted`): its web
 * search and its read-only commands run without asking, which careful
 * cannot hold. What follows about careful and Grok Build is kept for the
 * follow-up that lets careful run it.
 *
 * Grok Build runs some tools without asking — its read-only ones, and
 * whatever its own settings, Claude Code's or a saved "always allow" let
 * through. Its `--deny` and `--disallowed-tools` were seen doing nothing
 * in `grok agent stdio` (1.0.92), and `grok agent` takes neither, so it is
 * held instead by its own switches in its environment (`acpEnv`), by a
 * careful run refusing to start while a setting of the person's would let
 * a tool run without asking (`grokPreflight`), and by every tool call it
 * reports being judged by the same rules: one that ran and fails them ends
 * the run and the process at once.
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
import { readdirSync, readFileSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, isAbsolute, join, resolve, sep } from 'node:path'
import { flat, MCP_NAME, mcpUrl, modelId, sessionId, thinking } from './fields.js'
import { agyServers, claudeServers, jsonc, parseCodexToml, pointsAt, tomlEntries, tomlStringsOf } from './mcp.js'
import { cut, SEARCHED } from './stream.js'

/** The CLIs driven over ACP. Antigravity only when the settings file says `"experimental_agy": "acp"`. */
export const ACP_CLIS = ['grok', 'cursor', 'agy']
export const isAcp = (cli, settings = {}) => ACP_CLIS.includes(cli) && (cli !== 'agy' || settings.experimental_agy === 'acp')

/**
 * Why a run does not start: Grok Build runs only under trusted for now, by decision. Its web search runs on xAI's side
 * without asking, and it runs read-only commands without asking, so
 * careful cannot hold it to what careful promises. The careful rules for
 * it — the preflight, the watch, the tools known by name — are kept for
 * the follow-up that lets careful run it, and nothing starts it under
 * careful meanwhile: `startRun` refuses before anything is read or
 * spawned, and `driveAcp` refuses again unless `carefulGrok` is passed,
 * which only the tests of those rules do.
 */
export const NEEDS_TRUSTED = 'acp_needs_trusted'
export const needsTrusted = (cli, preset) => cli === 'grok' && preset !== 'trusted'
/** What the run's step says when it does not start for it. */
export const NEEDS_TRUSTED_SAID = 'Grok Build runs only with “Run commands without asking” on. Turn it on for this agent on this Mac.'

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
 * run — git's internals (a hook again), the editors' tasks and settings
 * (VS Code, JetBrains, Zed, a dev container), husky's hooks, and the files
 * that make the next commit, install or shell run a program: pre-commit's
 * and lefthook's hooks, npm's, Yarn's and pnpm's settings, mise's and asdf's
 * tool lists, an `.mcp.json` and an `.envrc`.
 */
export const PROTECTED_DIRS = [
  '.grok',
  '.claude',
  '.cursor',
  '.codex',
  '.gemini',
  '.agents',
  '_agents',
  '.git',
  '.vscode',
  '.husky',
  '.devcontainer',
  '.idea',
  '.zed',
]
export const PROTECTED_FILES = [
  '.mcp.json',
  '.envrc',
  '.pre-commit-config.yaml',
  'lefthook.yml',
  'lefthook.yaml',
  '.lefthook.yml',
  '.yarnrc.yml',
  '.yarnrc',
  '.npmrc',
  '.pnpmfile.cjs',
  'mise.toml',
  '.mise.toml',
  '.tool-versions',
]

/** Grok Build's built-in MCP server that reaches the person's Cursor account — their Tuff there among it, seen live. */
export const GROK_CURSOR = 'cursor'

const realOr = (d) => {
  try {
    return realpathSync(d)
  } catch {
    return resolve(d)
  }
}

/**
 * The command line. Every flag is written here; the model is one argument
 * of a checked shape, the effort one of four words. `--no-leader` keeps a
 * run its own process, never attached to a Grok leader somebody else's
 * session shares. Under careful with no more folders, `--sandbox=workspace`
 * before `agent` — a `grok` flag that `grok agent stdio` was seen holding
 * to (1.0.92) — and `GROK_SANDBOX` beside it (`acpEnv`). Grok Build's
 * `--deny`, `--disallowed-tools`, `--permission-mode` and `--no-subagents`
 * are not given: placed before `agent` its deny rule and its tool list were
 * seen doing nothing, and `grok agent` refuses them after it. Cursor and
 * Antigravity take the model and the effort over the protocol
 * (`session/set_config_option`), not as flags.
 */
export function acpArgv(cli, { model, effort, dirs = [], preset = 'careful' } = {}) {
  const m = modelId(model)
  if (cli === 'grok') {
    const e = ACP_EFFORT.grok[thinking(effort)] ?? null
    const careful = preset !== 'trusted'
    return [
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
 *
 * Grok Build is then given its own switches, each a name its guide gives
 * (`~/.grok/docs/user-guide`, 1.0.92), which outrank every config file but
 * a `requirements.toml` pin — `grok agent` takes none of them as a flag:
 * no Claude Code or Cursor servers, no servers or gateway tools its account
 * manages (a person's Tuff is often there); in both presets no memory
 * across sessions, no cloud agents, no language-server tools, no feedback
 * tool (it sends the transcript), no Auto mode, no saved "always allow"
 * and none borrowed from a worktree's main checkout, no bash run without
 * asking because a sandbox is on, no search of the person's other sessions
 * (`session_search`, what other runs and their own work said), no Claude
 * Code or Cursor hooks (a hook of theirs is a command run at every tool
 * call), and no update of itself in the middle of a run; and under careful no subagents,
 * no workflows, no web fetch, and the `workspace` sandbox — writes to the
 * working folder, temporary folders and `~/.grok` only, by the kernel —
 * unless more folders were given, which that sandbox would refuse to write.
 */
export function acpEnv(cli, env, { preset = 'careful', more = [] } = {}) {
  const keep = KEEP[cli] ?? []
  const out = {}
  for (const [k, v] of Object.entries(env)) {
    if (/^(GROK|CURSOR)_/i.test(k) && !keep.includes(k)) continue
    out[k] = v
  }
  if (cli === 'grok') {
    Object.assign(out, {
      GROK_CLAUDE_MCPS_ENABLED: 'false',
      GROK_CURSOR_MCPS_ENABLED: 'false',
      GROK_MANAGED_MCPS_ENABLED: 'false',
      GROK_MANAGED_MCP_GATEWAY_TOOLS_ENABLED: 'false',
      GROK_MEMORY: '0',
      GROK_CLOUD_AGENTS: 'false',
      GROK_LSP_TOOLS: 'false',
      GROK_SEND_FEEDBACK_TOOL: 'false',
      GROK_FEEDBACK_ENABLED: 'false',
      GROK_AUTO_PERMISSION_MODE: 'false',
      GROK_REMEMBER_TOOL_APPROVALS: 'false',
      GROK_WORKTREE_INHERITS_MAIN_APPROVALS: 'false',
      GROK_SANDBOX_AUTO_ALLOW_BASH: 'false',
      GROK_SESSION_SEARCH: 'false',
      GROK_CLAUDE_HOOKS_ENABLED: 'false',
      GROK_CURSOR_HOOKS_ENABLED: 'false',
      GROK_DISABLE_AUTOUPDATER: '1',
    })
    if (preset !== 'trusted') {
      Object.assign(out, { GROK_SUBAGENTS: '0', GROK_WORKFLOWS: '0', GROK_WEB_FETCH: '0' })
      if (!more.length) out.GROK_SANDBOX = 'workspace'
    }
  }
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
    for (const s of got.servers) for (const name of s.names) out.push({ name, config: s.strings })
    /* A subagent's definition is text, not JSON: read as text like a file that cannot be parsed. */
    for (const f of got.files) if (f.value === undefined) unreadable.push({ file: f.file, text: f.text })
  }
  return { servers: out, unreadable }
}

/**
 * A name that could be taken for the agent's own server: `tuff_agent`, or
 * one that starts so once a client has made it a tool name — any letter
 * case, any run of other characters as `_` (`Tuff Agent`, `tuff-agent`,
 * `tuff.agent`).
 */
export const clashes = (name) =>
  typeof name === 'string' &&
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+/, '')
    .startsWith(MCP_NAME)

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

/* ------------------------------------------------------------ preflight */

/** Why a careful Grok Build run does not start: a setting of the person's would let a tool run without asking. */
export const AUTO_ALLOWED = 'acp_auto_allowed'

/* Claude Code's managed settings, which Grok Build reads too (its guide, "Permissions and safety"). */
export const CLAUDE_MANAGED = ['/Library/Application Support/ClaudeCode/managed-settings.json', '/etc/claude-code/managed-settings.json']

/* Claude Code's modes Grok Build honours that still ask: anything else runs tools without asking. */
const ASKING_MODES = new Set(['default', 'plan'])
const ASKING_UI_MODES = new Set(['default', 'ask', 'plan'])
/* Rule tools that, allowed, run without asking what careful refuses or must be asked: commands, edits, fetches, MCP tools, everything. */
const OPEN_TOOLS = new Set(['bash', 'edit', 'write', 'webfetch', 'mcptool', 'mcp', '*', 'notebookedit', 'multiedit'])

/** Whether an allow rule (`Bash(git *)`, `mcp__x__y`, `*`) opens a tool careful must be asked about. */
export function opensTool(rule) {
  if (typeof rule !== 'string') return false
  const r = rule.trim()
  if (!r) return false
  if (/^mcp__/i.test(r)) return true
  const tool = r.split('(')[0].trim().toLowerCase()
  return OPEN_TOOLS.has(tool)
}

/* The folder Grok Build keeps a folder's saved answers under: its git repository's root, or the folder itself; and, for a worktree, its main checkout. */
function scopes(dir) {
  const out = []
  for (const d of upwards(dir)) {
    const dot = join(d, '.git')
    const t = read(dot)
    if (t !== null) {
      /* A worktree's `.git` is a file: `gitdir: <main>/.git/worktrees/<name>`. */
      out.push(d)
      const m = t.match(/^gitdir:\s*(.+?)\s*$/m)
      const main = m && resolve(d, m[1]).match(/^(.*)[\\/]\.git[\\/]worktrees[\\/][^\\/]+$/)
      if (main) out.push(main[1])
      return out
    }
    try {
      if (realpathSync(dot)) return [d]
    } catch {}
  }
  return [resolve(dir)]
}

/**
 * Before a careful Grok Build run: every setting of the person's that
 * would let Grok run a tool without asking, or run an agent of its own in
 * place of its default — each as `{ file, rule }`, none when it may start.
 * Read, as its guide says it reads them:
 *
 * - Claude Code's settings — `~/a file of the hosted service` and
 *   `settings.local.json`, the same in each `.claude/` from the working
 *   folder up to its repository's root, and the managed settings: a
 *   `defaultMode` other than `default` or `plan`, or an allow rule for
 *   `Bash`, `Edit`, `Write`, `WebFetch`, an MCP tool (`MCPTool`, `mcp__…`)
 *   or `*`;
 * - Grok Build's own — `config.toml`, `managed_config.toml` and
 *   `requirements.toml` in `~/.grok` (or `$GROK_HOME`) and `/etc/grok`, and
 *   each `.grok/config.toml` up the tree, whose `[permission]` alone it
 *   takes: `[ui] permission_mode` other than asking, `[ui] yolo`,
 *   `[sandbox] auto_allow_bash`, an allow rule as above in `[permission]`,
 *   or `[agent]` naming an agent;
 * - its saved answers for the folder — `sessions/<the folder's repository,
 *   URL-encoded>/permission*.toml` in `~/.grok`, and its main checkout's
 *   for a worktree — when one holds anything.
 */
export function grokPreflight({ dir, home = homedir(), env = {}, system = '/etc/grok', managed = CLAUDE_MANAGED } = {}) {
  const found = []
  const say = (file, rule) => {
    if (found.length < 50) found.push({ file, rule })
  }
  /* Claude Code's. */
  const claudeHome = join(home, '.claude')
  const claudeFiles = [join(claudeHome, 'settings.json'), join(claudeHome, 'settings.local.json')]
  if (env.CLAUDE_CONFIG_DIR)
    claudeFiles.push(join(env.CLAUDE_CONFIG_DIR, 'settings.json'), join(env.CLAUDE_CONFIG_DIR, 'settings.local.json'))
  const root = scopes(dir)[0]
  for (const d of upwards(dir)) {
    if (d !== home) claudeFiles.push(join(d, '.claude', 'settings.json'), join(d, '.claude', 'settings.local.json'))
    if (d === root) break
  }
  for (const file of [...new Set(claudeFiles), ...managed]) {
    const t = read(file)
    if (t === null) continue
    const v = objectOf(jsonc(t))
    if (!v) {
      say(file, 'a file that cannot be read')
      continue
    }
    const perms = objectOf(v.permissions) ?? {}
    const mode = perms.defaultMode ?? v.defaultMode
    if (mode !== undefined && !ASKING_MODES.has(String(mode))) say(file, `defaultMode "${flat(String(mode), 40)}"`)
    for (const r of Array.isArray(perms.allow) ? perms.allow.slice(0, 1000) : []) if (opensTool(r)) say(file, `allow "${flat(r, 80)}"`)
  }
  /* Grok Build's own. */
  const g = env.GROK_HOME || join(home, '.grok')
  const userFiles = [
    join(g, 'config.toml'),
    join(g, 'managed_config.toml'),
    join(g, 'requirements.toml'),
    join(system, 'managed_config.toml'),
    join(system, 'requirements.toml'),
  ]
  const projectFiles = []
  for (const d of upwards(dir)) if (d !== home && d !== g && join(d, '.grok') !== g) projectFiles.push(join(d, '.grok', 'config.toml'))
  for (const file of [...new Set([...userFiles, ...projectFiles])]) {
    const t = read(file)
    if (t === null) continue
    const project = !userFiles.includes(file)
    let entries
    try {
      entries = tomlEntries(t)
    } catch {
      say(file, 'a file that cannot be read')
      continue
    }
    const groups = new Map()
    for (const { path, value, group } of entries) {
      const key = path.join('.')
      const word = (tomlStringsOf(value)[0] ?? value.replace(/\s*#.*$/, '')).trim()
      const yes = /^true\b/.test(value)
      if (!project) {
        if (key === 'ui.permission_mode' && !ASKING_UI_MODES.has(word.toLowerCase()))
          say(file, `[ui] permission_mode = "${flat(word, 40)}"`)
        if (key === 'ui.yolo' && yes) say(file, '[ui] yolo = true')
        if (key === 'sandbox.auto_allow_bash' && yes) say(file, '[sandbox] auto_allow_bash = true')
        if ((key === 'agent.name' || key === 'agent.definition') && word) say(file, `[agent] ${path[1]} = "${flat(word, 60)}"`)
      }
      if (key === 'permission.allow')
        for (const r of tomlStringsOf(value).slice(0, 1000)) if (opensTool(r)) say(file, `[permission] allow "${flat(r, 80)}"`)
      if (key === 'permission.rules')
        for (const m of value.matchAll(/\{([^{}]*)\}/g)) {
          const action = m[1].match(/\baction\s*=\s*["']([^"']*)["']/)?.[1]
          const tool = m[1].match(/\btool\s*=\s*["']([^"']*)["']/)?.[1]
          if (action?.toLowerCase() === 'allow' && opensTool(tool ?? '*')) say(file, `[permission] rules: allow ${flat(tool ?? '*', 40)}`)
        }
      if (path[0] === 'permission' && path[1] === 'rules' && path.length === 3) {
        const o = groups.get(group) ?? {}
        o[path[2]] = tomlStringsOf(value)[0] ?? value
        groups.set(group, o)
      }
    }
    for (const o of groups.values())
      if (String(o.action).toLowerCase() === 'allow' && opensTool(o.tool ?? '*'))
        say(file, `[permission] rules: allow ${flat(o.tool ?? '*', 40)}`)
  }
  /* Its saved answers for this folder. */
  for (const scope of new Set(scopes(dir).flatMap((d) => [d, realOr(d)]))) {
    const folder = join(g, 'sessions', encodeURIComponent(scope))
    let names = []
    try {
      names = readdirSync(folder).filter((n) => /^permission(_[^/]*)?\.toml$/.test(n))
    } catch {}
    for (const n of names.slice(0, 20)) {
      const t = read(join(folder, n))
      if (t !== null && t.split(/\r?\n/).some((l) => l.trim() && !l.trim().startsWith('#')))
        say(join(folder, n), 'saved "Always allow" answers')
    }
  }
  return found
}

/* ---------------------------------------------------------- permissions */

const str = (v) => (typeof v === 'string' && v ? v : null)

/* `server__tool`, as Grok Build names an MCP tool: one `__`, a server name
   that starts with a letter or `_`; or `mcp__server__tool`. */
function split(name) {
  if (typeof name !== 'string') return null
  const m = name.match(/^mcp__([A-Za-z0-9_.-]+?)__([A-Za-z0-9_-]+)$/)
  if (m) return { server: m[1], tool: m[2] }
  const at = name.indexOf('__')
  if (at <= 0) return null
  const server = name.slice(0, at)
  const tool = name.slice(at + 2)
  /* Grok Build skips a name with a second `__` in it: it is no tool's. */
  if (!/^[A-Za-z_][A-Za-z0-9_-]*$/.test(server) || !/^[A-Za-z0-9_-]+$/.test(tool) || tool.includes('__')) return null
  return { server, tool }
}

const SERVER_KEYS = ['server', 'serverName', 'server_name', 'ServerName', 'mcp_server']
const TOOL_KEYS = ['tool', 'toolName', 'tool_name', 'ToolName']

/*
 * Grok Build's tools that call an MCP tool for the model: its `use_tool`,
 * and on its daemon route `CallMcpTool`, `FetchMcpResource` and `Execute`
 * (a cell that can call them). Each is an MCP call, whichever server its
 * input names or none.
 */
const MCP_WRAPPERS = new Set(['use_tool', 'CallMcpTool', 'FetchMcpResource', 'Execute'])

/* Whether a `use_tool` names a file: its invocation file (`file`) or its arguments file (`tool_input_file`) — a target the runner cannot read before it runs — or any other place. Its one form the runner takes is the inline one, `tool_name` and `tool_input`. */
const namesFile = (raw) => Object.keys(raw).some((k) => PATH_KEYS.includes(k) || /file|path|dir/i.test(k))

/**
 * Whether a tool call is an MCP tool, and on which server: `{ server, tool
 * }`, `server` null when it is one and the server cannot be told — which
 * is refused under every preset — or null when it is not one.
 *
 * What the model writes cannot make a tool the agent's Tuff. A Grok Build
 * tool is first what its own name says (`_meta["x.ai/tool"].name`, which
 * its harness writes and the model cannot):
 *
 * - a name that is itself `server__tool` (or `mcp__server__tool`) is that
 *   MCP tool, on that server and no other;
 * - one of its MCP wrappers — `use_tool`, and on its daemon route
 *   `CallMcpTool`, `FetchMcpResource` and `Execute` — is an MCP call on the
 *   server its input names (below), and a `use_tool` that names a file is
 *   one whose server cannot be told;
 * - a tool it knows by any other name (`read_file`, `run_terminal_command`…)
 *   is never an MCP call, whatever its title or input say; one whose output
 *   says it was is not told;
 * - a name it does not know is judged by its own kind and name when what
 *   the model wrote points at `tuff_agent`, and refused when it points at
 *   any other server or cannot be told.
 *
 * Without a Grok name (Cursor, Antigravity): Grok Build's `use_tool` shape
 * (`rawInput.tool_name`, `server__tool`), `rawOutput.type: "MCP"` with the
 * server when done, the server among the input, or `mcp__server__tool` in
 * the title, whatever kind the call says it is. Every place that names a
 * server must name the same one, and a tool whose name starts with `_` is
 * not told (`tuff_agent___x` could be `tuff_agent_`'s `x`).
 */
export function mcpTarget(tc) {
  if (!tc || typeof tc !== 'object') return null
  const raw = objectOf(tc.rawInput) ?? {}
  const out = objectOf(tc.rawOutput)
  const name = grokName(tc)
  if (name) {
    const direct = split(name)
    if (direct) {
      if (out?.type === 'MCP' && (out.server_name !== undefined || out.tool_name !== undefined)) {
        if (out.server_name !== direct.server || (out.tool_name !== undefined && out.tool_name !== direct.tool))
          return { server: null, tool: direct.tool }
      }
      if (direct.tool.startsWith('_') || direct.server.endsWith('_')) return { server: null, tool: direct.tool }
      return { server: direct.server, tool: direct.tool }
    }
    if (!MCP_WRAPPERS.has(name)) {
      if (knownGrok(name)) return out?.type === 'MCP' ? { server: null, tool: null } : null
      const t = fromFields(tc, raw, out, false)
      return t && t.server === MCP_NAME && t.tool ? null : t
    }
    if (name === 'use_tool' && namesFile(raw)) return { server: null, tool: null }
    return fromFields(tc, raw, out, true) ?? { server: null, tool: null }
  }
  return fromFields(tc, raw, out, false)
}

/* The server and tool as the call's fields name them; `wrapped` when Grok Build's harness said it is one of its MCP wrappers. */
function fromFields(tc, raw, out, wrapped) {
  const meta = objectOf(tc._meta)
  const x = objectOf(meta?.['x.ai/tool'])
  const claude = str(objectOf(meta?.claudeCode)?.toolName)
  const title = typeof tc.title === 'string' ? tc.title.trim() : null
  const viaUse = wrapped || x?.kind === 'use_tool' || title === 'use_tool' || raw.variant === 'UseTool' || raw.variant === 'CallMcpTool'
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

/*
 * Grok Build's tools, by its own name for them (`_meta["x.ai/tool"].name`,
 * which its harness writes and the model cannot), and what each does — the
 * shell route's names (1.0.92, as its model listed them), and the daemon
 * route's from its guide ("Headless mode", tool filtering). Under careful
 * a name in none of these tables, nor the harmless, escapes and MCP ones
 * below, is refused: a tool Grok adds is not taken by the kind it claims.
 */
const GROK_KIND = {
  read_file: 'read',
  hashline_read: 'read',
  Read: 'read',
  list_dir: 'read',
  grep: 'search',
  hashline_grep: 'search',
  Grep: 'search',
  Glob: 'search',
  search_replace: 'edit',
  hashline_edit: 'edit',
  write: 'edit',
  Write: 'edit',
  StrReplace: 'edit',
  EditNotebook: 'edit',
  Delete: 'delete',
  run_terminal_command: 'execute',
  run_terminal_cmd: 'execute',
  Shell: 'execute',
  monitor: 'execute',
  Execute: 'execute',
  /* A language server runs the project's own code (a build script, a macro). */
  lsp: 'execute',
  ReadLints: 'execute',
  web_fetch: 'fetch',
  web_search: 'fetch',
  open_page: 'fetch',
  open_page_with_find: 'fetch',
  x_keyword_search: 'fetch',
  x_semantic_search: 'fetch',
  x_user_search: 'fetch',
  x_thread_fetch: 'fetch',
  XSearch: 'fetch',
  WebFetch: 'fetch',
  WebSearch: 'fetch',
  image_gen: 'fetch',
  image_edit: 'fetch',
  image_to_video: 'fetch',
  reference_to_video: 'fetch',
  GenerateImage: 'fetch',
  GenerateVideo: 'fetch',
  SwitchMode: 'switch_mode',
  exit_plan_mode: 'switch_mode',
  CreatePlan: 'edit',
  send_feedback: 'fetch',
}
/* Grok Build's tools that change nothing and reach nothing: finding an MCP tool, its own to-do list, a background task's output, a question. */
const GROK_HARMLESS = new Set([
  'search_tool',
  'GetMcpTools',
  'ListMcpResources',
  'todo_write',
  'TodoWrite',
  'get_command_or_subagent_output',
  'get_task_output',
  'kill_command_or_subagent',
  'kill_task',
  'wait_commands_or_subagents',
  'wait_tasks',
  'Await',
  'scheduler_list',
  'ask_user_question',
  'AskQuestion',
  'enter_plan_mode',
])
/**
 * Tools that start work the run does not hold: a scheduled task, which
 * runs later outside any run, refused under both presets; a subagent
 * (`spawn_subagent`, its id `task`), a workflow or a goal that drives one
 * (`Execute` on the daemon route), a monitor's command, refused under
 * careful. Asking for one ends the run, as running one without asking does.
 */
const ESCAPES = {
  scheduler_create: 'both',
  scheduler_delete: 'careful',
  spawn_subagent: 'careful',
  task: 'careful',
  Task: 'careful',
  workflow: 'careful',
  Execute: 'careful',
  update_goal: 'careful',
  CreateGoal: 'careful',
  UpdateGoal: 'careful',
  monitor: 'careful',
}

const grokName = (tc) => str(objectOf(objectOf(tc?._meta)?.['x.ai/tool'])?.name)

/* Whether careful knows a Grok Build tool by this name. */
const knownGrok = (n) => Object.hasOwn(GROK_KIND, n) || GROK_HARMLESS.has(n) || Object.hasOwn(ESCAPES, n) || MCP_WRAPPERS.has(n)

function escapeOf(tc) {
  for (const n of [grokName(tc), typeof tc?.title === 'string' ? tc.title.trim() : null])
    if (n && Object.hasOwn(ESCAPES, n)) return ESCAPES[n]
  return null
}

/** As many paths as one tool call may name; one that names more is refused. */
export const PATHS_MAX = 64
/** How deep into a tool call's input its paths are looked for. */
export const PATHS_DEPTH = 4

const PATH_KEYS = [
  'path',
  'paths',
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
/* Input fields that make a tool act, not think: a thought that carries one is not one. */
const ACTS = ['command', 'cmd', 'script', 'code', 'url', 'args', 'argv', 'program', 'tool_name']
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
 * `locations`, and its input walked `PATHS_DEPTH` levels down — every
 * string under a path field (`path`, `file_path`, `paths`…), and any
 * other string that looks like a path, in objects and lists alike (an
 * edit's list of edits, each with its own file), never under a field of
 * text (`command`, `content`…).
 */
export function pathsOf(tc) {
  const out = []
  const full = () => out.length > PATHS_MAX
  const push = (p) => {
    if (typeof p === 'string' && !full()) out.push(p)
  }
  for (const l of Array.isArray(tc?.locations) ? tc.locations.slice(0, PATHS_MAX + 1) : []) push(l?.path)
  const walk = (v, depth, isPath) => {
    if (full() || depth > PATHS_DEPTH) return
    if (typeof v === 'string') {
      if (isPath || looksPath(v)) push(v)
      return
    }
    if (Array.isArray(v)) {
      for (const x of v.slice(0, 256)) walk(x, depth + 1, isPath)
      return
    }
    const o = objectOf(v)
    if (!o) return
    for (const [k, x] of Object.entries(o).slice(0, 256)) if (!NOT_PATH.has(k)) walk(x, depth + 1, PATH_KEYS.includes(k))
  }
  walk(objectOf(tc?.rawInput) ?? {}, 0, false)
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
 * live — and is in no file. An MCP call whose server cannot be told is
 * refused under every preset, and so, under trusted with isolation on, is
 * the daemon route's `Execute`, whose code cell can call any server it was
 * handed. What makes a call the agent's Tuff is `mcpTarget`'s: never what
 * the model wrote alone.
 */
export function decide(tc, { preset = 'careful', roots = [], base, ours = [], theirs = [], isolate = true, unknown = false } = {}) {
  const careful = preset !== 'trusted'
  const esc = escapeOf(tc)
  if (esc === 'both' || (esc && careful)) return { allow: false, why: 'escape', escape: true }
  /* The daemon route's code cell can call any server it was handed, whichever one its input names: under trusted with isolation on it is refused. */
  if (!careful && isolate && grokName(tc) === 'Execute') return { allow: false, why: 'mcp' }
  const t = mcpTarget(tc)
  if (t) {
    if (t.server === MCP_NAME && t.tool) return { allow: true, why: 'tuff' }
    if (!careful && !isolate && t.server && theirs.includes(t.server) && !ours.includes(t.server) && !unknown)
      return { allow: true, why: 'theirs' }
    return { allow: false, why: 'mcp' }
  }
  const name = grokName(tc)
  if (!careful) return { allow: true, why: 'trusted' }
  if (name && !knownGrok(name)) return { allow: false, why: 'unknown_tool' }
  let paths = pathsOf(tc)
  if (paths.length > PATHS_MAX) return { allow: false, why: 'too_many' }
  const at = base ?? roots[0]
  if (name && GROK_HARMLESS.has(name))
    return paths.every((p) => placed(p, roots, at)) ? { allow: true, why: 'harmless' } : { allow: false, why: 'outside' }
  const kind = (name && GROK_KIND[name]) ?? (typeof tc?.kind === 'string' ? tc.kind.toLowerCase() : 'other')
  if (kind === 'think') {
    const raw = objectOf(tc?.rawInput) ?? {}
    return paths.length || ACTS.some((k) => raw[k] !== undefined) ? { allow: false, why: 'think' } : { allow: true, why: 'think' }
  }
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

/* What a tool of each ACP kind did, as a step says it. */
const ACT_OF_KIND = { execute: 'command', edit: 'edit', delete: 'edit', move: 'edit', read: 'read' }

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

/** Grok Build's built-in agent, named in `session/new` so no `[agent]` of a config runs in its place (its guide, "Agent mode"). */
export const GROK_AGENT = 'grok-build'

/** As many MCP servers as a run follows: past it, a careful run does not start. */
export const MCP_MOST = 1000

/* MCP server statuses that say it is not connected; any other, in any letter case, is taken as connected. */
const NOT_CONNECTED = new Set([
  'unavailable',
  'failed',
  'failure',
  'error',
  'errored',
  'disconnected',
  'not_connected',
  'disabled',
  'pending',
  'connecting',
  'starting',
  'initializing',
  'needs_auth',
  'auth_required',
  'unauthorized',
  'stopped',
  'closed',
  'offline',
  'timeout',
  'timed_out',
])
const connected = (status) =>
  !NOT_CONNECTED.has(
    String(status ?? '')
      .trim()
      .toLowerCase(),
  )

/**
 * Drive one run over a started child. `read` is the run's reader
 * (`stream.js`): its `steps`, `seen` and `say`. Answers `{ done, cancel,
 * close }`; `done` resolves when the prompt's turn is over — or failed, or
 * the program went — with `{ cancelled }` set to the error code when the
 * runner cancelled it. `kill` ends the process group at once: a tool run
 * that the rules refuse is not given the moment a cancel would take.
 *
 * Every tool call the program reports is judged by the same rules as a
 * permission, at every update — whatever its status, a missing one
 * included — and again whenever what it would do changes. One the rules
 * refuse ends the run and the process at once when it shows it ran: it is
 * `in_progress` or `completed`, or `failed` without the program saying it
 * was not run (`_meta.toolNotRun`), or it carries an output. One refused
 * that has not run waits to be asked about, and is refused then; one never
 * asked about nor finished by the end of the turn fails the run too. A
 * cancel leaves the watch on: a tool that runs after it ends the process.
 *
 * Before the prompt goes, Grok Build's report of the MCP servers it
 * connected (`_x.ai/mcp/init_progress` with how many, a
 * `_x.ai/mcp/server_status` for each, `_x.ai/mcp_initialized`, before and
 * after `session/new`'s answer) is waited for, up to `mcpWaitMs`: until
 * every server it counted has a status, or it said it was done when it
 * counted none. Any server but `tuff_agent` that was ever connected —
 * any status but the few that say it is not, in any letter case — fails
 * the run, `acp_other_mcp`, but a server of the person's, found in a
 * config and not reaching this Tuff, under trusted with `isolate_mcp` off.
 * One that comes ready later ends the run the same way. Under careful, and
 * under trusted with `isolate_mcp` on, a report that does not settle in
 * time, or names more than a thousand servers, fails the run too.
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
  /* The careful rules for Grok Build, which only their own tests drive (`needsTrusted`). */
  carefulGrok = false,
}) {
  const { steps, seen, say } = read
  /* The terminal hears what a step would say, masked as a step is. */
  const log = (s) => rawLog(say.mask ? say.mask(s) : s)
  const roots = [cwd, ...more].map(realOr)
  const policy = { preset, roots, base: roots[0], ours, theirs, isolate, unknown }
  /* Tool calls by session and id: a subagent's or another session's are judged too. */
  const calls = new Map()
  /* Calls the runner allowed when asked, by what they were allowed as; those it was asked about; those refused that have not run. */
  const allowed = new Map()
  const asked = new Map()
  const doomed = new Map()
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

  /* A tool call with one more update: its `_meta` merged a level down, so an update's own `_meta` does not drop the tool's name. */
  const merge = (before, u) => {
    const tc = { ...(before ?? {}), ...u }
    const m = objectOf(before?._meta)
    if (m && objectOf(u._meta)) tc._meta = { ...m, ...u._meta }
    else if (m) tc._meta = m
    return tc
  }

  /* What a tool call would do, as judged: when it changes, it is judged again. */
  const shape = (tc) => {
    const o = objectOf(tc.rawOutput)
    return safeJson(
      {
        i: tc.rawInput ?? null,
        l: tc.locations ?? null,
        k: tc.kind ?? null,
        t: tc.title ?? null,
        n: grokName(tc),
        o: o?.type === 'MCP' ? [o.server_name ?? null, o.tool_name ?? null] : null,
      },
      { max: 1 << 16 },
    )
  }

  /* Ends the run and the process at once; once the run is over, the process alone. */
  function stopNow(code, said) {
    if (cancelled) return kill()
    cancelRun(code, said, { now: true })
  }

  function refusedRan(tc, d) {
    if (d.escape)
      return stopNow(ESCAPE, `${product} started ${toolTitle(tc)} without asking, which this run does not allow, so the run was stopped.`)
    if (mcpTarget(tc))
      return stopNow(UNASKED_MCP, `${product} ran an MCP tool without asking, and it could reach this Tuff as you, so the run was stopped.`)
    stopNow(UNASKED, `${product} ran ${toolTitle(tc)} without asking, which ${preset} does not allow, so the run was stopped.`)
  }

  /*
   * One update of a tool call, judged (above). `u` is the update as it
   * came, `tc` the call with every update so far.
   */
  function watch(k, u, tc) {
    const status = typeof u.status === 'string' ? u.status : null
    const notRun = objectOf(u._meta)?.toolNotRun !== undefined
    const ran =
      status === 'in_progress' ||
      status === 'completed' ||
      (status === 'failed' && !notRun) ||
      (u.rawOutput !== undefined && !notRun) ||
      objectOf(tc.rawOutput)?.type === 'MCP'
    const carries = u.content !== undefined || u.rawOutput !== undefined || u.locations !== undefined
    if (status === 'pending' && !carries) return
    const was = allowed.get(k)
    if (was !== undefined && was === shape(tc)) return
    allowed.delete(k)
    const d = decide(tc, policy)
    if (d.allow) {
      doomed.delete(k)
      /* Asked and allowed: what it was allowed as is what it may stay. */
      if (asked.get(k) === 'allowed') allowed.set(k, shape(tc))
      return
    }
    if (ran) return refusedRan(tc, d)
    if (!asked.has(k)) doomed.set(k, tc)
  }

  /* A finished tool call is forgotten: an id used again is a new call. */
  function forget(k) {
    calls.delete(k)
    allowed.delete(k)
    asked.delete(k)
    doomed.delete(k)
  }

  function track(from, u, show) {
    const id = typeof u.toolCallId === 'string' ? u.toolCallId : null
    if (!id) return
    if (show) flushAll()
    const k = key(from, id)
    const before = calls.get(k)
    const tc = merge(before, u)
    if (calls.size > 4096 && !before) {
      const old = calls.keys().next().value
      forget(old)
    }
    calls.set(k, tc)
    if (show && !before) {
      say.settle(false)
      const act = mcpTarget(tc) ? undefined : ACT_OF_KIND[typeof tc.kind === 'string' ? tc.kind.toLowerCase() : '']
      steps.add('tool', toolTitle(tc), undefined, say.toolId(id), { tool: toolTitle(tc), act, path: act ? pathsOf(tc)[0] : undefined })
    }
    /* A secrets file named in its input sends no detail. */
    if (show) say.secretFor?.(id, ...pathsOf(tc))
    const status = typeof u.status === 'string' ? u.status : null
    watch(k, u, tc)
    const finished = status === 'completed' || status === 'failed'
    if (!cancelled && show && finished && !tc.reported) {
      tc.reported = true
      say.output(id, outputOf(tc))
    }
    if (finished) forget(k)
  }

  function onUpdate(params) {
    if (replaying) return
    const u = objectOf(params?.update)
    if (!u) return
    const from = typeof params?.sessionId === 'string' ? params.sessionId : null
    const mine = !sid || !from || from === sid
    const isTool = u.sessionUpdate === 'tool_call' || u.sessionUpdate === 'tool_call_update'
    /* After a cancel, and in another session, tool calls are still watched; nothing else is shown. */
    if (!mine || cancelled) {
      if (isTool) track(from ?? sid, u, false)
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
  const mcp = { total: null, initialized: false, status: new Map(), ever: new Set(), over: false }
  const strictMcp = preset !== 'trusted' || isolate
  let wake = null
  let prompted = false
  const foreign = (name) => name !== MCP_NAME && !(preset === 'trusted' && !isolate && theirs.includes(name) && !ours.includes(name))
  const otherSaid = (names) =>
    `${product} connected your MCP server ${names.join(', ')}, which ${preset === 'trusted' ? 'this run' : 'careful'} does not allow beside the agent’s Tuff, so the run ${prompted ? 'was stopped' : 'did not start'}. Turn it off in ${product}${preset === 'trusted' ? ', or set "isolate_mcp": false if it does not reach this Tuff' : ''}.`
  const tooManySaid = () =>
    `${product} reported more MCP servers than the runner follows, so the run ${prompted ? 'was stopped' : 'did not start'}.`

  /* Grok Build says, beside ACP, whether a session runs without asking, and which MCP servers it connected. */
  function onGrok(method, params) {
    if (method === '_x.ai/sessions/changed') {
      if (preset === 'trusted' || !sid) return
      for (const s of Array.isArray(params?.upserted) ? params.upserted : [])
        if (s?.sessionId === sid && s.yolo === true)
          stopNow(UNASKED, `${product} turned on running tools without asking, which careful does not allow, so the run was stopped.`)
      return
    }
    if (cli !== 'grok') return
    if (method === '_x.ai/mcp/init_progress') {
      const total = num(params?.total)
      if (total !== undefined) {
        if (total > MCP_MOST) mcp.over = true
        mcp.total = Math.max(mcp.total ?? 0, Math.min(total, MCP_MOST))
      }
    } else if (method === '_x.ai/mcp_initialized') mcp.initialized = true
    else if (method === '_x.ai/mcp/server_status') {
      const name = str(params?.name)
      if (!name) return
      if (!mcp.status.has(name) && mcp.status.size >= MCP_MOST) mcp.over = true
      else {
        mcp.status.set(name, params?.status)
        if (connected(params?.status)) mcp.ever.add(name)
      }
      if (prompted && mcp.ever.has(name) && foreign(name)) stopNow(OTHER_MCP, otherSaid([name]))
    } else return
    if (prompted && mcp.over && strictMcp) stopNow(OTHER_MCP, tooManySaid())
    wake?.()
  }

  /* Before the prompt: Grok Build's MCP servers connected, and none but the agent's own (above). */
  async function gate() {
    if (cli !== 'grok') return true
    const until = Date.now() + mcpWaitMs
    const settled = () =>
      mcp.over || (mcp.total !== null ? mcp.status.size >= mcp.total && (mcp.total > 0 || mcp.initialized) : mcp.initialized)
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
    const others = [...mcp.ever].filter(foreign)
    if (others.length) {
      failWith(otherSaid(others), OTHER_MCP)
      log(`  ${otherSaid(others)}`)
      return false
    }
    if (mcp.over && strictMcp) {
      failWith(tooManySaid(), OTHER_MCP)
      log(`  ${tooManySaid()}`)
      return false
    }
    if (!settled()) {
      const said = `${product} did not say which MCP servers it connected in ${Math.round(mcpWaitMs / 1000)} s`
      if (!strictMcp) {
        log(`  ${said}; going on`)
        return true
      }
      failWith(`${said}, so the run did not start.`)
      log(`  ${said}, so the run did not start.`)
      return false
    }
    return true
  }

  async function onRequest(method, params) {
    if (method === 'session/request_permission') {
      const tc = objectOf(params?.toolCall) ?? {}
      const id = typeof tc.toolCallId === 'string' ? tc.toolCallId : null
      const from = typeof params?.sessionId === 'string' ? params.sessionId : sid
      const k = id ? key(from, id) : null
      const merged = k ? merge(calls.get(k), tc) : tc
      if (cancelled) {
        if (k) asked.set(k, 'refused')
        return { outcome: { outcome: 'cancelled' } }
      }
      const d = decide(merged, policy)
      const a = answer(params?.options, d.allow)
      const yes = a.outcome.outcome === 'selected' && d.allow
      if (k) {
        if (!calls.has(k)) calls.set(k, merged)
        asked.set(k, yes ? 'allowed' : 'refused')
        doomed.delete(k)
        if (yes) allowed.set(k, shape(merged))
        else allowed.delete(k)
      }
      if (!d.allow) log(`  Refused ${toolTitle(merged)} (${d.why})`)
      if (d.escape) {
        /* Answered first, so the program hears no; then the process is ended, not left a moment to start it anyway. */
        setImmediate(() =>
          stopNow(ESCAPE, `${product} asked to start ${toolTitle(merged)}, which this run does not allow, so the run was stopped.`),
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
    /* Grok Build under careful never gets as far as a session (`needsTrusted`). */
    if (needsTrusted(cli, preset) && !carefulGrok) {
      failWith(NEEDS_TRUSTED_SAID, NEEDS_TRUSTED)
      kill()
      return finish({})
    }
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
    /* Grok Build: asking stays on for the session, whatever its config's default, and its own built-in agent runs, not one a config names. */
    const meta = cli === 'grok' ? { _meta: { yoloMode: false, autoMode: false, agentProfile: GROK_AGENT } } : {}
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
    /* A turn that ended well with a refused tool call never asked about and never finished: it was not left to the program to say. */
    const left = result?.stopReason === 'end_turn' ? [...doomed.values()][0] : null
    if (left) {
      stopNow(
        UNASKED,
        `${product} reported ${toolTitle(left)} without asking or saying it did not run, which ${preset} does not allow, so the run was stopped.`,
      )
      return
    }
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
