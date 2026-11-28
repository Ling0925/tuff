/**
 * Settings: `~/.config/tuff/runner.json`, then the environment's
 * `TUFF_TOKEN`, then flags, each over the one before. Nothing the server
 * sends is read here: the preset, the folder, the CLI, its path and whether
 * output is sent are the machine's.
 *
 * Two of them are taken only from the file — `"preset": "trusted"` and
 * `"send_output": true` — never from a flag. Both widen what the agent may
 * do or what leaves the machine, and a command line is the thing people
 * copy from a page, a chat or a README without reading it to the end;
 * writing one line in a file is a decision somebody made on this machine.
 * `--preset careful` is a flag, since it can only narrow. `"isolate_mcp":
 * false` is file-only for the same reason.
 */
import { readFileSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { isAbsolute, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { isLocalHost } from './fields.js'

export const DEFAULT_SERVER = 'https://usetuff.com'
export const MAX_RUNS = 8

export const configPath = (home = homedir()) => join(home, '.config', 'tuff', 'runner.json')

export const FLAGS = {
  server: { type: 'string' },
  token: { type: 'string' },
  cli: { type: 'string' },
  dir: { type: 'string' },
  max: { type: 'string' },
  preset: { type: 'string' },
  'claude-path': { type: 'string' },
  'codex-path': { type: 'string' },
  config: { type: 'string' },
  help: { type: 'boolean', short: 'h' },
  version: { type: 'boolean', short: 'v' },
}

export class SettingsError extends Error {}

export function parseFlags(args) {
  try {
    return parseArgs({ args, options: FLAGS, allowPositionals: true, strict: true })
  } catch (e) {
    throw new SettingsError(`${e.message}. See tuff-runner --help.`)
  }
}

const expand = (p, home) => (p === '~' ? home : p.startsWith('~/') ? join(home, p.slice(2)) : p)

export function readFile(path) {
  let text
  try {
    text = readFileSync(path, 'utf8')
  } catch (e) {
    if (e.code === 'ENOENT') return {}
    throw new SettingsError(`Could not read ${path}: ${e.message}`)
  }
  try {
    const v = JSON.parse(text)
    if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('not an object')
    return v
  } catch (e) {
    throw new SettingsError(`${path} is not valid JSON (${e.message}).`)
  }
}

/**
 * The settings a run uses, checked. `values` are the parsed flags; `cwd`
 * is where a folder that is not given defaults to.
 */
export function load({ values = {}, env = process.env, home = env.HOME || homedir(), cwd = process.cwd() } = {}) {
  const file = values.config ? resolve(cwd, expand(values.config, home)) : configPath(home)
  const f = readFile(file)

  if (values.preset === 'trusted') {
    throw new SettingsError(`The trusted preset is taken only from the settings file. Add "preset": "trusted" to ${file} if you mean it.`)
  }

  const s = {
    file,
    server: values.server ?? f.server ?? DEFAULT_SERVER,
    token: values.token ?? env.TUFF_TOKEN ?? f.token ?? null,
    cli: values.cli ?? f.cli ?? 'claude',
    dir: values.dir ?? f.dir ?? cwd,
    max: values.max ?? f.max ?? 1,
    preset: values.preset ?? f.preset ?? 'careful',
    send_output: f.send_output === true,
    /* Under trusted a run loads no MCP server of the person's but the
       agent's own; `"isolate_mcp": false` in the file lets them back. Only
       the file can widen it, as with trusted itself. */
    isolate_mcp: f.isolate_mcp !== false,
    claude_path: values['claude-path'] ?? f.claude_path ?? null,
    codex_path: values['codex-path'] ?? f.codex_path ?? null,
  }

  let url
  try {
    url = new URL(String(s.server))
  } catch {
    throw new SettingsError(`The server ${s.server} is not an address.`)
  }
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && isLocalHost(url.hostname))) {
    throw new SettingsError(
      'The server must be https:// — http:// only for a server on this machine, since the token goes with every call.',
    )
  }
  s.server = url.origin

  if (typeof s.token !== 'string' || !s.token.trim()) {
    throw new SettingsError(`No token. Set TUFF_TOKEN, or put "token" in ${file}. The agent's page in Tuff gives it.`)
  }
  s.token = s.token.trim()

  if (s.cli !== 'claude' && s.cli !== 'codex') throw new SettingsError(`--cli is claude or codex, not ${s.cli}.`)
  if (s.preset !== 'careful' && s.preset !== 'trusted') throw new SettingsError(`The preset is careful or trusted, not ${s.preset}.`)

  const max = Number(s.max)
  if (!Number.isInteger(max) || max < 1 || max > MAX_RUNS) throw new SettingsError(`--max is a whole number from 1 to ${MAX_RUNS}.`)
  s.max = max

  s.dir = resolve(cwd, expand(String(s.dir), home))
  let isDir = false
  try {
    isDir = statSync(s.dir).isDirectory()
  } catch {}
  if (!isDir) throw new SettingsError(`The folder ${s.dir} does not exist.`)

  for (const k of ['claude_path', 'codex_path']) {
    if (s[k] === null) continue
    if (typeof s[k] !== 'string' || !isAbsolute(expand(s[k], home))) throw new SettingsError(`${k} must be an absolute path.`)
    s[k] = expand(s[k], home)
  }
  return s
}
