import assert from 'node:assert/strict'
import { mkdirSync, symlinkSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { CLAUDE_MIN, compareVersions, findCli, forHello, isOutdated, parseShell, parseVersion, probe, shellCache } from '../src/cli.js'
import { stub, tmp } from './helpers.js'

test('versions are read from what --version prints and compared as numbers', () => {
  assert.equal(parseVersion('2.1.332 (Claude Code)'), '2.1.332')
  assert.equal(parseVersion('codex-cli 0.63.0'), '0.63.0')
  assert.equal(parseVersion('no version'), null)
  assert.equal(compareVersions('2.1.74', '2.1.300'), -1)
  assert.equal(compareVersions('2.10.0', '2.9.9'), 1)
  assert.equal(isOutdated('claude', '2.1.74'), true)
  assert.equal(isOutdated('claude', CLAUDE_MIN), false)
  assert.equal(isOutdated('codex', '0.0.1'), false, 'Codex has no minimum')
  assert.equal(isOutdated('claude', null), false)
})

test('several copies on PATH: every one reported, the newest taken, a symlink to one counted once', async () => {
  const root = tmp()
  const [a, b, c] = ['a', 'b', 'c'].map((d) => {
    mkdirSync(join(root, d))
    return join(root, d)
  })
  const old = stub(a, 'claude', { version: '2.1.74 (Claude Code)' })
  const fresh = stub(b, 'claude', { version: '2.1.332 (Claude Code)' })
  symlinkSync(fresh, join(c, 'claude'))
  const found = await findCli('claude', { env: { PATH: [a, b, c].join(':'), HOME: root } })
  assert.equal(found.path, fresh)
  assert.equal(found.version, '2.1.332')
  assert.equal(found.outdated, false)
  assert.deepEqual(found.others, [old])
  assert.deepEqual(
    found.copies.map((x) => [x.path, x.version, x.outdated]),
    [
      [old, '2.1.74', true],
      [fresh, '2.1.332', false],
    ],
  )
  assert.deepEqual(forHello({ claude: found, codex: null }), [
    { name: 'claude', version: '2.1.332', path: fresh, outdated: false, others: [old] },
  ])
})

test('a path in the settings wins, even over a newer copy on PATH', async () => {
  const root = tmp()
  const onPath = stub(root, 'claude', { version: '2.1.400' })
  const mine = join(tmp(), 'claude')
  stub(join(mine, '..'), 'claude', { version: '2.1.74' })
  const found = await findCli('claude', { env: { PATH: root, HOME: root }, explicit: mine })
  assert.equal(found.path, mine)
  assert.equal(found.outdated, true)
  assert.ok(!found.others.includes(onPath))
})

test('a path in the settings that is not there is reported missing', async () => {
  const found = await findCli('claude', { env: { PATH: '', HOME: tmp() }, explicit: '/nowhere/claude' })
  assert.equal(found.missing, true)
  assert.deepEqual(forHello({ claude: found }), [])
})

test('not on PATH: the login shell is asked, once, and its PATH and aliases are searched', async () => {
  const shellDir = tmp()
  const viaPath = stub(shellDir, 'claude')
  const aliasDir = tmp()
  const viaAlias = stub(aliasDir, 'codex', { version: 'codex-cli 0.63.0' })
  let asked = 0
  const shell = shellCache({
    ask: async () => {
      asked++
      return { path: `/usr/bin:${shellDir}`, found: [viaAlias] }
    },
  })
  const env = { PATH: '/usr/bin:/bin', HOME: tmp(), SHELL: '/bin/zsh' }
  const found = await probe({ env, shell })
  assert.equal(found.claude.path, viaPath)
  assert.equal(found.codex.path, viaAlias)
  assert.equal(asked, 1, 'one question for both names')
})

test('the login shell’s answer is kept half an hour, and asked again when PATH, SHELL or HOME change', async () => {
  let asked = 0
  let now = 0
  const shell = shellCache({
    ask: async () => {
      asked++
      return { path: '', found: [] }
    },
    now: () => now,
  })
  const env = { PATH: '/a', SHELL: '/bin/zsh', HOME: '/h' }
  await shell(env)
  await shell(env)
  assert.equal(asked, 1)
  now = 29 * 60 * 1000
  await shell(env)
  assert.equal(asked, 1)
  now = 31 * 60 * 1000
  await shell(env)
  assert.equal(asked, 2)
  await shell({ ...env, PATH: '/b' })
  assert.equal(asked, 3)
  await shell({ ...env, PATH: '/b', HOME: '/g' })
  assert.equal(asked, 4)
})

test('what an interactive shell prints around the answer is ignored; an alias is a path', () => {
  const out = [
    'Welcome back! oh-my-zsh is up to date',
    '__TUFF_ENV__',
    'HOME=/Users/x',
    'PATH=/Users/x/.nvm/versions/node/v22/bin:/usr/bin',
    'SHELL=/bin/zsh',
    '__TUFF_CMD__',
    'alias claude=/Users/x/.claude/local/claude',
    '/Users/x/.nvm/versions/node/v22/bin/codex',
    '__TUFF_END__',
    'bye',
  ].join('\n')
  assert.deepEqual(parseShell(out), {
    path: '/Users/x/.nvm/versions/node/v22/bin:/usr/bin',
    found: ['/Users/x/.claude/local/claude', '/Users/x/.nvm/versions/node/v22/bin/codex'],
  })
  assert.deepEqual(parseShell("__TUFF_ENV__\nPATH=/a\n__TUFF_CMD__\nalias claude='/opt/c/claude'\n__TUFF_END__").found, ['/opt/c/claude'])
  assert.equal(parseShell('nothing here'), null)
})

test('nowhere at all: nothing found', async () => {
  const found = await findCli('codex', { env: { PATH: tmp(), HOME: tmp() }, shell: async () => null })
  assert.equal(found, null)
})
