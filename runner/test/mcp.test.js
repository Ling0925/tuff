/* The person's MCP configs are written into temp homes and folders here;
   the machine's own are never read. */
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { claudeServers, claudeToolPrefix, codexConfig, isolation, parseCodexToml, pointsAt } from '../src/mcp.js'
import { tmp } from './helpers.js'

const SERVER = 'https://usetuff.com'
const env = { CLAUDE_CONFIG_DIR: '', CODEX_HOME: '' }

test('a server points at this Tuff by any address in its config: its url, an mcp-remote argument, a www.', () => {
  assert.ok(pointsAt({ type: 'http', url: 'https://usetuff.com/mcp' }, SERVER))
  assert.ok(pointsAt({ command: 'npx', args: ['-y', 'mcp-remote', 'https://www.usetuff.com/mcp'] }, SERVER))
  assert.ok(pointsAt(['npx', 'mcp-remote@latest', 'https://USETUFF.com/mcp?x=1'], SERVER))
  assert.ok(!pointsAt({ url: 'https://usetuff.com.evil.example/mcp' }, SERVER))
  assert.ok(!pointsAt({ url: 'https://example.com/?next=usetuff.com' }, SERVER))
  assert.ok(!pointsAt({ url: 'http://localhost:4000/mcp' }, 'http://localhost:3000'), 'another port is another server')
  assert.ok(pointsAt({ url: 'http://localhost:3000/mcp' }, 'http://localhost:3000'))
})

test('Claude Code’s servers: ~/.claude.json at the top and for this folder and those above it, and .mcp.json up the tree', () => {
  const home = tmp()
  const root = tmp()
  const dir = join(root, 'app', 'web')
  mkdirSync(dir, { recursive: true })
  writeFileSync(
    join(home, '.claude.json'),
    JSON.stringify({
      mcpServers: { tuff: { type: 'http', url: 'https://usetuff.com/mcp' }, figma: { url: 'https://figma.com/mcp' } },
      projects: {
        [join(root, 'app')]: { mcpServers: { 'tuff (me)': { command: 'npx', args: ['mcp-remote', 'https://usetuff.com/mcp'] } } },
        '/elsewhere': { mcpServers: { other: { url: 'https://usetuff.com/mcp' } } },
      },
    }),
  )
  writeFileSync(join(root, '.mcp.json'), JSON.stringify({ mcpServers: { 'project.tuff': { url: 'https://usetuff.com/mcp' } } }))
  assert.deepEqual([...claudeServers({ dir, home, env }).keys()].sort(), ['figma', 'project.tuff', 'tuff', 'tuff (me)'])
  const cut = isolation('claude', { dir, server: SERVER, home, env })
  assert.deepEqual(cut.cut.sort(), ['project_tuff', 'tuff', 'tuff__me_'])
  assert.equal(cut.clash, false)
  assert.equal(claudeToolPrefix('claude.ai Tuff'), 'claude_ai_Tuff')
})

test('CLAUDE_CONFIG_DIR moves ~/.claude.json, and a server of the person’s called tuff_agent is a clash', () => {
  const home = tmp()
  const config = tmp()
  writeFileSync(join(config, '.claude.json'), JSON.stringify({ mcpServers: { tuff_agent: { url: 'https://usetuff.com/mcp' } } }))
  const cut = isolation('claude', { dir: tmp(), server: SERVER, home, env: { CLAUDE_CONFIG_DIR: config } })
  assert.deepEqual(cut, { cut: [], clash: true })
})

test('a config that is missing or broken is skipped, not fatal', () => {
  const home = tmp()
  writeFileSync(join(home, '.claude.json'), '{ not json')
  mkdirSync(join(home, '.codex'))
  writeFileSync(join(home, '.codex', 'config.toml'), '[[[ ]]] = = "')
  assert.deepEqual(isolation('claude', { dir: tmp(), server: SERVER, home, env }), { cut: [], clash: false })
  assert.deepEqual(isolation('codex', { dir: tmp(), server: SERVER, home, env }).cut, [])
})

const TOML = `
model = "gpt-5"
# a comment with [mcp_servers.fake] in it

[shell_environment_policy]
inherit = "all"
exclude = [
  "AWS_*", # theirs
  "AZURE_*",
]

[mcp_servers.tuff]
url = "https://usetuff.com/mcp"
bearer_token_env_var = "MY_TUFF"

[mcp_servers."tuff-remote"]
command = "npx"
args = [
  "-y",
  "mcp-remote",
  'https://usetuff.com/mcp',
]

[mcp_servers.figma]
url = "https://mcp.figma.com/mcp"

[mcp_servers]
inline = { url = "https://usetuff.com/mcp" }

[profiles.x]
url = "https://usetuff.com/mcp"
`

test('Codex’s config.toml: its servers’ strings and the environment policy, without a TOML parser', () => {
  const { servers, policy } = parseCodexToml(`mcp_servers.dotted.url = "https://usetuff.com/mcp"\n${TOML}`)
  assert.deepEqual([...servers.keys()], ['dotted', 'tuff', 'tuff-remote', 'figma', 'inline'])
  assert.deepEqual(servers.get('tuff-remote'), ['npx', '-y', 'mcp-remote', 'https://usetuff.com/mcp'])
  assert.deepEqual(policy, { exclude: ['AWS_*', 'AZURE_*'], filters: false })
  assert.equal(parseCodexToml('[shell_environment_policy.filters]\n"AWS_*" = "exclude"\n').policy.filters, true)
})

test('Codex: the servers that reach this Tuff, from CODEX_HOME and the project’s .codex, and all of them when asked', () => {
  const home = tmp()
  const codexHome = tmp()
  writeFileSync(join(codexHome, 'config.toml'), TOML)
  const dir = tmp()
  mkdirSync(join(dir, '.codex'))
  writeFileSync(
    join(dir, '.codex', 'config.toml'),
    '[mcp_servers.local]\nurl = "https://usetuff.com/mcp"\n[mcp_servers."a.b"]\nurl = "https://usetuff.com/mcp"\n',
  )
  const e = { CODEX_HOME: codexHome }
  assert.deepEqual(codexConfig({ dir, home, env: e }).policy.exclude, ['AWS_*', 'AZURE_*'])
  const cut = isolation('codex', { dir, server: SERVER, home, env: e })
  assert.deepEqual(cut.cut, ['tuff', 'tuff-remote', 'inline', 'local'], 'a name Codex cannot be told about is left out')
  assert.deepEqual(cut.policy, { exclude: ['AWS_*', 'AZURE_*'], filters: false })
  assert.deepEqual(isolation('codex', { dir, server: SERVER, home, env: e, all: true }).cut, [
    'tuff',
    'tuff-remote',
    'figma',
    'inline',
    'local',
  ])
})
