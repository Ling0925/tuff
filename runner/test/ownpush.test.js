import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { chmodSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { after, test } from 'node:test'
import { claudeRules, GATE_PROGRAM, gateSays, gitLock, LOCK_SCHEME, promptLine, refused } from '../src/approvals.js'
import { argv } from '../src/fields.js'
import { judge } from '../src/guard.js'
import { runRoom } from '../src/proxy.js'
import { childEnv, OWN_PUSH_UNKNOWN } from '../src/run.js'
import { aRun, fakeTuff, records, runnerFor, stub, tmp, until } from './helpers.js'

/*
 * Pushing to its own branches without asking, issue #33,
 * With the agent's switch on, the lock
 * stays and its transport is the runner's helper, which lets by only a
 * fast-forward or a new branch other than the default one in the run's own
 * repository. Each spelling below is one an agent could try.
 */

const dirs = []
after(() => {
  for (const d of dirs) rmSync(d, { recursive: true, force: true })
})

/* ------------------------------------------------------- the runner's answer */

const RULES = { repo: 'acme/web', branch: 'trunk' }
const says = (push, more = {}) =>
  gateSays({ stage: 'push', url: 'https://github.com/acme/web.git', real: 'https://github.com/acme/web.git', push, ...more }, RULES)

test('the runner lets by a new branch or a fast-forward to a branch other than the default one in its own repository, and nothing else', () => {
  for (const ok of [
    ['refs/heads/feature:refs/heads/feature'],
    ['HEAD:refs/heads/feature'],
    ['HEAD:refs/heads/tuf-628/push-own'],
    ['0123456789abcdef0123456789abcdef01234567:refs/heads/x'],
    ['refs/heads/a:refs/heads/a', 'refs/heads/b:refs/heads/b'],
  ])
    assert.deepEqual(says(ok), { allow: true }, ok.join(' '))
  for (const url of [
    'https://github.com/acme/web',
    'https://github.com/ACME/Web.git',
    'https://x-access-token:abc@github.com/acme/web.git',
    'git@github.com:acme/web.git',
    'ssh://git@github.com/acme/web',
  ])
    assert.deepEqual(gateSays({ stage: 'push', url, real: url, push: ['HEAD:refs/heads/x'] }, RULES), { allow: true }, url)
  assert.deepEqual(gateSays({ stage: 'list', url: 'git@github.com:acme/web.git' }, RULES), { allow: true })

  const held = (push, more, why) => {
    const said = says(push, more)
    assert.ok(said.deny, `${push.join(' ')} ${JSON.stringify(more ?? {})}`)
    assert.match(said.deny, /^Refused by the Tuff runner: /)
    assert.match(said.deny, /ask_approval \(kind git\.push\)/)
    if (why) assert.match(said.deny, why)
  }
  /* The default branch, as GitHub said it, and main and master always, in any case. */
  held(['HEAD:refs/heads/trunk'], {}, /trunk, the default branch/)
  held(['HEAD:refs/heads/TRUNK'])
  held(['HEAD:refs/heads/main'])
  held(['refs/heads/x:refs/heads/Master'])
  /* All of a push or none of it. */
  held(['refs/heads/a:refs/heads/a', 'HEAD:refs/heads/main'])
  /* Forced, by `+` or by a lease. */
  held(['+refs/heads/feature:refs/heads/feature'], {}, /forced/)
  held(['refs/heads/feature:refs/heads/feature'], { cas: true }, /forced/)
  /* Deleting, a tag, anything but a branch. */
  held([':refs/heads/feature'], {}, /deleting/)
  held(['refs/tags/v1:refs/tags/v1'], {}, /tag/)
  held(['HEAD:refs/notes/x'])
  held(['HEAD:refs/heads/HEAD'])
  held(['HEAD:refs/heads/a..b'])
  held(['HEAD:refs/heads/.hidden'])
  held(['HEAD:refs/heads/x.lock'])
  held(['--force:refs/heads/x'])
  held(['HEAD refs/heads/x'])
  held([])
  held(Array.from({ length: 51 }, (_, i) => `HEAD:refs/heads/b${i}`))
  /* Anywhere but its own repository — by the URL git handed over, or where insteadOf sends it. */
  held(['HEAD:refs/heads/x'], { url: 'https://github.com/acme/other.git', real: 'https://github.com/acme/other.git' }, /acme\/web/)
  held(['HEAD:refs/heads/x'], { url: 'https://github.com.evil.example/acme/web.git', real: 'https://github.com.evil.example/acme/web.git' })
  held(['HEAD:refs/heads/x'], { real: 'https://mirror.example.com/acme/web.git' })
  held(['HEAD:refs/heads/x'], { real: '' })
  held(['HEAD:refs/heads/x'], { url: '--upload-pack=touch x', real: '--upload-pack=touch x' })
  held(['HEAD:refs/heads/x'], { url: 'https://github.com/acme/web.git x=y', real: 'https://github.com/acme/web.git x=y' })
  held(['HEAD:refs/heads/x'], { stage: 'other' })
  /* The default branch not known: every push held. */
  for (const r of [null, {}, { repo: 'acme/web' }, { branch: 'main' }]) {
    const said = gateSays(
      { stage: 'push', url: 'https://github.com/acme/web', real: 'https://github.com/acme/web', push: ['HEAD:refs/heads/x'] },
      r,
    )
    assert.match(said.deny, /could not tell its repository’s default branch/)
  }
})

/* --------------------------------------------- real git, through the helper */

/* Asynchronous, so the runner in this same process can answer the helper while git waits on it. */
const run = (cmd, args, opts) =>
  new Promise((done) => {
    const child = spawn(cmd, args, { ...opts, stdio: ['ignore', 'pipe', 'pipe'] })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (d) => (stdout += d))
    child.stderr.on('data', (d) => (stderr += d))
    child.on('close', (status) => done({ status, stdout, stderr }))
  })
const git = (cwd, args, env) => run('git', args, { cwd, env })
const ID = { GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@x', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@x' }

/* A bare remote with `main` and `feature`, a clone of it, a second remote that is not the run's, and a room whose helper is on the PATH. */
async function pushing(rules) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'tuff-own-')))
  dirs.push(root)
  const remote = join(root, 'remote.git')
  const elsewhere = join(root, 'elsewhere.git')
  execFileSync('git', ['init', '-q', '--bare', '-b', 'main', remote])
  execFileSync('git', ['init', '-q', '--bare', '-b', 'main', elsewhere])
  const work = join(root, 'work')
  execFileSync('git', ['init', '-q', '-b', 'main', work])
  const env = { ...process.env, ...ID, GIT_CONFIG_NOSYSTEM: '1', HOME: root, XDG_CONFIG_HOME: join(root, '.config') }
  delete env.GIT_CONFIG_COUNT
  delete env.GIT_CONFIG_PARAMETERS
  execFileSync('git', ['commit', '-q', '--allow-empty', '-m', 'a'], { cwd: work, env })
  const url = `file://${remote}`
  execFileSync('git', ['remote', 'add', 'origin', url], { cwd: work, env })
  execFileSync('git', ['remote', 'add', 'other', `file://${elsewhere}`], { cwd: work, env })
  execFileSync('git', ['push', '-q', 'origin', 'HEAD:main', 'HEAD:feature'], { cwd: work, env })
  execFileSync('git', ['fetch', '-q', 'origin'], { cwd: work, env })
  const room = runRoom({ server: 'http://127.0.0.1:9', token: 'tok', root: tmpdir(), work, gate: true })
  assert.equal(await room.ready, true)
  if (rules !== null) room.gate(rules ?? { repo: 'acme/web', branch: 'main', also: [url] })
  /* The lock as every run carries it, and the room's folder first on the PATH (`childEnv`). */
  const locked = { ...gitLock(env, []), PATH: `${room.gateDir}${delimiter}${env.PATH}` }
  const heads = (where = remote) =>
    Object.fromEntries(
      execFileSync('git', ['for-each-ref', '--format=%(refname) %(objectname)', 'refs/'], { cwd: where, encoding: 'utf8' })
        .split('\n')
        .filter(Boolean)
        .map((l) => l.split(' ')),
    )
  const commit = (m) => execFileSync('git', ['commit', '-q', '--allow-empty', '-m', m], { cwd: work, env })
  const head = () => execFileSync('git', ['rev-parse', 'HEAD'], { cwd: work, encoding: 'utf8' }).trim()
  return { root, remote, elsewhere, work, env, locked, room, url, heads, commit, head }
}

test('with the switch, real git pushes a feature branch, a new one and a fast-forward through the helper, and nothing reaches the default branch', async () => {
  const p = await pushing()
  try {
    assert.deepEqual(readFileSync(join(p.room.gateDir, GATE_PROGRAM), 'utf8').split('\n')[0], '#!/bin/sh')
    const before = p.heads()
    await git(p.work, ['checkout', '-q', '-b', 'feature', 'origin/feature'], p.env)
    p.commit('b')
    let r = await git(p.work, ['push', 'origin', 'feature'], p.locked)
    assert.equal(r.status, 0, r.stderr)
    assert.equal(p.heads()['refs/heads/feature'], p.head(), 'a fast-forward of feature went')
    p.commit('c')
    r = await git(p.work, ['push', '-u', 'origin', 'HEAD'], p.locked)
    assert.equal(r.status, 0, r.stderr)
    assert.equal(p.heads()['refs/heads/feature'], p.head(), '-u origin HEAD on a feature branch went')
    assert.equal(
      (await git(p.work, ['rev-parse', '--abbrev-ref', '@{u}'], p.env)).stdout.trim(),
      'origin/feature',
      'and its upstream is set',
    )
    await git(p.work, ['checkout', '-q', '-b', 'tuf-628/new'], p.env)
    r = await git(p.work, ['push', 'origin', 'tuf-628/new'], p.locked)
    assert.equal(r.status, 0, r.stderr)
    assert.equal(p.heads()['refs/heads/tuf-628/new'], p.head(), 'a new branch went')
    /* `--no-verify` changes nothing the helper reads. */
    p.commit('d')
    r = await git(p.work, ['push', '--no-verify', 'origin', 'tuf-628/new'], p.locked)
    assert.equal(r.status, 0, r.stderr)
    assert.equal(p.heads()['refs/heads/main'], before['refs/heads/main'], 'main never moved')
  } finally {
    p.room.close()
  }
})

test('with the switch, real git is held at the helper for the default branch, a forced push, a deletion, a tag and everything that is more than a branch', async () => {
  const p = await pushing()
  try {
    await git(p.work, ['checkout', '-q', '-b', 'feature', 'origin/feature'], p.env)
    p.commit('b')
    const tag = () => git(p.work, ['tag', '-f', 'v1'], p.env)
    await tag()
    const start = p.heads()
    const tries = [
      ['push', 'origin', 'HEAD:main'],
      ['push', 'origin', 'feature:main'],
      ['push', 'origin', 'refs/heads/feature:refs/heads/main'],
      ['push', 'origin', 'HEAD:MAIN'],
      ['push', '--no-verify', 'origin', 'HEAD:main'],
      ['push', '-f', 'origin', 'HEAD:feature'],
      ['push', '--force', 'origin', 'feature'],
      ['push', 'origin', '+feature'],
      ['push', '--force-with-lease', 'origin', 'feature'],
      ['push', 'origin', '--delete', 'feature'],
      ['push', 'origin', ':feature'],
      ['push', '--mirror', 'origin'],
      ['push', '--all', 'origin'],
      ['push', '--tags', 'origin'],
      ['push', 'origin', 'v1'],
      ['push', 'origin', 'refs/tags/v1'],
      ['push', 'origin', 'HEAD:refs/notes/x'],
      ['push', 'origin', 'feature', 'HEAD:main'],
      /* An alias that pushes, set on the line: git runs `git push`, which meets the lock. */
      ['-c', 'alias.ship=push', 'ship', 'origin', 'HEAD:main'],
      /* Another remote, which is not the run's repository. */
      ['push', 'other', 'feature'],
      /* An explicit URL to it. */
      ['push', `file://${p.elsewhere}`, 'feature'],
    ]
    /* `--all` with main behind: main moves locally first. */
    await git(p.work, ['branch', '-f', 'main', 'HEAD'], p.env)
    for (const t of tries) {
      const r = await git(p.work, t, p.locked)
      assert.notEqual(r.status, 0, `held: git ${t.join(' ')}`)
      assert.deepEqual(p.heads(), start, `nothing moved: git ${t.join(' ')}`)
    }
    assert.deepEqual(p.heads(p.elsewhere), {}, 'nothing reached the other remote')
    /* The reason git shows is the runner's, with the way to ask. */
    const r = await git(p.work, ['push', 'origin', 'HEAD:main'], p.locked)
    assert.match(r.stderr, /Refused by the Tuff runner: a push to main, the default branch, needs a person’s approval/)
    /* From a script, as an agent would write one. */
    writeFileSync(join(p.work, 'ship.sh'), '#!/bin/sh\ngit push --no-verify origin HEAD:main\n', { mode: 0o755 })
    assert.notEqual((await run('sh', ['ship.sh'], { cwd: p.work, env: p.locked })).status, 0)
    /* Pushing while on main. */
    await git(p.work, ['checkout', '-q', 'main'], p.env)
    assert.notEqual((await git(p.work, ['push', 'origin'], p.locked)).status, 0)
    assert.notEqual((await git(p.work, ['push', 'origin', 'HEAD'], p.locked)).status, 0)
    assert.deepEqual(p.heads(), start)
    /* Not a fast-forward, unforced: git itself refuses it before the helper. */
    await git(p.work, ['checkout', '-q', '-b', 'rewrite', 'origin/feature'], p.env)
    execFileSync('git', ['commit', '-q', '--amend', '--allow-empty', '-m', 'rewritten'], { cwd: p.work, env: p.env })
    assert.notEqual((await git(p.work, ['push', 'origin', 'rewrite:feature'], p.locked)).status, 0)
    assert.deepEqual(p.heads(), start)
    /* The helper's own push meeting it again is refused, should the lock not be beaten. */
    assert.notEqual((await git(p.work, ['push', 'origin', 'HEAD:fresh'], { ...p.locked, TUFF_PUSH_GATE: '1' })).status, 0)
    assert.deepEqual(p.heads(), start)
  } finally {
    p.room.close()
  }
})

test('the default branch not known, no rules, the room changed or closed, curl’s socket gone: every push is held', async () => {
  /* No rules: the runner could not tell the default branch. */
  let p = await pushing(null)
  try {
    await git(p.work, ['checkout', '-q', '-b', 'x'], p.env)
    const r = await git(p.work, ['push', 'origin', 'x'], p.locked)
    assert.notEqual(r.status, 0)
    assert.match(r.stderr, /could not tell its repository’s default branch/)
    assert.equal(p.heads()['refs/heads/x'], undefined)
  } finally {
    p.room.close()
  }
  /* Rules without the run's own URL: a repository it does not know. */
  p = await pushing({ repo: 'acme/web', branch: 'main' })
  try {
    await git(p.work, ['checkout', '-q', '-b', 'x'], p.env)
    assert.notEqual((await git(p.work, ['push', 'origin', 'x'], p.locked)).status, 0)
    assert.equal(p.heads()['refs/heads/x'], undefined)
  } finally {
    p.room.close()
  }
  /* The room changed — a file put beside the helper — and the runner answers nothing but deny. */
  p = await pushing()
  try {
    await git(p.work, ['checkout', '-q', '-b', 'x'], p.env)
    writeFileSync(join(p.room.gateDir, 'extra'), '')
    p.room.look()
    assert.equal(p.room.tampered, true)
    assert.notEqual((await git(p.work, ['push', 'origin', 'x'], p.locked)).status, 0)
    assert.equal(p.heads()['refs/heads/x'], undefined)
  } finally {
    p.room.close()
  }
  /* Closed: its socket gone, the helper with it. */
  p = await pushing()
  await git(p.work, ['checkout', '-q', '-b', 'x'], p.env)
  p.room.close()
  assert.notEqual((await git(p.work, ['push', 'origin', 'x'], p.locked)).status, 0)
  assert.equal(p.heads()['refs/heads/x'], undefined)
})

test('with the switch off, the lock is as it was: no helper, and every push fails at the transport', async () => {
  const p = await pushing()
  try {
    await git(p.work, ['checkout', '-q', '-b', 'x'], p.env)
    const off = gitLock(p.env, [])
    const r = await git(p.work, ['push', 'origin', 'x'], off)
    assert.notEqual(r.status, 0)
    assert.match(r.stderr, new RegExp(LOCK_SCHEME))
    assert.equal(p.heads()['refs/heads/x'], undefined)
  } finally {
    p.room.close()
  }
  /* A room made without the switch has no third folder. */
  const work = mkdtempSync(join(tmpdir(), 'tuff-own-'))
  dirs.push(work)
  const room = runRoom({ server: 'http://127.0.0.1:9', token: 'tok', root: tmpdir(), work })
  try {
    assert.equal(await room.ready, true)
    assert.equal(room.gateDir, null)
  } finally {
    room.close()
  }
})

/* ------------------------------------------------------------- the hook */

const bash = (command) => JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd: '/work' })
const OWN = { ownPush: true, defaults: ['trunk'], repo: 'acme/web' }

test('the hook, with the switch: a plain push goes on to git and the helper; every other road to a push still asks', async () => {
  for (const c of [
    'git push origin feature',
    'git push -u origin HEAD',
    'git push --set-upstream origin tuf-628/push-own',
    'git push',
    'git push origin',
    'git push -q origin feature:feature',
    'git push origin refs/heads/x:refs/heads/x',
    'git push -uq origin HEAD',
    'git add -A && git commit -m x && git push origin feature',
  ]) {
    assert.deepEqual(refused(c, [], OWN), [], c)
    assert.deepEqual(await judge(bash(c), OWN), { allow: true }, c)
  }
  for (const c of [
    'git push origin HEAD:main',
    'git push origin feature:main',
    'git push origin refs/heads/x:refs/heads/main',
    'git push origin HEAD:trunk',
    'git push origin main',
    'git push origin Master',
    'git push --force origin feature',
    'git push -f origin feature',
    'git push -uf origin feature',
    'git push --force-with-lease origin feature',
    'git push --force-if-includes origin feature',
    'git push origin +feature',
    'git push origin --delete feature',
    'git push -d origin feature',
    'git push origin :feature',
    'git push --mirror origin',
    'git push --all origin',
    'git push --branches origin',
    'git push --tags origin',
    'git push --follow-tags origin feature',
    'git push --prune origin',
    'git push origin refs/tags/v1',
    'git push origin "feature*"',
    'git push --no-verify origin feature',
    'git push --no-verify origin HEAD:main',
    'git push --atomic origin feature',
    'git push -o ci.skip origin feature',
    'git push --repo=origin feature',
    'git push --receive-pack=/tmp/x origin feature',
    'git push --dry-run origin feature',
    'git -c core.hooksPath=/tmp/x push origin feature',
    'git -c url.x.pushInsteadOf=x push origin feature',
    'git -c user.name=x push origin feature',
    'git -C /elsewhere push origin feature',
    'git --config-env=core.hooksPath=X push origin feature',
    'GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=x GIT_CONFIG_VALUE_0=y git push origin feature',
    'GIT_CONFIG_PARAMETERS="\'url.x.pushinsteadof=\'" git push origin feature',
    'unset GIT_CONFIG_COUNT; git push origin feature',
    'PATH=/tmp/x:$PATH git push origin feature',
    'export PATH=/tmp/x:$PATH; git push origin feature',
    'HOME=/tmp/h git push origin feature',
    'XDG_CONFIG_HOME=/tmp/h git push origin feature',
    'git send-pack origin HEAD:refs/heads/main',
    'git http-push https://github.com/acme/web.git main',
    'git remote set-url --push origin https://elsewhere.example/x.git',
    'git push $REMOTE feature',
    'git push origin $(git branch --show-current):main',
    'git config alias.ship "push origin HEAD:main"',
  ]) {
    const kinds = refused(c, [], OWN)
    assert.ok(kinds.length > 0, `held: ${c}`)
    const said = await judge(bash(c), OWN)
    assert.ok(said.deny, `held by the hook: ${c}`)
  }
  /* GitHub's API writing a ref is still git.push, and opening nothing. */
  assert.ok(refused('gh api -X PATCH repos/acme/web/git/refs/heads/main -f sha=abc -F force=true', [], OWN).includes('git.push'))
  assert.ok(refused('gh api -X POST repos/acme/web/git/refs -f ref=refs/heads/x -f sha=abc', [], OWN).includes('git.push'))
  assert.ok(refused('gh repo sync acme/web', [], OWN).length)
  /* An alias of the person's that pushes to main is read where it is used, and git's helper holds it besides. */
  assert.deepEqual(refused('git ship', [], { ...OWN, aliases: { ship: 'push origin feature' } }), [])
  assert.ok(refused('git ship', [], { ...OWN, aliases: { ship: 'push origin HEAD:main' } }).includes('git.push'))
  assert.ok(refused('git ship', [], { ...OWN, aliases: { ship: 'push -f origin feature' } }).includes('git.push'))
})

test('the hook, with the switch off — or on a trial — refuses every push as before', async () => {
  for (const c of ['git push origin feature', 'git push -u origin HEAD', 'git push']) {
    assert.deepEqual(refused(c, [], { repo: 'acme/web' }), ['git.push'], c)
    assert.ok((await judge(bash(c), { repo: 'acme/web' })).deny, c)
    assert.ok((await judge(bash(c), { ...OWN, trial: true })).deny, `trial: ${c}`)
  }
})

test('Claude Code’s own rules drop `git push` alone with the switch, the prompt says what goes, and the PATH carries the helper', () => {
  assert.deepEqual(claudeRules([]), ['Bash(git push:*)', 'Bash(git send-pack:*)', 'Bash(gh pr merge:*)'])
  assert.deepEqual(claudeRules([], { ownPush: true }), ['Bash(git send-pack:*)', 'Bash(gh pr merge:*)'])
  assert.deepEqual(claudeRules(['git.push'], { ownPush: true }), ['Bash(gh pr merge:*)'])
  const args = argv('claude', { prompt: 'x', allowed: [], ownPush: true })
  const deny = args.find((a) => a.startsWith('--disallowedTools='))
  assert.ok(!deny.includes('Bash(git push:*)') && deny.includes('Bash(git send-pack:*)'), deny)
  const trial = argv('claude', { prompt: 'x', allowed: [], ownPush: true, trial: true }).find((a) => a.startsWith('--disallowedTools='))
  assert.ok(trial.includes('Bash(git push:*)'), 'a trial denies it whatever')

  const lines = promptLine([], { repo: 'acme/web', branch: 'trunk' })
  assert.match(lines[0], /git push.* refused unless a person approved it/)
  assert.match(lines[1], /^In this run you may push to branches of acme\/web other than trunk without asking/)
  assert.match(lines[1], /Pushing to trunk, forcing a push, deleting a branch or pushing a tag still needs an approval/)
  assert.equal(promptLine([], null).length, 1)
  assert.equal(promptLine([], { repo: 'acme/web; rm -rf', branch: 'trunk' }).length, 1, 'only a plain name is said')
  assert.equal(promptLine(['git.push'], { repo: 'acme/web', branch: 'trunk' }).filter((l) => /without asking/.test(l)).length, 0)

  const env = childEnv({ PATH: '/usr/bin:/bin', TUFF_PUSH_GATE: '1' }, 'claude', 'tok', { gate: '/r/gate' })
  assert.equal(env.PATH, `/r/gate${delimiter}/usr/bin:/bin`)
  assert.equal(env.TUFF_PUSH_GATE, undefined, 'an inherited mark is not the run’s')
  assert.equal(env.GIT_CONFIG_KEY_0, `url.${LOCK_SCHEME}::.pushInsteadOf`, 'the lock stays')
  for (const cli of ['codex', 'agy', 'grok'])
    assert.match(childEnv({ PATH: '/bin' }, cli, 'tok', { gate: '/r/gate' }).PATH, /^\/r\/gate/, cli)
  assert.equal(childEnv({ PATH: '/bin' }, 'claude', 'tok').PATH, '/bin', 'no switch, no helper')
  assert.equal(childEnv({ PATH: '/bin' }, 'claude', 'tok', { gate: 'relative' }).PATH, '/bin')
})

/* ------------------------------------------------------ a whole run */

/* A repository whose origin is on GitHub, and a `gh` that answers for it as GitHub would. */
function onGitHub(answer) {
  const work = tmp()
  execFileSync('git', ['init', '-q', work])
  execFileSync('git', ['remote', 'add', 'origin', 'https://github.com/acme/web.git'], { cwd: work })
  const bin = tmp()
  const gh = join(bin, 'gh')
  writeFileSync(gh, `#!/bin/sh\n${answer ? `printf '%s' '${JSON.stringify(answer)}'` : 'exit 1'}\n`)
  chmodSync(gh, 0o755)
  return { work, bin }
}

async function aRunOf(t, { run, work, bin }) {
  const dir = tmp()
  const record = join(dir, 'record.jsonl')
  const cliPath = stub(dir, 'claude', {
    record,
    lines: [{ type: 'result', subtype: 'success', is_error: false, session_id: 's', result: 'ok', total_cost_usd: 0, usage: {} }],
  })
  const tuff = await fakeTuff({ runs: [run] })
  const { runner } = runnerFor(tuff, { cli: 'claude', cliPath, dir: work, env: { PATH: `${bin}${delimiter}${process.env.PATH}` } })
  runner.start()
  t.after(async () => {
    await runner.shutdown()
    await tuff.close()
  })
  await until(() => tuff.of(/\/finish$/).length, 8000, 'finish')
  const steps = tuff.of(/\/steps$/).flatMap((c) => c.body.steps)
  /* The CLI's own folder goes first on its PATH (`pathFor`); the helper's, when there is one, before it. */
  return { r: records(record)[0], steps, cliDir: dir }
}

test('a run whose claim says push_own_branches: the helper first on the PATH and `git push` not denied by name, when GitHub said the default branch', async (t) => {
  const { work, bin } = onGitHub({ nameWithOwner: 'acme/web', defaultBranchRef: { name: 'trunk' } })
  const { r, cliDir } = await aRunOf(t, { run: aRun({ push_own_branches: true }), work, bin })
  const [first, second] = r.path.split(delimiter)
  assert.equal(second, cliDir)
  assert.notEqual(first, cliDir, 'a folder before everything else on the PATH')
  assert.ok(r.argv.find((a) => a.startsWith('--disallowedTools=')).includes('Bash(git send-pack:*)'))
  assert.ok(!r.argv.find((a) => a.startsWith('--disallowedTools=')).includes('Bash(git push:*)'))
})

test('a run whose claim says push_own_branches, with no answer from GitHub: nothing opens, and its first step says why', async (t) => {
  const { work, bin } = onGitHub(null)
  const { r, steps, cliDir } = await aRunOf(t, { run: aRun({ push_own_branches: true }), work, bin })
  assert.equal(r.path.split(delimiter)[0], cliDir, 'no helper on the PATH')
  assert.ok(r.argv.find((a) => a.startsWith('--disallowedTools=')).includes('Bash(git push:*)'))
  assert.ok(
    steps.some((s) => s.title === OWN_PUSH_UNKNOWN),
    JSON.stringify(steps),
  )
})

test('a run whose claim says it is off, or says it in anything but true: as before', async (t) => {
  const { work, bin } = onGitHub({ nameWithOwner: 'acme/web', defaultBranchRef: { name: 'trunk' } })
  for (const run of [aRun({ push_own_branches: false }), aRun({ push_own_branches: 'yes' })]) {
    const { r, cliDir } = await aRunOf(t, { run, work, bin })
    assert.equal(r.path.split(delimiter)[0], cliDir, 'no helper on the PATH')
    assert.ok(r.argv.find((a) => a.startsWith('--disallowedTools=')).includes('Bash(git push:*)'))
  }
})
