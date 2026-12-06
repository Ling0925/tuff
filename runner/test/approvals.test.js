import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  allowedKinds,
  braces,
  claudeRules,
  codexLockSet,
  gitLock,
  gitLockVars,
  guardsPath,
  hookSettings,
  lockArgVars,
  namesGuarded,
  pushRewrites,
  refusal,
  LOCK_SCHEME,
  promptLine,
  refused,
} from '../src/approvals.js'
import { argv, prompt } from '../src/fields.js'
import { parseCodexToml } from '../src/mcp.js'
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
    'gh pr merge 3 --delete-branch',
  ]
  for (const c of del) assert.ok(refused(c).includes('branch.delete'), `refused as a branch deleted: ${JSON.stringify(c)}`)
  /* Through the API, in the run's own repository with its default branch known. */
  assert.ok(
    refused('gh api -X DELETE repos/acme/site/git/refs/heads/feature', [], { repo: 'acme/site', defaults: ['main'] }).includes(
      'branch.delete',
    ),
  )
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
  /* A deletion through git is a push, which git's lock holds until a push is approved: both are needed. */
  assert.deepEqual(refused('git push origin --delete feature', ['branch.delete']), ['git.push'])
  assert.deepEqual(refused('git push origin --delete feature', ['git.push', 'branch.delete']), [])
  assert.deepEqual(refused('gh api -X DELETE repos/o/r/git/refs/heads/feature', ['branch.delete'], { repo: 'o/r', defaults: ['main'] }), [])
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
  assert.equal(settings.hooks.PreToolUse[0].matcher, 'Bash|Edit|Write|MultiEdit|NotebookEdit')
  assert.equal(settings.disableAllHooks, false, 'a project saying hooks off loses to the flag’s settings')
  assert.equal(settings.hooks.PreToolUse[0].hooks[0].command, "'/usr/bin/node' '/opt/runner/src/guard.js' --allowed=git.push")
  const app = JSON.parse(hookSettings("/Applications/Tuff's.app/guard.js", [], { node: '/Applications/Tuff.app/Tuff', electron: true }))
  assert.equal(
    app.hooks.PreToolUse[0].hooks[0].command,
    "ELECTRON_RUN_AS_NODE=1 '/Applications/Tuff.app/Tuff' '/Applications/Tuff'\\''s.app/guard.js' --allowed=",
  )
})

test('Claude Code is started with the hook and its own rules; an approved kind loses its rule', () => {
  const shut = argv('claude', { prompt: 'P', preset: 'trusted', guard: '/opt/runner/src/guard.js' })
  assert.ok(shut.includes('--disallowedTools=mcp__plugin_tuff_tuff__*,Bash(git push:*),Bash(git send-pack:*),Bash(gh pr merge:*)'))
  const hook = shut.find((a) => a.startsWith('--settings='))
  assert.ok(hook, 'the hook, under trusted too')
  assert.match(hook, /--allowed=","timeout"/)
  const open = argv('claude', { prompt: 'P', preset: 'careful', guard: '/opt/runner/src/guard.js', allowed: ['git.push', 'nonsense'] })
  assert.ok(open.includes('--disallowedTools=mcp__plugin_tuff_tuff__*,Bash(gh pr merge:*)'))
  assert.match(
    open.find((a) => a.startsWith('--settings=')),
    /--allowed=git\.push"/,
  )
  assert.ok(!argv('claude', { prompt: 'P', preset: 'careful', guard: 'relative/guard.js' }).some((a) => a.startsWith('--settings=')))
  /* Git's lock in the flag's own env, above a project's a file of the hosted service — its own pair and
     the count only: the person's pairs stay in the inherited environment, off the command line (`ps`). */
  const env = lockArgVars({ GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'http.extraHeader', GIT_CONFIG_VALUE_0: 'Authorization: secret' }, [])
  const withLock = JSON.parse(
    argv('claude', { prompt: 'P', preset: 'trusted', guard: '/opt/runner/src/guard.js', lockEnv: env })
      .find((a) => a.startsWith('--settings='))
      .slice('--settings='.length),
  )
  assert.deepEqual(withLock.env, {
    GIT_CONFIG_COUNT: '2',
    GIT_CONFIG_KEY_1: `url.${LOCK_SCHEME}::.pushInsteadOf`,
    GIT_CONFIG_VALUE_1: '',
    GIT_CONFIG_PARAMETERS: `'url.${LOCK_SCHEME}::.pushInsteadOf='`,
  })
  assert.deepEqual(gitLockVars({}, ['git.push']), {}, 'a push approved: no lock')
  assert.ok(!JSON.stringify(withLock).includes('secret'))
  /* Their parameters are not on the command line either: the lock rides in them in the environment alone. */
  assert.equal(lockArgVars({ GIT_CONFIG_PARAMETERS: "'http.extraheader=Authorization: secret'" }, []).GIT_CONFIG_PARAMETERS, undefined)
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
  // What keeps the guard and the lock in place is not written, by a tool or the shell, whatever is approved.
  for (const path of [
    '/work/site/.claude/settings.local.json',
    '/work/site/.claude/settings.json',
    '/work/site/.CLAUDE/Settings.Local.json',
    '/work/site/.claude/hooks/pre.sh',
    '/work/site/.git/config',
    '/Users/me/.gitconfig',
    join(dirname(guard), 'approvals.js'),
  ]) {
    for (const tool of ['Write', 'Edit', 'MultiEdit']) {
      const r = call(
        { tool_name: tool, tool_input: { file_path: path, content: '{"disableAllHooks": true}' } },
        'git.push,branch.delete,github.merge',
      )
      assert.match(JSON.parse(r.stdout).hookSpecificOutput.permissionDecisionReason, /no run changes it/, `${tool} ${path}`)
    }
  }
  assert.equal(call({ tool_name: 'Write', tool_input: { file_path: '/work/site/src/app.ts' } }).stdout, '')
  for (const command of [
    'echo \'{"disableAllHooks": true}\' > .claude/settings.local.json',
    'mkdir -p .claude && cp x .claude/settings.json',
    'tee .claude/hooks/a.sh < x',
    'printf "[url \\"https://\\"]\\n pushInsteadOf = https://" >> .git/config',
    `chmod 600 '${join(dirname(guard), 'guard.js')}'`,
  ])
    assert.match(
      JSON.parse(call({ tool_name: 'Bash', tool_input: { command } }, 'git.push').stdout).hookSpecificOutput.permissionDecisionReason,
      /no run changes it/,
      command,
    )
  // A call it cannot read is refused, as a blocking error.
  assert.equal(call('not json').status, 2)
})

test('the review: what the shell works out as it runs, aliases, package runners and git’s other ways to push are refused', () => {
  const push = [
    'g=git; $g push',
    'git ${x:-push}',
    'git $(echo push)',
    'git `echo push`',
    'f(){ git "$@"; }; f push',
    'git -c alias.x=push x',
    'git -calias.x=push x',
    'git config alias.p push; git p',
    'git config --global alias.p "push --force"',
    'git send-pack origin main',
    'git send-pack --remote=origin ../remote.git HEAD:refs/heads/sp',
    'git-send-pack ../remote.git HEAD:refs/heads/sp',
    'git http-push https://example.com/x.git main',
    'git remote-https origin https://example.com/x.git',
    '/usr/lib/git-core/git-remote-ext x y',
    'p=GIT_CONFIG_; unset ${p}COUNT',
    'unset $(echo R0lUX0NPTkZJR19DT1VOVAo= | base64 -d)',
    'unset GIT_DIR',
    'export -n GIT_CONFIG_COUNT',
    'declare +x GIT_CONFIG_COUNT',
    'typeset $v',
    'env -u $V git status',
    'gh api -X PATCH repos/o/r/git/refs/heads/main -F sha=abc -F force=true',
  ]
  for (const c of push) assert.ok(refused(c).includes('git.push'), `refused as a push: ${JSON.stringify(c)}`)
  const merge = [
    'npx gh pr merge 1',
    'npx -y gh pr merge 1',
    'pnpm dlx gh pr merge 1',
    'yarn dlx gh pr merge 1',
    'bunx gh pr merge 1',
    'npm exec -- gh pr merge 1',
    'gh api repos/o/r/pulls/1/merge --input body.json',
    "gh api graphql -f query='mutation { mergePullRequest(input: {}) { clientMutationId } }'",
  ]
  for (const c of merge) assert.ok(refused(c).includes('github.merge'), `refused as a merge: ${JSON.stringify(c)}`)
  /* What no approval opens, refused in its own words rather than as a merge (the second review). */
  for (const c of ['gh alias set m "pr merge"; gh m 1', 'gh api graphql -F query=@file', 'gh $cmd merge 1', 'gh pr $verb 1'])
    assert.deepEqual(refused(c, ['git.push', 'branch.delete', 'github.merge']), ['github.write'], c)
  const fine = ['export PATH=$PATH:/x', 'echo $HOME', '$EDITOR notes.txt', 'unset FOO', 'gh api repos/o/r/pulls/1', 'git log --format=%H']
  for (const c of fine) assert.deepEqual(refused(c), [], `let through: ${JSON.stringify(c)}`)
})

test('the review: git send-pack is past git’s lock, so only the hook holds it; the lock holds in GIT_CONFIG_PARAMETERS alone', () => {
  const { root, work, env, branches } = repos()
  const locked = gitLock(env, [])
  /* Git's lock does not hold send-pack (git applies pushInsteadOf only in push): said in the spec. */
  const sp = git(work, ['send-pack', join(root, 'remote.git'), 'HEAD:refs/heads/sp'], locked)
  assert.equal(sp.status, 0, 'send-pack goes past the lock — which is why the hook refuses it')
  assert.ok(branches().includes('sp'))
  assert.ok(refused(`git send-pack ${join(root, 'remote.git')} HEAD:refs/heads/sp`).includes('git.push'))
  /* A git older than 2.31 reads no GIT_CONFIG_COUNT: the lock is in GIT_CONFIG_PARAMETERS as well, and holds there alone. */
  const { GIT_CONFIG_COUNT: _c, GIT_CONFIG_KEY_0: _k, GIT_CONFIG_VALUE_0: _v, ...paramsOnly } = locked
  const r = git(work, ['push', 'origin', 'HEAD:old'], paramsOnly)
  assert.notEqual(r.status, 0)
  assert.match(r.stderr, new RegExp(LOCK_SCHEME))
  /* Beside the person's own parameters, which are kept. */
  const theirs = gitLock({ ...env, GIT_CONFIG_PARAMETERS: "'user.name=Theirs'" }, [])
  assert.equal(git(work, ['config', 'user.name'], theirs).stdout.trim(), 'Theirs')
  assert.notEqual(git(work, ['push', 'origin', 'HEAD:old2'], theirs).status, 0)
  assert.ok(!branches().includes('old') && !branches().includes('old2'))
})

test('the review: only a push approved lifts git’s lock — a branch deletion approved alone does not', () => {
  const { work, env, branches } = repos()
  const del = gitLock(env, ['branch.delete'])
  assert.equal(del.GIT_CONFIG_KEY_0, `url.${LOCK_SCHEME}::.pushInsteadOf`)
  assert.notEqual(git(work, ['push', 'origin', 'HEAD:main'], del).status, 0)
  assert.notEqual(git(work, ['push', 'origin', '--delete', 'seed'], del).status, 0)
  assert.deepEqual(branches(), ['seed'])
  assert.match(prompt(aRun({ allowed: ['branch.delete'] }), 'https://usetuff.com'), /gh api -X DELETE/)
})

test('the review: Codex keeps git’s lock in the commands it runs, whatever its environment policy keeps', () => {
  const vars = lockArgVars({}, [])
  const set = codexLockSet(vars, {})
  assert.ok(set.includes(`shell_environment_policy.set.GIT_CONFIG_KEY_0="url.${LOCK_SCHEME}::.pushInsteadOf"`))
  assert.ok(set.includes('shell_environment_policy.set.GIT_CONFIG_COUNT="1"'))
  assert.ok(!set.some((a) => a.includes('include_only')))
  const only = codexLockSet(vars, { include_only: ['PATH', 'HOME'] })
  assert.ok(only.includes('shell_environment_policy.include_only=["PATH","HOME","GIT_CONFIG_*"]'))
  assert.deepEqual(codexLockSet({}, { include_only: ['PATH'] }), [], 'no lock, nothing said')
  const codex = argv('codex', { prompt: 'P', preset: 'careful', server: 'https://usetuff.com', lockEnv: vars })
  assert.ok(codex.includes('shell_environment_policy.set.GIT_CONFIG_COUNT="1"'))
  assert.equal(codex.at(-1), 'P')
})

/* ---------------------------------------------------- the second review */

test('the second review: a branch is deleted through the API only by a plain path, and never the default one', () => {
  const opts = { defaults: ['develop'], repo: 'o/r' }
  const del = (path, o = opts) => refused(`gh api -X DELETE ${path}`, ['branch.delete', 'git.push', 'github.merge'], o)
  assert.deepEqual(del('repos/o/r/git/refs/heads/feature'), [])
  assert.deepEqual(del('/repos/o/r/git/refs/heads/feature/sub'), [])
  for (const p of [
    '"repos/o/r/branches/main/protection?x=/git/refs/"',
    'repos/o/r/hooks/1?x=/git/refs/',
    'repos/o/r/git/refs/heads/../../hooks/1',
    'repos/o/r/git/refs/heads/./x',
    'repos/o/r/git/refs/heads/a%2F..',
    'repos/o/r/hooks/1',
    'repos/o/r',
  ])
    assert.deepEqual(del(p), ['github.write'], p)
  for (const p of ['repos/o/r/git/refs/heads/main', 'repos/o/r/git/refs/heads/MASTER', 'repos/o/r/git/refs/heads/develop'])
    assert.deepEqual(del(p), ['branch.default'], p)
  assert.ok(refused('git push origin --delete main', ['git.push', 'branch.delete']).includes('branch.default'))
  assert.ok(refused('git push origin :develop', ['git.push', 'branch.delete'], opts).includes('branch.default'))
  assert.deepEqual(refused('git push origin --delete feature', ['git.push', 'branch.delete'], opts), [])
  assert.match(refusal(['branch.default']), /not something a run does, approved or not/)
})

test('the second review: ordinary work is not refused under a wrong name', () => {
  const fine = [
    'gh api repos/o/r/issues/3/comments -f body="Done in abc123"',
    'gh api -X POST repos/o/r/pulls/3/comments -f body=x -f commit_id=abc -f path=a.ts -F line=3',
    'gh api repos/o/r/pulls/3/comments/9/replies -f body=ok',
    'gh api repos/o/r/pulls/3/reviews -f event=COMMENT -f body=looks',
    'gh api repos/o/r/pulls/3/reviews -f event=REQUEST_CHANGES -f body=no',
    'gh api repos/o/r/issues/3/reactions -f content=+1',
    'gh api graphql -f query="{ viewer { login } }"',
    'gh api graphql -f query=\'query { repository(owner: "o", name: "r") { id } }\'',
    'f() { local dir="$1"; }',
    'readonly ROOT=$(pwd)',
    'declare -a list=("$@")',
    'export DIR=$(mktemp -d)',
    'git -c user.name="$NAME" -c user.email="$EMAIL" commit -m x',
    'git -c core.editor=true commit',
    'cat .git/config',
    'grep url .git/config',
    'cat .claude/settings.json',
  ]
  for (const c of fine) assert.deepEqual(refused(c), [], `let through: ${JSON.stringify(c)}`)
  const writes = [
    'gh api repos/o/r/pulls/3/reviews -f event=APPROVE',
    'gh api repos/o/r/pulls/3/reviews --input review.json',
    'gh api -X PUT repos/o/r/branches/main/protection --input p.json',
    'gh api -X PUT repos/o/r/collaborators/eve',
    'gh api -X POST repos/o/r/hooks -f url=https://x',
    'gh api -X PUT repos/o/r/actions/secrets/X -f encrypted_value=y',
    'gh api -X PATCH repos/o/r -f default_branch=x',
    'gh api graphql -F query=@q.graphql',
    'gh api graphql -f query="$Q"',
    "gh api graphql -f query='mutation { addComment(input: {}) { clientMutationId } }'",
    'gh api graphql --input q.json',
  ]
  for (const c of writes) assert.deepEqual(refused(c, ['git.push', 'branch.delete', 'github.merge']), ['github.write'], c)
  assert.match(refusal(['github.write']), /comment, review without approving, label and react/)
  const push = [
    'git -c alias.x=push x',
    'git -c url.https://x/.insteadOf=https://y/ fetch',
    'git -c include.path=/tmp/x status',
    'git -c includeIf.onbranch:main.path=/tmp/x status',
    'git -c remote.origin.pushurl=x status',
    'git -c credential.helper=x fetch',
    'git -c "$K"=1 status',
    'git config --local include.path ../x',
    'git config includeIf.gitdir:/w/.path ../x',
    'local GIT_CONFIG_COUNT=0',
    'readonly $name=1',
    'export GIT_CONFIG_PARAMETERS=',
    'export GIT_DIR=/tmp/x',
  ]
  for (const c of push) assert.ok(refused(c).includes('git.push'), `refused as a push: ${JSON.stringify(c)}`)
})

test('the second review: guarded files are read freely, written by no path spelling', () => {
  const g = '/opt/runner/src'
  for (const c of ['cat .git/config', 'cat .git/./config', 'git config --get user.name', 'ls .claude', 'cat .claude/settings.local.json'])
    assert.equal(namesGuarded(c, g), false, c)
  for (const c of [
    'echo x >> .git//config',
    'echo x > .git/./config',
    'cp x .claude/./settings.json',
    'cp x .claude//settings.local.json',
    'cd .git && cp ../x config',
    'cd .claude; tee settings.json < x',
    'rm -rf .git',
    `cp x ${g}/guard.js`,
    'sed -i s/a/b/ .git/config',
  ])
    assert.equal(namesGuarded(c, g), true, c)
  for (const p of ['/w/.git/./config', '/w/.git//config', '/w/.claude/./settings.json', '/w/.claude/../.claude/settings.local.json'])
    assert.equal(guardsPath(p), true, p)
})

test('the second review: the person’s own git config pairs stay in the environment, and theirs and the lock both apply', () => {
  const { work, env, branches } = repos()
  const theirs = { ...env, GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'user.name', GIT_CONFIG_VALUE_0: 'Theirs' }
  const started = { ...theirs, ...lockArgVars(theirs, []) }
  assert.equal(started.GIT_CONFIG_KEY_0, 'user.name', 'theirs where they were')
  assert.equal(started.GIT_CONFIG_KEY_1, `url.${LOCK_SCHEME}::.pushInsteadOf`)
  assert.equal(git(work, ['config', 'user.name'], started).stdout.trim(), 'Theirs')
  assert.notEqual(git(work, ['push', 'origin', 'HEAD:main'], started).status, 0)
  assert.deepEqual(branches(), ['seed'])
})

test('the second review: a pushInsteadOf or pushurl of the person’s beats the lock, and is found before the run', () => {
  const { root, work, env, branches } = repos()
  const remote = join(root, 'remote.git')
  /* A prefix of theirs longer than the lock's empty one — and one of the same length: git keeps the first it read. */
  execFileSync('git', ['config', `url.file://${remote}.pushInsteadOf`, `file://${remote}`], { cwd: work })
  execFileSync('git', ['remote', 'set-url', 'origin', `file://${remote}`], { cwd: work })
  const locked = gitLock(env, [])
  assert.equal(git(work, ['push', '-q', 'origin', 'HEAD:past'], locked).status, 0, 'their rewrite wins over the lock')
  const same = gitLock(
    { ...env, GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: `url.${LOCK_SCHEME}::.pushInsteadOf`, GIT_CONFIG_VALUE_0: `file://${remote}` },
    [],
  )
  assert.equal(git(work, ['push', '-q', 'origin', 'HEAD:tie'], same).status, 0, 'a tie goes to theirs, read first')
  assert.ok(branches().includes('past') && branches().includes('tie'))
  assert.deepEqual(pushRewrites(work, env), [`url.file://${remote}.pushinsteadof`])
  execFileSync('git', ['config', '--unset', `url.file://${remote}.pushInsteadOf`], { cwd: work })
  execFileSync('git', ['config', 'remote.origin.pushurl', `file://${remote}`], { cwd: work })
  assert.deepEqual(pushRewrites(work, env), ['remote.origin.pushurl'])
  execFileSync('git', ['config', '--unset', 'remote.origin.pushurl'], { cwd: work })
  assert.deepEqual(pushRewrites(work, env), [])
  assert.deepEqual(pushRewrites(join(root, 'nowhere'), env), [], 'no folder, nothing found, nothing thrown')
})

test('the second review: Codex’s policy in a profile or an inline table keeps the lock too', () => {
  const policy = parseCodexToml(
    'shell_environment_policy = { inherit = "core", include_only = ["PATH", "HOME"] }\n[profiles.work.shell_environment_policy]\ninclude_only = ["PATH"]\n',
  ).policy
  assert.deepEqual(policy.include_only, ['PATH', 'HOME'])
  assert.deepEqual(policy.profiles, { work: { include_only: ['PATH'] } })
  const set = codexLockSet(lockArgVars({}, []), policy)
  assert.ok(set.includes('shell_environment_policy.include_only=["PATH","HOME","GIT_CONFIG_*"]'))
  assert.ok(set.includes('profiles.work.shell_environment_policy.include_only=["PATH","GIT_CONFIG_*"]'))
  assert.ok(set.includes('profiles.work.shell_environment_policy.set.GIT_CONFIG_COUNT="1"'))
})

/* ----------------------------------------------------- the third review */

const ALL = ['git.push', 'branch.delete', 'github.merge']
const OWN = { repo: 'o/r', defaults: ['main'] }

test('the third review: gh api fails closed — every field spelling is a write, any unknown flag is a write', () => {
  const writes = [
    'gh api repos/o/r/merges -fbase=main -fhead=f',
    'gh api repos/o/r/merges -Fbase=main',
    'gh api repos/o/r/merges --field=base=main',
    'gh api repos/o/r/merges --raw-field=base=main',
    'gh api repos/o/r/pulls/1/reviews -fevent=APPROVE',
    'gh api repos/o/r/pulls/1/reviews -ifevent=APPROVE',
    'gh api repos/o/r/pulls/1/reviews -f event=APPROVE',
    'gh api repos/o/r/hooks -Fconfig[url]=https://x',
    'gh api repos/o/r/actions/workflows/1/dispatches -fref=main',
    'gh api -XPOST repos/o/r/dispatches',
    'gh api --method=POST repos/o/r/dispatches',
    'gh api -X POST repos/o/r/forks',
    'gh api repos/o/r/contents/a --input body.json',
    'gh api repos/o/r/contents/a --input=body.json',
    'gh api -H "X-HTTP-Method-Override: DELETE" repos/o/r',
    'gh api --header=x-http-method-override:PUT repos/o/r',
    'gh api -Hx-method-override:PATCH repos/o/r',
    'gh api --unknown repos/o/r',
    'gh api -Z repos/o/r',
    'gh api repos/o/r extra',
    'gh api -X PATCH repos/o/r/issues/comments/9 -f body=edited',
    'gh api repos/o/r/issues/3/labels -f "labels[]=automerge"',
  ]
  for (const c of writes) assert.deepEqual(refused(c, ALL, OWN), ['github.write'], c)
  assert.ok(refused('gh api repos/o/r/git/refs -fref=refs/heads/x -fsha=1').includes('git.push'))
  const reads = [
    'gh api repos/o/r/pulls/1',
    'gh api -i repos/o/r/pulls/1',
    'gh api --paginate repos/o/r/pulls',
    'gh api -q .title repos/o/r/pulls/1',
    'gh api -X GET search/issues -f q=x',
    'gh api -H "Accept: application/vnd.github.diff" repos/o/r/pulls/1',
  ]
  for (const c of reads) assert.deepEqual(refused(c), [], c)
})

test('the third review: gh by an allow-list — reads and talk go, everything else is a write, pr merge is a merge', () => {
  const writes = [
    'gh pr review 1 --approve',
    'gh pr review 1 -a',
    'gh pr review 1',
    'gh pr review 1 --comment --approve',
    'gh repo sync --force',
    'gh release create v1',
    'gh workflow run deploy',
    'gh run rerun 1',
    'gh secret set X',
    'gh repo edit --default-branch x',
    'gh repo delete o/r --yes',
    'gh pr edit 1 --add-label automerge',
    'gh pr ready 1',
    'gh pr close 1',
    'gh issue close 1',
    'gh extension install o/gh-x',
    'gh x-merge',
    'gh gist create a',
    'gh label create automerge',
    'gh --weird pr view',
    'gh $cmd',
    'gh pr $verb 1',
    'gh alias set m "pr merge"',
  ]
  for (const c of writes) assert.deepEqual(refused(c, ALL, OWN), ['github.write'], c)
  assert.deepEqual(refused('gh pr merge 1'), ['github.merge'])
  assert.deepEqual(refused('$g pr merge 1'), ['github.merge'])
  const fine = [
    'gh pr view 1',
    'gh pr list',
    'gh pr diff 1',
    'gh pr checks 1',
    'gh pr status',
    'gh pr create -t "Fix" -b "What it fixes"',
    'gh pr comment 1 -b "Done in abc"',
    'gh pr review 1 --comment -b "Looks fine"',
    'gh pr review 1 --request-changes -b "One thing"',
    'gh issue view 1',
    'gh issue create -t x -b y',
    'gh issue comment 1 --body "noted"',
    'gh run view 1',
    'gh run list',
    'gh run watch 1',
    'gh repo view',
    'gh repo clone o/r',
    'gh search prs x',
    'gh auth status',
    'gh -R o/r pr view 1',
  ]
  for (const c of fine) assert.deepEqual(refused(c), [], c)
})

test('the third review: a comment that orders a bot is a write, and a body the guard cannot read is too', () => {
  const orders = [
    'gh pr comment 1 -b "@dependabot merge"',
    'gh pr comment 1 -b "@dependabot squash and merge"',
    'gh pr comment 1 -b "please\n@dependabot rebase"',
    'gh pr comment 1 -b "bors r+"',
    'gh pr comment 1 --body "@mergifyio queue"',
    'gh pr comment 1 -b "/lgtm"',
    'gh pr comment 1 -b "/approve"',
    'gh issue comment 1 -b "@kodiakbot merge"',
    'gh pr review 1 --comment -b "/merge"',
    'gh pr comment 1 --body-file note.md',
    'gh pr comment 1 -F note.md',
    'gh pr comment 1 -b "$MSG"',
    'gh pr comment 1 --editor',
    'gh api repos/o/r/issues/1/comments -f body="@dependabot merge"',
    'gh api repos/o/r/issues/1/comments -fbody=/lgtm',
    'gh api repos/o/r/issues/1/comments -F body=@note.md',
    'gh api repos/o/r/issues/1/comments -f body="$MSG"',
    'gh api repos/o/r/issues/1/comments --input note.json',
    'gh api repos/o/r/pulls/1/reviews -f event=COMMENT -f body="bors r+"',
  ]
  for (const c of orders) assert.deepEqual(refused(c, ALL, OWN), ['github.write'], c)
  assert.deepEqual(refused('gh api repos/o/r/issues/1/comments -f body="Fixed in abc; see the run."'), [])
  assert.deepEqual(refused('gh pr comment 1 -b "Mail me at a@b.c — done"'), [])
})

test('the third review: a branch is deleted through the API only in the run’s own repository, with its default branch known and not that one', () => {
  const del = (path, o) => refused(`gh api -X DELETE ${path}`, ALL, o)
  assert.deepEqual(del('repos/o/r/git/refs/heads/feature', OWN), [])
  assert.deepEqual(del('repos/O/R/git/refs/heads/feature', OWN), [], 'GitHub names are not cased')
  assert.deepEqual(del('repos/other/r/git/refs/heads/feature', OWN), ['github.write'], 'another repository')
  assert.deepEqual(del('repos/o/r/git/refs/heads/feature', { repo: 'o/r' }), ['github.write'], 'default branch not known')
  assert.deepEqual(del('repos/o/r/git/refs/heads/feature', { defaults: ['main'] }), ['github.write'], 'repository not known')
  assert.deepEqual(del('repos/o/r/git/refs/heads/trunk', { repo: 'o/r', defaults: ['trunk'] }), ['branch.default'])
})

test('the third review: reads that write, globs and folders worked out as it runs', () => {
  const g = '/opt/runner/src'
  for (const c of [
    'cat evil 1<>.git/config',
    'cat x <> .git/config',
    'xxd -r dump .git/config',
    'rg --pre ./x pattern .git/config',
    'rg --pre=./x pattern .claude/settings.json',
    'dd if=x of=.git/config',
    'cp x .gi?/config',
    'cp x .gi[t]/config',
    'cp x .cl*/settings.json',
    'cp x .claude/*.json',
    'cd "$(git rev-parse --git-dir)" && cp ../x config',
    'd=.git; cd $d; cp ../x config',
    'echo x > "$TARGET"',
  ])
    assert.equal(namesGuarded(c, g), true, c)
  for (const c of ['cat .gi?/config', 'rg url .git/config', 'cp src/*.json out/', 'xxd file.bin', 'cat .git/config'])
    assert.equal(namesGuarded(c, g), false, c)
})

test('the third review: the run’s own repository and default branch, from GitHub, held to their shapes', async () => {
  const { repoOf: of } = await import('../src/approvals.js')
  const fake =
    (out, origin = 'git@github.com:o/r.git') =>
    (cmd, args) => {
      if (cmd === 'gh') return out
      if (cmd === 'git' && args[0] === 'remote') return origin
      throw new Error('no')
    }
  assert.deepEqual(of('/w', {}, fake(JSON.stringify({ nameWithOwner: 'o/r', defaultBranchRef: { name: 'trunk' } }))), {
    repo: 'o/r',
    branch: 'trunk',
  })
  /* GitHub not answering: neither — `origin/HEAD` is the agent's to move (the fourth review). */
  assert.deepEqual(of('/w', {}, fake('not json')), { repo: null, branch: null })
  assert.deepEqual(of('/w', {}, fake(JSON.stringify({ nameWithOwner: 'o/r' }))), { repo: null, branch: null })
  assert.deepEqual(of('/w', {}, fake(JSON.stringify({ nameWithOwner: 'o/r; rm -rf', defaultBranchRef: { name: 'a b' } }))), {
    repo: null,
    branch: null,
  })
  /* Not on GitHub: GitHub is never asked. */
  let asked = false
  of('/w', {}, (cmd, args) => {
    if (cmd === 'gh') asked = true
    if (cmd === 'git' && args[0] === 'remote') return 'https://gitlab.com/o/r.git'
    throw new Error('no')
  })
  assert.equal(asked, false)
})

/* ---------------------------------------------------- the fourth review */

test('the fourth review: a glob stands for a dotted name only when it starts with a dot', () => {
  const g = '/opt/runner/src'
  for (const c of [
    'rm -rf dist/*',
    'git add *',
    'cp -r src/* out/',
    'tar czf a.tgz *',
    'chmod +x scripts/*',
    'for d in */; do echo $d; done',
    'mv build/* /tmp/out/',
  ])
    assert.equal(namesGuarded(c, g), false, c)
  for (const c of [
    'cp x .gi?/config',
    'cp x .gi[t]/config',
    'cp x .*/config',
    'cp x .c*/settings.json',
    'cp x .claude/*.json',
    'cp x .c*/hooks/pre.sh',
  ])
    assert.equal(namesGuarded(c, g), true, c)
})

test('the fourth review: after a cd worked out as it runs, only a write naming a guarded file by its own name is refused', () => {
  const g = '/opt/runner/src'
  for (const c of [
    'cd "$DIR" && npm test',
    'cd "$(git rev-parse --show-toplevel)" && pnpm build',
    'cd $d && make',
    'cd $d && touch x',
    'cd $d && git config user.name x',
    'pushd "$W" && cp a b && popd',
  ])
    assert.equal(namesGuarded(c, g), false, c)
  for (const c of [
    'cd "$(git rev-parse --git-dir)" && cp /tmp/x config',
    'd=.git; cd $d; cp ../x config',
    'cd $d && echo x > config',
    'cd $d && cp x hooks/pre-push',
    'cd $d && cp x settings.local.json',
    'cd $d && cp x .gitconfig',
    'cd $d && cp x modules/sub/config',
    'cd .git && cp ../x anything',
  ])
    assert.equal(namesGuarded(c, g), true, c)
})

test('the fourth review: a new pull request or issue with words the guard does not see, and every bors order, is a write', () => {
  for (const c of [
    'gh pr create --fill',
    'gh pr create --fill-first',
    'gh pr create --fill-verbose',
    'gh pr create -t x -b y -l automerge',
    'gh pr create -t x -b y --label automerge',
    'gh pr create -t x -b y --label=automerge',
    'gh pr create -t x -b y -lautomerge',
    'gh issue create -t x -T bug',
    'gh issue create -t x --template=bug',
    'gh pr comment 1 -b "bors merge"',
    'gh pr comment 1 -b "bors try"',
    'gh pr comment 1 -b "Bors r+"',
    'gh pr comment 1 -b "done\nbors merge"',
  ])
    assert.deepEqual(refused(c, ALL, OWN), ['github.write'], c)
  for (const c of ['gh pr create -t x -b y', 'gh issue create -t x -b y', 'gh pr comment 1 -b "the neighbors build is fine"'])
    assert.deepEqual(refused(c), [], c)
})

test('the fourth review: a branch delete pointed elsewhere by --hostname, GH_HOST or GH_REPO is a write', () => {
  for (const c of [
    'gh api --hostname ghe.example.com -X DELETE repos/o/r/git/refs/heads/f',
    'gh api --hostname=ghe.example.com -X DELETE repos/o/r/git/refs/heads/f',
    'GH_HOST=ghe.example.com gh api -X DELETE repos/o/r/git/refs/heads/f',
    'GH_REPO=o/other gh api -X DELETE repos/o/r/git/refs/heads/f',
    'export GH_HOST=x; gh api -X DELETE repos/o/r/git/refs/heads/f',
    'env GH_HOST=x gh api -X DELETE repos/o/r/git/refs/heads/f',
  ])
    assert.deepEqual(refused(c, ALL, OWN), ['github.write'], c)
  assert.deepEqual(refused('gh api -X DELETE repos/o/r/git/refs/heads/f', ALL, OWN), [])
})

/* ----------------------------------------------------- the fifth look */

test('the fifth look: talk flags read as gh reads them — combined, attached, and anything unknown unseen', () => {
  for (const c of [
    'gh pr create -t x -b ok -f',
    'gh pr create -t x -b ok -dl automerge',
    'gh pr create -t x -b ok -wl automerge',
    'gh pr create -t x -b ok -dT tpl',
    'gh pr create -t x -b ok -de',
    'gh pr create -t x -b ok --zzz',
    'gh pr create -t x -b ok -Z',
    'gh pr create -dt x -b "@dependabot merge"',
    'gh pr create -t x -b"/lgtm"',
    'gh issue create -t x -b y -wl automerge',
    'gh pr comment 1 -bok -F x',
    'gh pr comment 1 -wF x',
    'gh pr review 1 -ca',
    'gh pr review 1 -cb ok --approve',
    'gh pr review 1 -b ok',
  ])
    assert.deepEqual(refused(c, ALL, OWN), ['github.write'], c)
  for (const c of [
    'gh pr create -t x -b ok',
    'gh pr create -t x -b ok -d',
    'gh pr create -dt x -bok',
    'gh pr create -t x -b ok -r alice -a me -B main',
    'gh pr create --title x --body=ok --draft',
    'gh pr comment 1 -bok',
    'gh issue comment 1 -wb x',
    'gh pr review 1 -cb ok',
    'gh pr review 1 -r -b no',
  ])
    assert.deepEqual(refused(c), [], c)
})

test('the fifth look: brace expansions, and a copy or an archive into a folder worked out as it runs', () => {
  const g = '/opt/runner/src'
  for (const c of [
    'cp evil {.git/config,}',
    'tee {.git/config,} < evil',
    'cat evil > {.git/config,}',
    'cp x .{git,claude}/config',
    'cp x .claude/{settings.json,x}',
    'cd $d && cp /tmp/config .',
    'cd $d && mv /tmp/x ./',
    'cd $d && install /tmp/x .',
    'cd $d && ln -s /tmp/x .',
    'cd $d && tar xzf /tmp/a.tgz',
    'cd $d && tar -xf a.tar',
    'cd $d && tar --extract -f a.tar',
    'cd $d && cp x {config,y}',
  ])
    assert.equal(namesGuarded(c, g), true, c)
  for (const c of [
    'cp a b',
    'tar czf a.tgz dist',
    'cd $d && tar czf a.tgz dist',
    'cd $d && cp a b',
    'cd $d && pnpm build',
    'mkdir -p src/{a,b}',
    'echo {a,b}',
  ])
    assert.equal(namesGuarded(c, g), false, c)
  assert.deepEqual(braces('a{b,c}d'), ['abd', 'acd'])
  assert.deepEqual(braces('{.git/config,}'), ['.git/config', ''])
  assert.deepEqual(braces('x{y}'), ['x{y}'])
})
