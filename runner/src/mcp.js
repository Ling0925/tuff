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
 */
import { readFileSync } from 'node:fs'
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
