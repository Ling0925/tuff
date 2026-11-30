/**
 * The person's own MCP servers that reach the same Tuff. A run is given
 * `tuff_agent`, Tuff signed in as the agent; but the CLI also loads the
 * servers the person set up, and a person's Claude Code is often connected
 * to Tuff as themselves. A prompt-injected run could write through that
 * connection as the person. So before each run the runner reads the CLI's
 * own config, finds every server with the configured server's address in
 * it, and cuts it off for that run: Claude Code by `--disallowedTools`,
 * Codex by turning the server off with `-c`. Nothing here writes to those
 * files, and a file that cannot be read or parsed is skipped — the run
 * still goes, with what could be found.
 *
 * Claude Code: `~/.claude.json` (or `$CLAUDE_CONFIG_DIR/.claude.json`), its
 * top-level `mcpServers` and those of the project entries for the working
 * folder and the folders above it; and `.mcp.json` in the working folder
 * and the folders above it. Codex: `~/.codex/config.toml` (or
 * `$CODEX_HOME/config.toml`) and `.codex/config.toml` in the working folder
 * and above, its `[mcp_servers.*]` tables — read with the little of TOML
 * they use, not a TOML parser.
 *
 * Antigravity (`agy`) has no switch that turns one server off for one run,
 * and a workspace's config cannot turn off a server of the person's own:
 * theirs wins by name. What it has is permission rules for one session
 * (`--settings`), and a deny rule holds in every mode, trusted included.
 * So a server of theirs that reaches this Tuff stays connected and every
 * one of its tools is denied, `mcp(<name>/*)` — tried against agy 1.5.18,
 * where the call ends "Permission denied … Matches user-configured deny
 * rule." It reads servers from `~/.gemini/config/mcp_config.json` (and the
 * older `~/.gemini/antigravity/mcp_config.json`), from each plugin in
 * `~/.gemini/config/plugins/<plugin>/`, named `<plugin>_<server>`, and
 * from `.agents/mcp_config.json` in every workspace folder — the working
 * folder and each folder added — all JSON with comments and trailing
 * commas allowed. A file that cannot be read as that is searched as text
 * for this Tuff's address, and if it is there the run does not start.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { MCP_NAME } from './fields.js'

/** The working folder and every folder above it. */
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

const read = (file) => {
  try {
    return readFileSync(file, 'utf8')
  } catch {
    return null
  }
}

const json = (file) => {
  const t = read(file)
  if (t === null) return null
  try {
    return JSON.parse(t)
  } catch {
    return null
  }
}

/* A host as compared: lower case, without a leading `www.`, with its port. */
const hostKey = (u) => `${u.hostname.toLowerCase().replace(/^www\./, '')}:${u.port || (u.protocol === 'http:' ? '80' : '443')}`

/** Every address written anywhere in a server's config — its url, an `npx mcp-remote <url>` argument, a header. */
function addresses(value, out = []) {
  if (typeof value === 'string') {
    for (const m of value.matchAll(/https?:\/\/[^\s"'<>]+/gi)) {
      try {
        out.push(new URL(m[0]))
      } catch {}
    }
  } else if (Array.isArray(value)) for (const v of value) addresses(v, out)
  else if (value && typeof value === 'object') for (const v of Object.values(value)) addresses(v, out)
  return out
}

/** Whether a server's config points at the configured Tuff. */
export function pointsAt(config, server) {
  const want = hostKey(new URL(server))
  return addresses(config).some((u) => hostKey(u) === want)
}

/** Claude Code's servers for a run in `dir`: name → config, every place it reads them from. */
export function claudeServers({ dir, home = homedir(), env = process.env }) {
  const out = new Map()
  const add = (servers) => {
    if (!servers || typeof servers !== 'object' || Array.isArray(servers)) return
    for (const [name, config] of Object.entries(servers)) if (!out.has(name)) out.set(name, config)
  }
  const ups = upwards(dir)
  const main = json(join(env.CLAUDE_CONFIG_DIR || home, '.claude.json'))
  if (main && typeof main === 'object') {
    add(main.mcpServers)
    const projects = main.projects && typeof main.projects === 'object' ? main.projects : {}
    for (const d of ups) add(projects[d]?.mcpServers)
  }
  for (const d of ups) add(json(join(d, '.mcp.json'))?.mcpServers)
  return out
}

/**
 * A TOML string or bare key, as Codex's config writes them: `"…"` with its
 * escapes, `'…'` literal, or bare. Enough for table names, keys and values
 * on one line; anything else is not understood and left out.
 */
function tomlStrings(text) {
  const out = []
  const re = /"((?:[^"\\]|\\.)*)"|'([^']*)'/g
  for (const m of text.matchAll(re)) {
    if (m[2] !== undefined) out.push(m[2])
    else {
      try {
        out.push(JSON.parse(`"${m[1]}"`))
      } catch {
        out.push(m[1])
      }
    }
  }
  return out
}

/** `a."b.c".d` → ['a', 'b.c', 'd']. */
function tomlKey(text) {
  const parts = []
  const re = /\s*(?:"((?:[^"\\]|\\.)*)"|'([^']*)'|([A-Za-z0-9_-]+))\s*(?:\.|$)/gy
  let m
  let at = 0
  while (at < text.length && (m = re.exec(text))) {
    parts.push(m[1] ?? m[2] ?? m[3])
    at = re.lastIndex
  }
  return at >= text.trim().length ? parts : null
}

/**
 * Every key of a TOML file, as `{ path, value, group }`: `path` the table's
 * keys and the key's own, `value` the text after `=` (an array or inline
 * table followed to its close across lines), `group` a number shared by the
 * keys of one `[[array]]` table and none of another. Enough to read a
 * setting, never a whole parser: a line it cannot read is passed over.
 */
export function tomlEntries(text) {
  const out = []
  let table = []
  let group = 0
  const lines = String(text).split(/\r?\n/)
  for (let i = 0; i < lines.length && out.length < 10000; i++) {
    let line = lines[i].trim()
    if (!line || line.startsWith('#')) continue
    const many = line.match(/^\[\[\s*([^[\]]+?)\s*\]\]\s*(?:#.*)?$/)
    if (many) {
      table = tomlKey(many[1]) ?? ['?']
      group++
      continue
    }
    const header = line.match(/^\[\s*([^[\]]+?)\s*\]\s*(?:#.*)?$/)
    if (header) {
      table = tomlKey(header[1]) ?? ['?']
      group++
      continue
    }
    const eq = line.indexOf('=')
    if (eq < 0) continue
    let depth = 0
    const count = (s) => {
      for (const ch of s.replace(/"(?:[^"\\]|\\.)*"|'[^']*'/g, '').replace(/#.*$/, '')) {
        if (ch === '[' || ch === '{') depth++
        else if (ch === ']' || ch === '}') depth--
      }
    }
    count(line.slice(eq + 1))
    while (depth > 0 && i + 1 < lines.length) {
      const next = lines[++i]
      line += `\n${next}`
      count(next)
    }
    const key = tomlKey(line.slice(0, eq).trim())
    if (!key) continue
    out.push({ path: [...table, ...key], value: line.slice(eq + 1).trim(), group })
  }
  return out
}

/** A TOML value's strings, quoted either way. */
export const tomlStringsOf = (text) => tomlStrings(text)

/**
 * What the runner needs from a Codex `config.toml`: each MCP server, as the
 * strings written in its table (its url, its command's arguments, its
 * headers); and the shell environment policy's `exclude` list, and whether
 * it uses `filters`. Multi-line arrays are followed to their close.
 */
export function parseCodexToml(text) {
  const servers = new Map()
  /* Each server's kind, from which of its keys says where it is. */
  const transports = new Map()
  const policy = { exclude: [], filters: false }
  let table = []
  const lines = String(text).split(/\r?\n/)
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim()
    if (!line || line.startsWith('#')) continue
    const header = line.match(/^\[\s*([^[\]]+?)\s*\]\s*(?:#.*)?$/)
    if (header) {
      table = tomlKey(header[1]) ?? ['?']
      if (table[0] === 'mcp_servers' && table[1] !== undefined && !servers.has(table[1])) servers.set(table[1], [])
      continue
    }
    if (line.startsWith('[[')) {
      table = ['?']
      continue
    }
    const eq = line.indexOf('=')
    if (eq < 0) continue
    /* A value that opens an array or a table and does not close on its line runs on. */
    let depth = 0
    const count = (s) => {
      for (const ch of s.replace(/"(?:[^"\\]|\\.)*"|'[^']*'/g, '')) {
        if (ch === '[' || ch === '{') depth++
        else if (ch === ']' || ch === '}') depth--
      }
    }
    count(line.slice(eq + 1))
    while (depth > 0 && i + 1 < lines.length) {
      const next = lines[++i]
      line += `\n${next}`
      count(next)
    }
    const key = tomlKey(line.slice(0, eq).trim())
    if (!key) continue
    const path = [...table, ...key]
    const value = line.slice(eq + 1)
    if (path[0] === 'mcp_servers' && path.length >= 2) {
      if (!servers.has(path[1])) servers.set(path[1], [])
      servers.get(path[1]).push(...tomlStrings(value))
      if (path.length === 3 && path[2] === 'url') transports.set(path[1], 'http')
      else if (path.length === 3 && path[2] === 'command' && !transports.has(path[1])) transports.set(path[1], 'stdio')
    } else if (path[0] === 'shell_environment_policy') {
      if (path[1] === 'exclude' && path.length === 2) policy.exclude = tomlStrings(value)
      if (path[1] === 'filters') policy.filters = true
    }
  }
  return { servers, policy, transports }
}

/** Codex's servers and environment policy for a run in `dir`, from every file it reads. */
export function codexConfig({ dir, home = homedir(), env = process.env }) {
  const servers = new Map()
  const policy = { exclude: [], filters: false }
  const files = [join(env.CODEX_HOME || join(home, '.codex'), 'config.toml'), ...upwards(dir).map((d) => join(d, '.codex', 'config.toml'))]
  for (const file of files) {
    const t = read(file)
    if (t === null) continue
    let parsed
    try {
      parsed = parseCodexToml(t)
    } catch {
      continue
    }
    for (const [name, strings] of parsed.servers) servers.set(name, [...(servers.get(name) ?? []), ...strings])
    /* The home file is the person's policy; a project's says more. */
    for (const p of parsed.policy.exclude) if (!policy.exclude.includes(p)) policy.exclude.push(p)
    policy.filters ||= parsed.policy.filters
  }
  return { servers, policy }
}

/** Claude Code's name for a server in its tools' names: `mcp__<name>__<tool>`, with anything else made `_`. */
export const claudeToolPrefix = (name) => String(name).replace(/[^a-zA-Z0-9_-]/g, '_')

/* A name Codex can be told about with `-c mcp_servers.<name>.…`, which it
   splits at dots; Codex allows no others in a server's name either. */
const CODEX_NAME = /^[A-Za-z0-9_-]+$/

/**
 * What a run in `dir` must cut off. For Claude Code: the tool prefixes of
 * the person's servers that reach this Tuff, and whether one of them is
 * itself called `tuff_agent` — which no rule can tell from the agent's own,
 * so the run then loads no server of the person's at all. For Codex: the
 * names to turn off (with `all`, every server of the person's), and the
 * environment policy the agent's token is kept out of the shell with.
 */
export function isolation(cli, { dir, server, home, env, all = false }) {
  if (cli === 'claude') {
    const cut = []
    let clash = false
    for (const [name, config] of claudeServers({ dir, home, env })) {
      if (!pointsAt(config, server)) continue
      const prefix = claudeToolPrefix(name)
      if (prefix === MCP_NAME) clash = true
      else if (!cut.includes(prefix)) cut.push(prefix)
    }
    return { cut, clash }
  }
  const { servers, policy } = codexConfig({ dir, home, env })
  const cut = []
  for (const [name, strings] of servers) {
    if (name === MCP_NAME || !CODEX_NAME.test(name)) continue
    if (all || pointsAt(strings, server)) cut.push(name)
  }
  return { cut, policy }
}

/* ------------------------------------------------------------ Antigravity */

/**
 * JSON as Antigravity reads its config: a byte-order mark, `//` and
 * block comments, and trailing commas allowed. `undefined` when it is not
 * even that.
 */
export function jsonc(text) {
  if (typeof text !== 'string') return undefined
  const t = text.replace(/^﻿/, '')
  /* Comments out, strings kept whole and set aside, so nothing inside a
     string is taken for a comment or a trailing comma. */
  const strings = []
  let bare = ''
  let i = 0
  while (i < t.length) {
    const ch = t[i]
    if (ch === '"') {
      let j = i + 1
      while (j < t.length && t[j] !== '"') j += t[j] === '\\' ? 2 : 1
      bare += `"${strings.push(t.slice(i, j + 1)) - 1}"`
      i = j + 1
    } else if (ch === '/' && t[i + 1] === '/') {
      while (i < t.length && t[i] !== '\n') i++
    } else if (ch === '/' && t[i + 1] === '*') {
      const end = t.indexOf('*/', i + 2)
      i = end < 0 ? t.length : end + 2
    } else {
      bare += ch
      i++
    }
  }
  const fixed = bare.replace(/,(\s*[}\]])/g, '$1').replace(/"(\d+)"/g, (_, n) => strings[Number(n)])
  try {
    return JSON.parse(fixed)
  } catch {
    return undefined
  }
}

const objectOf = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null)

/** `~/.gemini`, where Antigravity keeps the person's own config. */
export const geminiHome = (home) => join(home, '.gemini')

/** The files in a plugin's folder that can name its MCP servers. */
const PLUGIN_FILES = [
  'mcp_config.json',
  'mcp.json',
  '.mcp.json',
  'gemini-extension.json',
  'plugin.json',
  '.antigravity-plugin/mcp_config.json',
]

/**
 * Antigravity's servers for a run in `dir` with `more` folders: each as
 * `{ names, config, source }` — `names` every name a rule may know it by
 * (a plugin's as `<plugin>_<server>`, and its own name besides) — and the
 * files that are there but could not be read as JSON, with their text.
 */
export function agyServers({ dir, more = [], home = homedir() }) {
  const servers = []
  const unreadable = []
  const g = geminiHome(home)
  const load = (file) => {
    const t = read(file)
    if (t === null) return null
    const v = jsonc(t)
    if (v === undefined) {
      unreadable.push({ file, text: t })
      return null
    }
    return objectOf(v)
  }
  const add = (map, source, prefix = null) => {
    for (const [name, config] of Object.entries(objectOf(map) ?? {})) {
      servers.push({ names: prefix ? [`${prefix}_${name}`, name] : [name], config, source })
    }
  }
  for (const file of [join(g, 'config', 'mcp_config.json'), join(g, 'antigravity', 'mcp_config.json')]) add(load(file)?.mcpServers, 'user')

  const plugins = join(g, 'config', 'plugins')
  let entries = []
  try {
    entries = readdirSync(plugins, { withFileTypes: true })
  } catch {}
  for (const e of entries.slice(0, 200)) {
    if (!(e.isDirectory() || e.isSymbolicLink())) continue
    const root = join(plugins, e.name)
    const prefixes = new Set([e.name])
    const files = [...PLUGIN_FILES]
    const manifest = load(join(root, 'plugin.json'))
    if (typeof manifest?.name === 'string' && manifest.name) prefixes.add(manifest.name)
    /* A manifest may point at its servers' file; only one inside the plugin is read. */
    if (typeof manifest?.mcpServers === 'string') {
      const p = resolve(root, manifest.mcpServers)
      if (p.startsWith(`${root}/`)) files.push(p.slice(root.length + 1))
    }
    for (const f of new Set(files)) {
      const v = f === 'plugin.json' ? manifest : load(join(root, f))
      if (!v) continue
      const map = objectOf(v.mcpServers) ?? (f.endsWith('.mcp.json') ? v : null)
      for (const prefix of prefixes) add(map, `plugin:${e.name}`, prefix)
    }
  }

  const seen = new Set()
  for (const d of [dir, ...more]) {
    for (const up of upwards(d)) {
      if (seen.has(up)) continue
      seen.add(up)
      for (const sub of ['.agents', '_agents']) add(load(join(up, sub, 'mcp_config.json'))?.mcpServers, 'project')
    }
  }
  return { servers, unreadable }
}

/* A name a deny rule can hold: `mcp(<name>/*)` with nothing in it that
   could close the rule or widen it. */
const AGY_NAME = /^[A-Za-z0-9_.-]{1,100}$/

/* A name as the terminal says it: one line, short. */
const shown = (n) =>
  String(n)
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, '')
    .slice(0, 100)

/** The names Antigravity has connected to before, from its own cache of their tools: for `all`, which denies each. */
function agyCached(home) {
  const out = []
  for (const sub of ['antigravity-cli', 'antigravity']) {
    try {
      for (const e of readdirSync(join(geminiHome(home), sub, 'mcp'), { withFileTypes: true })) if (e.isDirectory()) out.push(e.name)
    } catch {}
  }
  return out
}

/**
 * What a run of Antigravity must deny, or why it cannot start. `deny`:
 * the names of the person's servers that reach this Tuff (with `all`,
 * every server of theirs that can be named). `refuse`: what stops the run
 * — a server of theirs called `tuff_agent`, which would stand in front of
 * the agent's own, since theirs wins by name; one that reaches this Tuff
 * under a name no rule can hold; a config file that names this Tuff but
 * cannot be read. `skipped`: servers of theirs, not this Tuff, that `all`
 * could not name.
 */
export function agyIsolation({ dir, more = [], server, home = homedir(), all = false }) {
  const { servers, unreadable } = agyServers({ dir, more, home })
  const deny = []
  const refuse = []
  const skipped = []
  const put = (list, v) => {
    if (!list.includes(v)) list.push(v)
  }
  for (const { names, config } of servers) {
    if (names.includes(MCP_NAME)) {
      if (!refuse.some((r) => r.why === 'clash')) refuse.push({ name: MCP_NAME, why: 'clash' })
      continue
    }
    let ours = false
    try {
      ours = pointsAt(config, server)
    } catch {}
    if (!ours && !all) continue
    for (const name of names) {
      if (AGY_NAME.test(name)) put(deny, name)
      else if (ours) refuse.push({ name: shown(name), why: 'name' })
      else put(skipped, shown(name))
    }
  }
  for (const { file, text } of unreadable) if (pointsAt(text, server)) refuse.push({ file, why: 'unreadable' })
  if (all) for (const name of agyCached(home)) if (name !== MCP_NAME && AGY_NAME.test(name)) put(deny, name)
  return { deny, refuse, skipped }
}

/**
 * The settings Antigravity is given for one run (`--settings`, never
 * saved): the person's own permission rules from
 * `~/.gemini/antigravity-cli/settings.json` kept — a key given here may
 * stand in place of theirs — with the agent's server allowed in careful,
 * where nobody is there to answer a prompt, and every server in `deny`
 * denied whole. Deny wins over ask and allow, theirs included.
 */
export function agySettings({ deny = [], preset = 'careful', home = homedir() } = {}) {
  const file = jsonc(read(join(geminiHome(home), 'antigravity-cli', 'settings.json')) ?? '')
  const theirs = objectOf(objectOf(file)?.permissions) ?? {}
  const list = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [])
  const allow = list(theirs.allow)
  if (preset !== 'trusted') allow.push(`mcp(${MCP_NAME}/*)`)
  const denied = [...list(theirs.deny), ...deny.filter((n) => AGY_NAME.test(n) && n !== MCP_NAME).map((n) => `mcp(${n}/*)`)]
  return { permissions: { allow, ask: list(theirs.ask), deny: denied } }
}
