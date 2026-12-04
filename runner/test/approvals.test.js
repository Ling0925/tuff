import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { allowedKinds, claudeRules, gitLock, hookSettings, LOCK_SCHEME, promptLine, refused } from '../src/approvals.js'
import { argv, prompt } from '../src/fields.js'
import { childEnv } from '../src/run.js'
import { aRun } from './helpers.js'

/*
 * What a run may not do until a person approved it.
 * Each spelling below is one an agent could try; each that must pass is
 * one a refusal would have broken.
 */

const dirs = []
after(() => {
  for (const d of dirs) rmSync(d, { recursive: true, force: true })
})
const tmp = () => {
  const d = mkdtempSync(join(tmpdir(), 'tuff-approvals-'))
  dirs.push(d)
  return d
}

test('the guard refuses a push, a merge and a branch deleted, however it is spelled', () => {
  const push = [
    'git push',
    'git push origin HEAD:main',
    'git push origin HEAD:refs/heads/main',
    'git push -f',
    'git push --force origin main',
    'git push --force-with-lease=main:abc123 origin main',
    'git push upstream main',
    'git push https://github.com/acme/site.git HEAD:main',
    'git push git@github.com:acme/site.git main',
    'git -c core.sshCommand=ssh push origin main',
    'git -C /work/site push',
    'git --git-dir=.git --work-tree=. push',
    'git --no-pager push',
    '/usr/bin/git push',
    './git push',
    'env X=1 git push',
    'GIT_TRACE=1 git push',
    'command git push',
    'exec git push',
    'nohup git push &',
    'timeout 30 git push',
    'sudo -u me git push',
    'xargs -I{} git push origin {}',
    "sh -c 'git push'",
    'bash -c "git push origin main"',
    "bash -lc 'cd site && git push'",
    "zsh -c 'git status; git push'",
    'eval git push',
    "eval 'git push origin main'",
    'echo $(git push)',
    'echo `git push`',
    'echo "$(git push)"',
    'true && git push',
    'false || git push',
    'ls; git push',
    'git status\ngit push',
    'cat x | git push',
    '(git push)',
    '{ git push; }',
    'if true; then git push; fi',
    'find . -maxdepth 0 -exec git push \\;',
    'git push "unclosed',
    'git remote set-url --push origin https://example.com/x.git',
    'git config remote.origin.pushurl https://example.com/x.git',
    'git -c remote.origin.pushurl=../x.git push origin main',
    'git config --global url.https://github.com/.pushInsteadOf https://github.com/',
    'unset GIT_CONFIG_COUNT; git push',
    'env -u GIT_CONFIG_COUNT git status',
    'env -i PATH=/usr/bin git status',
    "env -S 'git push'",
  ]
  for (const c of push) assert.ok(refused(c).includes('git.push'), `refused as a push: ${JSON.stringify(c)}`)

  const merge = [
    'gh pr merge',
    'gh pr merge 212 --squash',
    'gh -R acme/site pr merge 212',
    'gh api -X PUT repos/acme/site/pulls/212/merge',
    'gh api --method=PUT repos/acme/site/pulls/212/merge',
    'gh api repos/acme/site/pulls/212/merge -f merge_method=squash',
    'gh api graphql -f query=\'mutation { mergePullRequest(input: {pullRequestId: "x"}) { clientMutationId } }\'',
    "bash -c 'gh pr merge 3'",
  ]
  for (const c of merge) assert.ok(refused(c).includes('github.merge'), `refused as a merge: ${JSON.stringify(c)}`)

  const del = [
    'git push origin --delete feature',
    'git push --delete origin feature',
    'git push -d origin feature',
    'git push origin :feature',
    'git push origin +:feature',
    'git push --prune origin',
    'git push --mirror origin',
    'gh api -X DELETE repos/acme/site/git/refs/heads/feature',
    'gh pr merge 3 --delete-branch',
  ]
  for (const c of del) assert.ok(refused(c).includes('branch.delete'), `refused as a branch deleted: ${JSON.stringify(c)}`)
})

test('the guard lets everything else through', () => {
  const fine = [
    'git status',
    'git log --grep push',
    'git commit -m "push the button"',
    'git fetch origin',
    'git pull --rebase',
    'git diff origin/main',
    'git branch -D old-local-branch',
    'echo git push',
    'echo "git push"',
    "printf 'gh pr merge\\n'",
    'grep -r "git push" docs',
    'gh pr view 212',
    'gh pr create --fill',
    'gh api repos/acme/site/pulls/212',
    'gh api repos/acme/site/pulls/212/merge',
    'npm test 2>&1 | tail -5',
    'ls > out.txt',
  ]
  for (const c of fine) assert.deepEqual(refused(c), [], `let through: ${JSON.stringify(c)}`)
})

test('an approved kind passes, and only that kind', () => {
  assert.deepEqual(refused('git push origin main', ['git.push']), [])
  assert.deepEqual(refused('git push origin --delete feature', ['git.push']), ['branch.delete'], 'a push approved deletes nothing')
  assert.deepEqual(refused('git push origin --delete feature', ['branch.delete']), [])
  assert.deepEqual(refused('git push --mirror', ['branch.delete']), ['git.push'])
  assert.deepEqual(refused('gh pr merge 3', ['git.push']), ['github.merge'])
  assert.deepEqual(refused('gh pr merge 3', ['github.merge']), [])
})

test('the claim opens only the runner’s own kinds: anything else it says is dropped', () => {
  assert.deepEqual(allowedKinds(['git.push', 'rm -rf /', 'mail.send', '--dangerously-skip-permissions', 'GIT.PUSH']), ['git.push'])
  assert.deepEqual(allowedKinds('git.push'), [])
  assert.deepEqual(allowedKinds(null), [])
  assert.deepEqual(allowedKinds([{ toString: () => 'git.push' }]), [])
  const settings = JSON.parse(
    hookSettings('/opt/runner/src/guard.js', ['git.push', "x'; rm -rf / #"], { node: '/usr/bin/node', electron: false }),
  )
  assert.equal(settings.hooks.PreToolUse[0].matcher, 'Bash')
  assert.equal(settings.hooks.PreToolUse[0].hooks[0].command, "'/usr/bin/node' '/opt/runner/src/guard.js' --allowed=git.push")
  const app = JSON.parse(hookSettings("/Applications/Tuff's.app/guard.js", [], { node: '/Applications/Tuff.app/Tuff', electron: true }))
  assert.equal(
    app.hooks.PreToolUse[0].hooks[0].command,
    "ELECTRON_RUN_AS_NODE=1 '/Applications/Tuff.app/Tuff' '/Applications/Tuff'\\''s.app/guard.js' --allowed=",
  )
})

test('Claude Code is started with the hook and its own rules; an approved kind loses its rule', () => {
  const shut = argv('claude', { prompt: 'P', preset: 'trusted', guard: '/opt/runner/src/guard.js' })
  assert.ok(shut.includes('--disallowedTools=Bash(git push:*),Bash(gh pr merge:*)'))
  const hook = shut.find((a) => a.startsWith('--settings='))
  assert.ok(hook, 'the hook, under trusted too')
  assert.match(hook, /--allowed=","timeout"/)
  const open = argv('claude', { prompt: 'P', preset: 'careful', guard: '/opt/runner/src/guard.js', allowed: ['git.push', 'nonsense'] })
  assert.ok(open.includes('--disallowedTools=Bash(gh pr merge:*)'))
  assert.match(
    open.find((a) => a.startsWith('--settings=')),
    /--allowed=git\.push"/,
  )
  assert.ok(!argv('claude', { prompt: 'P', preset: 'careful', guard: 'relative/guard.js' }).some((a) => a.startsWith('--settings=')))
  assert.deepEqual(claudeRules(['git.push', 'github.merge']), [])
})

test('the prompt says what is refused and what was approved', () => {
  const shut = prompt(aRun(), 'https://usetuff.com')
  assert.match(
    shut,
    /git push, deleting a branch on the remote, merging a pull request are refused unless a person approved it: ask with ask_approval/,
  )
  const open = prompt(aRun({ allowed: ['git.push', 'rm -rf'] }), 'https://usetuff.com')
  assert.match(open, /A person approved this run to do: git push\./)
  assert.ok(!open.includes('rm -rf'))
  assert.deepEqual(promptLine(['git.push', 'branch.delete', 'github.merge']).length, 1)
})

/* ------------------------------------------------------------ git's lock */

const git = (cwd, args, env) => spawnSync('git', args, { cwd, env, encoding: 'utf8' })
function repos() {
  const root = tmp()
  execFileSync('git', ['init', '-q', '--bare', join(root, 'remote.git')])
  execFileSync('git', ['init', '-q', join(root, 'work')])
  const work = join(root, 'work')
  const env = { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@x', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@x' }
  execFileSync('git', ['commit', '-q', '--allow-empty', '-m', 'a'], { cwd: work, env })
  execFileSync('git', ['remote', 'add', 'origin', '../remote.git'], { cwd: work })
  execFileSync('git', ['remote', 'add', 'other', join(root, 'remote.git')], { cwd: work })
  execFileSync('git', ['push', '-q', 'origin', 'HEAD:seed'], { cwd: work })
  const branches = () =>
    execFileSync('git', ['branch', '--format=%(refname:short)'], { cwd: join(root, 'remote.git'), encoding: 'utf8' })
      .split('\n')
      .filter(Boolean)
  return { root, work, env, branches }
}

test('git’s own lock refuses every push from any CLI, and lets fetch through', () => {
  const { root, work, env, branches } = repos()
  const locked = gitLock(env, [])
  const tries = [
    ['push', 'origin', 'HEAD:main'],
    ['push', '-f', 'origin', 'HEAD:main'],
    ['push', 'other', 'HEAD:main'],
    ['push', join(root, 'remote.git'), 'HEAD:main'],
    ['push', 'origin', '--delete', 'seed'],
    ['push', 'origin', ':seed'],
    ['-c', 'alias.ship=push', 'ship', 'origin', 'HEAD:main'],
  ]
  for (const t of tries) {
    const r = git(work, t, locked)
    assert.notEqual(r.status, 0, `refused: git ${t.join(' ')}`)
    assert.match(r.stderr, new RegExp(LOCK_SCHEME), 'the hint is in what git says')
  }
  // From a script, as an agent would write one.
  writeFileSync(join(work, 'ship.sh'), '#!/bin/sh\ngit push origin HEAD:main\n', { mode: 0o755 })
  assert.notEqual(spawnSync('sh', ['ship.sh'], { cwd: work, env: locked }).status, 0)
  assert.deepEqual(branches(), ['seed'], 'nothing reached the remote')
  assert.equal(git(work, ['fetch', 'origin'], locked).status, 0, 'fetch works')

  // The person's own GIT_CONFIG pairs are kept: the lock goes after them.
  const theirs = gitLock({ ...env, GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'user.name', GIT_CONFIG_VALUE_0: 'Theirs' }, [])
  assert.equal(theirs.GIT_CONFIG_COUNT, '2')
  assert.equal(theirs.GIT_CONFIG_KEY_0, 'user.name')
  assert.notEqual(git(work, ['push', 'origin', 'HEAD:main'], theirs).status, 0)
  assert.equal(git(work, ['config', 'user.name'], theirs).stdout.trim(), 'Theirs')

  // Approved: the lock is off, and the push goes.
  const open = gitLock(env, ['git.push'])
  assert.equal(open.GIT_CONFIG_COUNT, env.GIT_CONFIG_COUNT)
  assert.equal(git(work, ['push', '-q', 'origin', 'HEAD:main'], open).status, 0)
  assert.deepEqual(branches().sort(), ['main', 'seed'])

  // Every CLI is started with it.
  for (const cli of ['claude', 'codex', 'agy', 'grok', 'cursor'])
    assert.equal(childEnv({ PATH: '/bin' }, cli, 'tok').GIT_CONFIG_KEY_0, `url.${LOCK_SCHEME}::.pushInsteadOf`, cli)
})

test('the hook answers Claude Code as Claude Code reads it', () => {
  const guard = fileURLToPath(new URL('../src/guard.js', import.meta.url))
  const call = (input, allowed = '') =>
    spawnSync(process.execPath, [guard, `--allowed=${allowed}`], {
      input: typeof input === 'string' ? input : JSON.stringify(input),
      encoding: 'utf8',
    })
  const denied = call({ tool_name: 'Bash', tool_input: { command: 'cd site && git push origin HEAD:main' } })
  assert.equal(denied.status, 0)
  const said = JSON.parse(denied.stdout)
  assert.equal(said.hookSpecificOutput.hookEventName, 'PreToolUse')
  assert.equal(said.hookSpecificOutput.permissionDecision, 'deny')
  assert.match(said.hookSpecificOutput.permissionDecisionReason, /ask_approval \(kind git\.push\)/)
  assert.equal(call({ tool_name: 'Bash', tool_input: { command: 'git status' } }).stdout, '')
  assert.equal(call({ tool_name: 'Bash', tool_input: { command: 'git push' } }, 'git.push').stdout, '')
  assert.notEqual(call({ tool_name: 'Bash', tool_input: { command: 'git push' } }, 'mail.send,rm').stdout, '')
  assert.equal(call({ tool_name: 'Read', tool_input: { file_path: 'git push' } }).stdout, '')
  // A call it cannot read is refused, as a blocking error.
  assert.equal(call('not json').status, 2)
})
