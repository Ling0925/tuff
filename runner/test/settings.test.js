import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { main } from '../src/main.js'
import { configPath, load, parseFlags, SettingsError } from '../src/settings.js'
import { tmp } from './helpers.js'

function home(file) {
  const h = tmp()
  if (file) {
    mkdirSync(join(h, '.config', 'tuff'), { recursive: true })
    writeFileSync(configPath(h), JSON.stringify(file))
  }
  return h
}

const flags = (...a) => parseFlags(a).values

test('defaults, the file, TUFF_TOKEN and flags, each over the one before', () => {
  const h = home({ token: 'from_file', cli: 'codex', max: 2 })
  const cwd = tmp()
  const s = load({ values: {}, env: {}, home: h, cwd })
  assert.equal(s.server, 'https://usetuff.com')
  assert.equal(s.token, 'from_file')
  assert.equal(s.cli, 'codex')
  assert.equal(s.max, 2)
  assert.equal(s.dir, cwd)
  assert.equal(s.preset, 'careful')
  assert.equal(s.send_output, false)
  assert.equal(load({ values: {}, env: { TUFF_TOKEN: 'from_env' }, home: h, cwd }).token, 'from_env')
  const f = load({
    values: flags('--token', 'flag', '--cli', 'claude', '--max', '3', '--dir', '~'),
    env: { TUFF_TOKEN: 'x' },
    home: h,
    cwd,
  })
  assert.equal(f.token, 'flag')
  assert.equal(f.cli, 'claude')
  assert.equal(f.max, 3)
  assert.equal(f.dir, h)
})

test('trusted and send_output come only from the settings file', () => {
  const h = home({ token: 't' })
  assert.throws(() => load({ values: flags('--preset', 'trusted'), env: {}, home: h, cwd: h }), /only from the settings file/)
  assert.throws(() => parseFlags(['--send-output']), SettingsError)
  const t = home({ token: 't', preset: 'trusted', send_output: true })
  const s = load({ values: {}, env: {}, home: t, cwd: t })
  assert.equal(s.preset, 'trusted')
  assert.equal(s.send_output, true)
  assert.equal(load({ values: flags('--preset', 'careful'), env: {}, home: t, cwd: t }).preset, 'careful', 'a flag can narrow it')
  assert.equal(load({ values: {}, env: {}, home: home({ token: 't', send_output: 'yes' }), cwd: t }).send_output, false)
})

test('what is refused, and said so', () => {
  const h = home()
  const l =
    (v, env = { TUFF_TOKEN: 't' }) =>
    () =>
      load({ values: v, env, home: h, cwd: h })
  assert.throws(l({}, {}), /No token/)
  assert.throws(l(flags('--server', 'http://usetuff.com')), /https/)
  assert.throws(l(flags('--server', 'not a url')), /not an address/)
  assert.throws(l(flags('--cli', 'bash')), /claude, codex, agy, grok or cursor/)
  assert.throws(l(flags('--max', '0')), /1 to 8/)
  assert.throws(l(flags('--max', '1.5')), /1 to 8/)
  assert.throws(l(flags('--dir', '/no/such/folder')), /does not exist/)
  assert.throws(l(flags('--claude-path', 'claude')), /absolute/)
  assert.throws(() => parseFlags(['--nope']), /tuff-runner --help/)
  assert.equal(
    load({ values: flags('--server', 'http://localhost:3000/'), env: { TUFF_TOKEN: 't' }, home: h, cwd: h }).server,
    'http://localhost:3000',
  )
})

test('a broken settings file is said to be broken', () => {
  const h = tmp()
  mkdirSync(join(h, '.config', 'tuff'), { recursive: true })
  writeFileSync(configPath(h), '{ nope')
  assert.throws(() => load({ values: {}, env: { TUFF_TOKEN: 't' }, home: h, cwd: h }), /not valid JSON/)
})

test('--help, --version and a wrong command', async () => {
  const out = []
  const log = (l) => out.push(l)
  assert.equal(await main(['--version'], { log }), 0)
  assert.match(out.pop(), /^\d+\.\d+\.\d+$/)
  assert.equal(await main(['--help'], { log }), 0)
  assert.match(out.pop(), /TUFF_TOKEN=tok_… npx -y @usetuff\/runner\n.*npx -y @usetuff\/runner install/)
  assert.equal(await main(['frobnicate'], { log, env: { HOME: tmp() } }), 2)
  assert.equal(await main(['--preset', 'trusted', '--token', 't'], { log, env: { HOME: tmp() } }), 78)
})
