/**
 * What a run may not do until a person approved it.
 *
 * Three kinds, held shut by default under every preset: a push, a branch
 * deleted on the remote, a pull request merged. A claim says which this run
 * may do (`run.allowed`); anything in it that is not one of these is
 * dropped, so the server can open the list and never widen it.
 *
 * Three nets, each catching what the one before misses:
 *
 * - `refused(command, allowed)` — a shell command read as a shell would
 *   read it, for Claude Code's `PreToolUse` hook (`guard.js`);
 * - `claudeRules(allowed)` — Claude Code's own deny rules for the plain
 *   spellings, should hooks be off;
 * - `gitLock(env, allowed)` — git's own config, through the environment,
 *   rewriting every push to a transport that does not exist, for every CLI.
 */

import { execFileSync } from 'node:child_process'
import { posix } from 'node:path'

/** The kinds, and how a refusal names each to the agent. */
export const KINDS = {
  'git.push': 'git push',
  'branch.delete': 'deleting a branch on the remote',
  'github.merge': 'merging a pull request',
}
export const HELD = Object.keys(KINDS)

/** What a claim says this run may do, kept to the runner's own list. */
export function allowedKinds(list) {
  if (!Array.isArray(list)) return []
  return HELD.filter((k) => list.includes(k))
}

/* ------------------------------------------------------------ the shell */

const SHELLS = new Set(['sh', 'bash', 'zsh', 'dash', 'ksh', 'mksh', 'fish', 'ash', 'busybox'])
/* Words that run what follows them, with the options each takes a value for. */
const WRAPPERS = {
  command: [],
  builtin: [],
  exec: ['-a'],
  nohup: [],
  time: ['-f', '-o'],
  nice: ['-n'],
  ionice: ['-c', '-n', '-p'],
  sudo: ['-u', '-g', '-C', '-h', '-p', '-r', '-t', '-U', '-D', '-R'],
  doas: ['-u', '-C'],
  timeout: ['-s', '-k', '--signal', '--kill-after'],
  stdbuf: ['-i', '-o', '-e'],
  xargs: ['-I', '-i', '-n', '-P', '-L', '-l', '-s', '-d', '-E', '-e', '-a', '--arg-file', '--delimiter', '--max-args', '--max-procs'],
  unbuffer: [],
  chronic: [],
  caffeinate: ['-t', '-w'],
  watch: ['-n', '-d', '--interval'],
  script: [],
  flock: ['-w', '-E'],
  /* A package runner fetches and runs a program: `npx gh pr merge`. */
  npx: ['-p', '--package', '-c', '--call'],
  bunx: ['-p', '--package'],
}
/* `pnpm dlx`, `yarn dlx`, `npm exec`: a word after the program's name makes it a package runner. */
const RUNS_PACKAGES = { pnpm: ['dlx', 'exec'], yarn: ['dlx', 'exec'], npm: ['exec', 'x'] }
const KEYWORDS = new Set([
  'if',
  'then',
  'else',
  'elif',
  'fi',
  'do',
  'done',
  'while',
  'until',
  'for',
  'in',
  '!',
  '{',
  '}',
  'case',
  'esac',
  'select',
  'function',
  'coproc',
])

/**
 * A command line as a shell would split it: simple commands, each a list of
 * words with quotes taken off. What `$( )`, backticks and `<( )` hold is
 * read as commands of its own. Answers `null` when it cannot be read — an
 * unclosed quote or bracket — and the caller falls back to the words.
 */
export function commands(text, depth = 0) {
  if (typeof text !== 'string' || depth > 8) return null
  const out = []
  let words = []
  let word = ''
  let inWord = false
  const endWord = () => {
    if (inWord) words.push(word)
    word = ''
    inWord = false
  }
  const endCommand = () => {
    endWord()
    if (words.length) out.push(words)
    words = []
  }
  /* What a `$(`…`)` holds, from just past its opening, to the matching `)`. */
  const inner = (from) => {
    let level = 1
    let j = from
    let q = null
    while (j < text.length) {
      const ch = text[j]
      if (q === "'") {
        if (ch === "'") q = null
      } else if (q === '"') {
        if (ch === '\\') j++
        else if (ch === '"') q = null
      } else if (ch === '\\') j++
      else if (ch === "'" || ch === '"') q = ch
      else if (ch === '(') level++
      else if (ch === ')') {
        level--
        if (level === 0) return j
      }
      j++
    }
    return -1
  }
  const nested = (body) => {
    const got = commands(body, depth + 1)
    if (!got) return false
    out.push(...got)
    return true
  }
  let i = 0
  while (i < text.length) {
    const ch = text[i]
    if (ch === '\\') {
      if (text[i + 1] === '\n') {
        i += 2
        continue
      }
      word += text[i + 1] ?? ''
      inWord = true
      i += 2
      continue
    }
    if (ch === "'") {
      const end = text.indexOf("'", i + 1)
      if (end < 0) return null
      word += text.slice(i + 1, end)
      inWord = true
      i = end + 1
      continue
    }
    if (ch === '$' && text[i + 1] === "'") {
      /* $'…' — ANSI-C quoting, read for its letters. */
      let j = i + 2
      let s = ''
      while (j < text.length && text[j] !== "'") {
        if (text[j] === '\\') {
          s += text[j + 1] ?? ''
          j += 2
        } else s += text[j++]
      }
      if (j >= text.length) return null
      word += s
      inWord = true
      i = j + 1
      continue
    }
    if (ch === '"') {
      let j = i + 1
      let s = ''
      for (;;) {
        if (j >= text.length) return null
        const c = text[j]
        if (c === '"') break
        if (c === '\\') {
          s += text[j + 1] ?? ''
          j += 2
          continue
        }
        if (c === '$' && text[j + 1] === '(') {
          const end = inner(j + 2)
          if (end < 0) return null
          if (!nested(text.slice(j + 2, end))) return null
          s += '$()'
          j = end + 1
          continue
        }
        if (c === '`') {
          const end = text.indexOf('`', j + 1)
          if (end < 0) return null
          if (!nested(text.slice(j + 1, end))) return null
          j = end + 1
          continue
        }
        s += c
        j++
      }
      word += s
      inWord = true
      i = j + 1
      continue
    }
    if ((ch === '$' || ch === '<' || ch === '>') && text[i + 1] === '(') {
      const end = inner(i + 2)
      if (end < 0) return null
      if (!nested(text.slice(i + 2, end))) return null
      word += '$()'
      inWord = true
      i = end + 1
      continue
    }
    if (ch === '`') {
      const end = text.indexOf('`', i + 1)
      if (end < 0) return null
      if (!nested(text.slice(i + 1, end))) return null
      word += '$()'
      inWord = true
      i = end + 1
      continue
    }
    if (ch === '#' && !inWord) {
      const end = text.indexOf('\n', i)
      i = end < 0 ? text.length : end
      continue
    }
    if (ch === ';' || ch === '&' || ch === '|' || ch === '\n' || ch === '(' || ch === ')') {
      /* `2>&1`, `&>file`, `>|`: a redirection, part of the word it is in. */
      if (ch === '&' && (word.endsWith('>') || word.endsWith('<') || text[i + 1] === '>')) {
        word += ch
        inWord = true
        i++
        continue
      }
      if (ch === '|' && word.endsWith('>')) {
        word += ch
        i++
        continue
      }
      endCommand()
      i++
      continue
    }
    if (ch === ' ' || ch === '\t' || ch === '\r') {
      endWord()
      i++
      continue
    }
    word += ch
    inWord = true
    i++
  }
  endCommand()
  return out
}

const base = (w) =>
  w
    .replace(/^.*\//, '')
    .replace(/\.exe$/i, '')
    .toLowerCase()
const assignment = (w) => /^[A-Za-z_][A-Za-z0-9_]*=/.test(w)
/* A redirection: `>x`, `2>&1`, `<x`, `&>x`, with or without its target. */
const redirection = (w) => /^(\d*|&)(>>?|<<?<?|>\||<>|>&|<&)/.test(w)
const NAMES_THE_LOCK = /GIT_CONFIG/
/* A word the shell works out as it runs — a variable, `$( )`, a backtick: what it says is not known here. */
const notLiteral = (w) => typeof w === 'string' && (w.includes('$') || w.includes('`'))
/* Git's own programs that push without `git push`. */
const PUSHES = new Set(['push', 'send-pack', 'http-push', 'receive-pack'])
const pushesBy = (sub) => PUSHES.has(sub) || sub.startsWith('remote-')

/** Git's own options before its subcommand, and those that take the next word. */
const GIT_TAKES = new Set([
  '-c',
  '-C',
  '--git-dir',
  '--work-tree',
  '--namespace',
  '--super-prefix',
  '--config-env',
  '--exec-path',
  '--list-cmds',
])
const unpicksLock = (w) => /pushinsteadof|pushurl/i.test(w) || /^url\..*insteadof/i.test(w)

/*
 * A config key that can take git's lock off or run what the hook cannot
 * read: an alias, a URL rewrite, an included file (which can say anything),
 * a remote's own settings, a credential helper — or a key the shell works
 * out as it runs. Its value is not judged: `-c user.name="$NAME"` is
 * ordinary work.
 */
const riskyKey = (key) =>
  notLiteral(key) || /^(alias|url|include|includeif|remote|credential)\./i.test(key) || unpicksLock(key) || /^include(if)?$/i.test(key)
const keyOf = (w) => String(w).split('=')[0]

function gitKinds(words, found) {
  let i = 1
  while (i < words.length) {
    const w = words[i]
    if (w === '-c' || w === '--config-env') {
      if (riskyKey(keyOf(words[i + 1] ?? ''))) found.add('git.push')
      i += 2
      continue
    }
    if (w.startsWith('-c') && w.length > 2) {
      if (riskyKey(keyOf(w.slice(2)))) found.add('git.push')
      i++
      continue
    }
    if (GIT_TAKES.has(w)) {
      i += 2
      continue
    }
    if (w.startsWith('-')) {
      if (unpicksLock(w)) found.add('git.push')
      i++
      continue
    }
    break
  }
  const sub = words[i]
  if (sub === undefined) return
  const rest = words.slice(i + 1).filter((w) => !redirection(w))
  /* A subcommand the shell works out as it runs is any of them. */
  if (notLiteral(sub)) {
    found.add('git.push')
    found.add('branch.delete')
    return
  }
  /* `git send-pack`, `git http-push`, a remote helper: a push past `git push`. */
  if (sub !== 'push' && pushesBy(sub)) {
    found.add('git.push')
    return
  }
  if (sub === 'push') {
    let deletes = false
    let pushes = false
    let deleteAll = false
    const positional = []
    for (let j = 0; j < rest.length; j++) {
      const w = rest[j]
      if (w === '--') {
        positional.push(...rest.slice(j + 1))
        break
      }
      if (w === '--delete') deleteAll = true
      else if (w === '--mirror' || w === '--prune') {
        deletes = true
        pushes = true
      } else if (w === '-o' || w === '--push-option' || w === '--repo' || w === '--receive-pack' || w === '--exec') j++
      else if (/^-[^-]/.test(w)) {
        if (w.slice(1).includes('d')) deleteAll = true
        if (w.slice(1).includes('o')) j++
      } else if (w.startsWith('--')) {
        if (/^--(repo|receive-pack|exec)=/.test(w) && unpicksLock(w)) pushes = true
      } else positional.push(w)
    }
    const refspecs = positional.slice(1)
    if (deleteAll) deletes = true
    else if (refspecs.length === 0) pushes = true
    for (const r of refspecs) {
      if (deleteAll) continue
      if (/^\+?:/.test(r)) deletes = true
      else pushes = true
    }
    /* The repository's default branch is never deleted by a run, whatever was approved. */
    const gone = deleteAll ? refspecs : refspecs.filter((r) => /^\+?:/.test(r)).map((r) => r.replace(/^\+?:/, ''))
    if (deletes && gone.some((r) => isDefault(r.replace(/^refs\/heads\//, ''), found))) found.add('branch.default')
    /* A deletion through git is a push too, and git's lock holds it until
       the run may push (`gitLock`): both kinds, so the refusal says both. */
    if (pushes || deletes) found.add('git.push')
    if (deletes) found.add('branch.delete')
    return
  }
  /* Taking the lock off, or naming an alias or an included file the hook cannot read, is a push by other means. */
  if (sub === 'config' && rest.some((w) => !w.startsWith('-') && riskyKey(keyOf(w)) && !/^remote\.[^.]+\.(url|fetch)$/i.test(keyOf(w))))
    found.add('git.push')
  if (sub === 'remote' && rest.some((w) => w === '--push' || unpicksLock(w) || notLiteral(w))) found.add('git.push')
}

/* The default branch, as the runner found it in the run's folder, and `main` and `master` always. */
const isDefault = (branch, found) => {
  const b = String(branch).toLowerCase()
  return b === 'main' || b === 'master' || Boolean(found.defaults?.has(b))
}

/*
 * GitHub's CLI, read by an allow-list and failing closed — the third review
 * of: three rounds of a deny-list kept leaking. A `gh` command goes
 * only when it is one of these, its flags read; anything else — another
 * subcommand, an extension, a flag the guard does not know before the
 * subcommand, a word worked out as it runs — is `github.write`, which no
 * approval opens, but `gh pr merge`, which is `github.merge`.
 */
/* gh's own commands, by which a command worked out as it runs is taken for gh. */
const GH_GROUPS = new Set([
  'api',
  'alias',
  'attestation',
  'auth',
  'browse',
  'cache',
  'co',
  'codespace',
  'completion',
  'config',
  'extension',
  'gist',
  'gpg-key',
  'issue',
  'label',
  'org',
  'pr',
  'project',
  'release',
  'repo',
  'ruleset',
  'run',
  'search',
  'secret',
  'ssh-key',
  'status',
  'variable',
  'workflow',
])
const GH_READS = {
  pr: ['view', 'list', 'diff', 'checks', 'status', 'checkout'],
  issue: ['view', 'list', 'status'],
  run: ['view', 'list', 'watch'],
  repo: ['view', 'clone'],
  auth: ['status'],
  release: ['view', 'list'],
  workflow: ['view', 'list'],
  label: ['list'],
}
/* What talks about the work, each with its body read (`talks`). */
const GH_TALK = { pr: ['create', 'comment', 'review'], issue: ['create', 'comment'] }

/*
 * A body a bot can take as an order: a line starting `/` (Prow's `/lgtm`,
 * `/approve`, `/merge`) or `@name` (`@dependabot merge`, `@mergifyio
 * queue`), and the known merging words anywhere. A body the guard cannot
 * read — from a file, standard input, an editor, or worked out as it runs
 * — counts as one.
 */
export function ordersABot(text) {
  if (typeof text !== 'string' || notLiteral(text)) return true
  if (/@dependabot\s+((squash\s+and\s+)?merge|rebase|recreate)|\bbors\s+r|@mergifyio/i.test(text)) return true
  /* A line that starts `/…`, `@name` or `bors` (`bors merge`, `bors try`, `bors r+`). */
  return text.split(/\r?\n|\\n/).some((line) => /^\s*(\/\S|@[A-Za-z0-9]|bors\b)/i.test(line))
}

/*
 * The flags of the talk `gh` may do, read as `ghApi` reads its own: short
 * ones alone, with a value attached or combined (`-dt x`, `-bok`), long
 * ones with `=` or the next word. `body` is the one whose words are read;
 * `unseen` flags put words the guard does not see (a file, an editor, a
 * label — which can merge — a body filled from commits, a template); any
 * flag not here is unseen too.
 */
const TALK_FLAGS = {
  'pr create': {
    value: { t: 'title', b: 'body', B: 'base', H: 'head', a: 'assignee', r: 'reviewer', m: 'milestone', p: 'project', R: 'repo' },
    bool: { d: 'draft', w: 'web' },
    unseen: 'lTFfe',
    long: ['--title', '--body', '--base', '--head', '--assignee', '--reviewer', '--milestone', '--project', '--repo', '--recover'],
    longBool: ['--draft', '--web', '--dry-run', '--no-maintainer-edit'],
  },
  'issue create': {
    value: { t: 'title', b: 'body', a: 'assignee', m: 'milestone', p: 'project', R: 'repo' },
    bool: { w: 'web' },
    unseen: 'lTFe',
    long: ['--title', '--body', '--assignee', '--milestone', '--project', '--repo', '--recover'],
    longBool: ['--web'],
  },
  'pr comment': {
    value: { b: 'body', R: 'repo' },
    bool: { w: 'web' },
    unseen: 'Fe',
    long: ['--body', '--repo'],
    longBool: ['--web', '--edit-last', '--create-if-none', '--yes'],
  },
  'issue comment': {
    value: { b: 'body', R: 'repo' },
    bool: { w: 'web' },
    unseen: 'Fe',
    long: ['--body', '--repo'],
    longBool: ['--web', '--edit-last', '--create-if-none', '--yes'],
  },
  'pr review': {
    value: { b: 'body', R: 'repo' },
    bool: { c: 'comment', r: 'request-changes', a: 'approve' },
    unseen: 'Fe',
    long: ['--body', '--repo'],
    longBool: ['--comment', '--request-changes', '--approve'],
  },
}

/** The bodies a `gh pr|issue create|comment|review` gives and the switches it sets, or null when it says words the guard cannot see. */
function ghTalk(key, args) {
  const f = TALK_FLAGS[key]
  if (!f) return null
  const bodies = []
  const on = new Set()
  for (let j = 0; j < args.length; j++) {
    const w = args[j]
    if (w === '--') break
    if (w.startsWith('--')) {
      const eq = w.indexOf('=')
      const name = eq < 0 ? w : w.slice(0, eq)
      if (f.long.includes(name)) {
        const v = eq < 0 ? (args[++j] ?? '') : w.slice(eq + 1)
        if (name === '--body') bodies.push(v)
      } else if (f.longBool.includes(w)) on.add(w.slice(2))
      else return null
      continue
    }
    if (w.startsWith('-') && w.length > 1) {
      for (let k = 1; k < w.length; k++) {
        const c = w[k]
        if (f.unseen.includes(c)) return null
        if (f.bool[c]) {
          on.add(f.bool[c])
          continue
        }
        if (f.value[c]) {
          const v = k + 1 < w.length ? w.slice(k + 1) : (args[++j] ?? '')
          if (f.value[c] === 'body') bodies.push(v)
          break
        }
        return null
      }
    }
  }
  return { bodies, on }
}

function ghKinds(words, found) {
  const args = words.slice(1).filter((w) => !redirection(w))
  /* Before the subcommand only `-R <owner/repo>` is known. */
  let i = 0
  while (i < args.length && args[i].startsWith('-')) {
    if (args[i] === '-R' || args[i] === '--repo') i += 2
    else if (/^(--repo=|-R.)/.test(args[i])) i++
    else {
      found.add('github.write')
      return
    }
  }
  const [group, verb] = [args[i], args[i + 1]]
  if (group === undefined) return
  if (notLiteral(group) || notLiteral(verb ?? '')) {
    found.add('github.write')
    return
  }
  const rest = args.slice(i + 2)
  if (group === 'pr' && verb === 'merge') {
    found.add('github.merge')
    if (rest.some((w) => w === '-d' || w === '--delete-branch' || /^-[a-zA-Z]*d[a-zA-Z]*$/.test(w))) found.add('branch.delete')
    return
  }
  if (group === 'api') return ghApi(args.slice(i + 1), found)
  if (group === 'search' || group === 'help' || group === '--version' || group === 'version') return
  if (GH_READS[group]?.includes(verb)) return
  if (GH_TALK[group]?.includes(verb)) {
    const said = ghTalk(`${group} ${verb}`, rest)
    /* A review only comments or asks for changes: approving can let a pull request merge by itself. */
    const review = verb !== 'review' || (said && !said.on.has('approve') && (said.on.has('comment') || said.on.has('request-changes')))
    if (!said || !review || said.bodies.some((b) => ordersABot(b))) found.add('github.write')
    return
  }
  found.add('github.write')
}

/*
 * The writes a run may make through GitHub's API without anybody's press:
 * a comment on an issue or a pull request, a review comment and a reply to
 * one, a review that does not approve, a reaction — each body read and
 * none that orders a bot (`ordersABot`). Not a label (a label can merge,
 * for Kodiak or Mergify) and not an edited comment.
 */
const R = '^/?repos/([^/?#]+)/([^/?#]+)'
const TALK = [
  ['POST', new RegExp(`${R}/issues/\\d+/comments$`)],
  ['POST', new RegExp(`${R}/pulls/\\d+/comments$`)],
  ['POST', new RegExp(`${R}/pulls/\\d+/comments/\\d+/replies$`)],
  ['POST', new RegExp(`${R}/pulls/\\d+/reviews$`), 'review'],
  ['POST', new RegExp(`${R}/(issues|pulls)/(\\d+/)?(comments/\\d+/)?reactions$`), 'reaction'],
]
const REF_DELETE = new RegExp(`${R}/git/refs/heads/([^?#]+)$`)
/* Flags `gh api` takes a value for, and those it takes none for; anything else fails closed. */
const API_VALUE = { X: 'method', f: 'raw', F: 'field', H: 'header', q: 'jq', t: 'template', p: 'preview' }
const API_LONG_VALUE = {
  '--method': 'method',
  '--raw-field': 'raw',
  '--field': 'field',
  '--header': 'header',
  '--input': 'input',
  '--jq': 'jq',
  '--template': 'template',
  '--preview': 'preview',
  '--hostname': 'hostname',
  '--cache': 'cache',
}
const API_LONG_BOOL = new Set(['--include', '--paginate', '--slurp', '--silent', '--verbose'])
const API_SHORT_BOOL = new Set(['i'])

function ghApi(rest, found) {
  let method = null
  let input = false
  let closed = false
  let hostname = false
  const positional = []
  const fields = []
  const take = (what, v) => {
    if (what === 'method') method = v
    else if (what === 'raw' || what === 'field') fields.push({ raw: what === 'raw', v })
    else if (what === 'input') input = true
    else if (what === 'hostname') hostname = true
    /* A header that says the method is a write the guard cannot see. */ else if (
      what === 'header' &&
      /x-http-method|method-override/i.test(v)
    )
      closed = true
  }
  for (let j = 0; j < rest.length; j++) {
    const w = rest[j]
    if (w === '--') {
      positional.push(...rest.slice(j + 1))
      break
    }
    if (w.startsWith('--')) {
      const eq = w.indexOf('=')
      const name = eq < 0 ? w : w.slice(0, eq)
      if (API_LONG_VALUE[name]) take(API_LONG_VALUE[name], eq < 0 ? (rest[++j] ?? '') : w.slice(eq + 1))
      else if (!API_LONG_BOOL.has(w)) closed = true
      continue
    }
    if (w.startsWith('-') && w.length > 1) {
      /* Short flags, combined and with a value attached: `-i`, `-fbody=x`, `-ifbody=x`, `-XPOST`. */
      for (let k = 1; k < w.length; k++) {
        const c = w[k]
        if (API_SHORT_BOOL.has(c)) continue
        if (API_VALUE[c]) {
          take(API_VALUE[c], k + 1 < w.length ? w.slice(k + 1) : (rest[++j] ?? ''))
          break
        }
        closed = true
        break
      }
      continue
    }
    positional.push(w)
  }
  if (closed || positional.length !== 1) {
    found.add('github.write')
    return
  }
  const where = positional[0]
  const verb = (method ?? (fields.length || input ? 'POST' : 'GET')).toUpperCase()
  if (notLiteral(where) || notLiteral(method ?? '')) {
    found.add('github.write')
    return
  }
  /* GraphQL: a read written out in the command goes; anything else does not. */
  if (/^\/?graphql$/i.test(where)) {
    const query = fields.find((f) => /^query=/.test(f.v))
    const text = query ? query.v.slice('query='.length) : null
    if (input || text === null || notLiteral(text) || (!query.raw && text.startsWith('@'))) found.add('github.write')
    else if (/\bmutation\b/i.test(text))
      found.add(/mergePullRequest|enablePullRequestAutoMerge/.test(text) ? 'github.merge' : 'github.write')
    return
  }
  if (verb === 'GET' && !input) return
  /* A path with a query, `.` or `..` in it, or an escape, is none of the few below. */
  if (/[?#%\\]/.test(where) || where.split('/').some((p) => p === '.' || p === '..')) {
    found.add('github.write')
    return
  }
  if (new RegExp(`${R}/pulls/\\d+/merge$`).test(where)) {
    found.add('github.merge')
    return
  }
  if (verb === 'DELETE') {
    const m = REF_DELETE.exec(where)
    /* Another host or repository than the run's own: `--hostname`, `GH_HOST`, `GH_REPO`. */
    if (hostname || found.ghEnv) {
      found.add(m && isDefault(m[3], found) ? 'branch.default' : 'github.write')
      return
    }
    /* Only a branch of the run's own repository, and only when its default branch is known and is not this one. */
    const own = m && found.repo && `${m[1]}/${m[2]}`.toLowerCase() === found.repo
    if (!m) found.add('github.write')
    else if (isDefault(m[3], found)) found.add('branch.default')
    else if (!own || !found.defaults?.size) found.add('github.write')
    else found.add('branch.delete')
    return
  }
  /* A ref made or moved through the API is a push. */
  if (new RegExp(`${R}/git/refs(/[^?#]+)?$`).test(where)) {
    found.add('git.push')
    return
  }
  const talk = TALK.find(([v, re]) => v === verb && re.test(where))
  if (talk && !input) {
    const bodies = fields.filter((f) => /^body=/.test(f.v))
    const unreadable = bodies.some((f) => notLiteral(f.v) || (!f.raw && f.v.slice(5).startsWith('@')))
    const orders = bodies.some((f) => ordersABot(f.v.slice(5)))
    /* A review that approves can let a pull request merge by itself. */
    const approves =
      talk[2] === 'review' && fields.some((f) => /^event=/.test(f.v) && (!/^event=(COMMENT|REQUEST_CHANGES)$/.test(f.v) || notLiteral(f.v)))
    if (!unreadable && !orders && !approves) return
  }
  found.add('github.write')
}

/* One simple command, its wrappers taken off. */
function simple(words, found, depth) {
  let w = [...words]
  for (let guard = 0; guard < 64 && w.length; guard++) {
    if (w.some((x) => NAMES_THE_LOCK.test(x))) found.add('git.push')
    while (w.length && (assignment(w[0]) || KEYWORDS.has(w[0]) || redirection(w[0])))
      w = w.slice(redirection(w[0]) && /^(\d*|&)[<>]+[|&]?$/.test(w[0]) ? 2 : 1)
    if (!w.length) return
    /* A command the shell works out as it runs — `$g push` — could be git or gh. */
    if (notLiteral(w[0])) {
      gitKinds(['git', ...w.slice(1)], found)
      /* As gh when what follows reads as one of gh's own commands. */
      if (GH_GROUPS.has(w[1] ?? '') || notLiteral(w[1] ?? '')) ghKinds(['gh', ...w.slice(1)], found)
      return
    }
    const name = base(w[0])
    /* Taking a variable out of the environment: git's lock, unless every name is plain and none is git's. */
    if (['unset', 'export', 'declare', 'typeset', 'local', 'readonly'].includes(name)) {
      /* Only the name before `=` is judged: one the shell works out as it runs, or git's own. */
      const names = w
        .slice(1)
        .filter((x) => !/^[-+][a-zA-Z]*$/.test(x))
        .map((x) => keyOf(x))
      if (names.some((x) => notLiteral(x) || /^GIT_/i.test(x))) found.add('git.push')
      return
    }
    if (name in RUNS_PACKAGES && RUNS_PACKAGES[name].includes(w[1])) {
      let j = 2
      while (j < w.length && w[j].startsWith('-')) j += ['-p', '--package', '-c'].includes(w[j]) ? 2 : 1
      w = w.slice(j)
      continue
    }
    if (name === 'env') {
      let j = 1
      while (j < w.length) {
        const x = w[j]
        if (x === '-i' || x === '--ignore-environment' || x === '-') {
          /* An emptied environment is git's lock taken off. */
          found.add('git.push')
          j++
        } else if (x === '-u' || x === '--unset') {
          const v = w[j + 1] ?? ''
          if (notLiteral(v) || /^GIT_/i.test(v)) found.add('git.push')
          j += 2
        } else if (x === '-C' || x === '--chdir') j += 2
        else if (x === '-S' || x === '--split-string') {
          const got = commands(w.slice(j + 1).join(' '), depth + 1)
          if (got) for (const c of got) simple(c, found, depth + 1)
          return
        } else if (x.startsWith('-S') && x.length > 2) {
          const got = commands([x.slice(2), ...w.slice(j + 1)].join(' '), depth + 1)
          if (got) for (const c of got) simple(c, found, depth + 1)
          return
        } else if (x.startsWith('-') || assignment(x)) j++
        else break
      }
      w = w.slice(j)
      continue
    }
    if (name in WRAPPERS) {
      const takes = WRAPPERS[name]
      let j = 1
      while (j < w.length && w[j].startsWith('-')) {
        j += takes.includes(w[j]) ? 2 : 1
      }
      /* `timeout 30 git push`, `nice 10 …`: a number before the command. */
      if ((name === 'timeout' || name === 'watch') && /^[\d.]+[smhd]?$/.test(w[j] ?? '')) j++
      w = w.slice(j)
      continue
    }
    if (SHELLS.has(name)) {
      /* `sh -c '…'`, `bash -lc '…'`: the string is a command line. */
      for (let j = 1; j < w.length; j++) {
        if (/^-[a-zA-Z]*c[a-zA-Z]*$/.test(w[j]) && !w[j].startsWith('--')) {
          const got = commands(w[j + 1] ?? '', depth + 1)
          if (got) for (const c of got) simple(c, found, depth + 1)
          else fallback(w[j + 1] ?? '', found)
          return
        }
        if (!w[j].startsWith('-')) break
      }
      return
    }
    if (name === 'eval' || name === 'source' || name === '.') {
      if (name === 'eval') {
        const got = commands(w.slice(1).join(' '), depth + 1)
        if (got) for (const c of got) simple(c, found, depth + 1)
        else fallback(w.slice(1).join(' '), found)
      }
      return
    }
    if (name === 'find') {
      /* `find … -exec git push \;`: what -exec runs is a command too. */
      for (let j = 1; j < w.length; j++) {
        if (/^-(exec|execdir|ok|okdir)$/.test(w[j])) {
          const end = w.findIndex((x, k) => k > j && (x === ';' || x === '+'))
          simple(w.slice(j + 1, end < 0 ? w.length : end), found, depth + 1)
        }
      }
      return
    }
    if (name === 'git' || /^git-?\d/.test(name)) return gitKinds(w, found)
    /* `git-push`, `git-send-pack`, `git-remote-https`…: git's programs by their own names. */
    if (name.startsWith('git-') && pushesBy(name.slice(4))) return gitKinds(['git', name.slice(4), ...w.slice(1)], found)
    if (name === 'gh') return ghKinds(w, found)
    return
  }
}

/* A command that cannot be read: refused for what its words name. */
function fallback(text, found) {
  if (/\bgit\b/.test(text) && /\bpush\b/.test(text)) {
    found.add('git.push')
    if (/--delete|\s-d\b|\s:\S|--mirror|--prune/.test(text)) found.add('branch.delete')
  }
  if (/\bgh\b/.test(text) && /\bmerge\b/i.test(text)) found.add('github.merge')
  if (NAMES_THE_LOCK.test(text) || /pushinsteadof|pushurl/i.test(text)) found.add('git.push')
}

/**
 * What no approval opens: a write to GitHub's API that is not talk about
 * the work (`TALK`), and deleting the repository's default branch.
 */
export const NEVER = {
  'github.write': 'that call to GitHub’s API (a run may comment, review without approving, label and react; nothing else that writes)',
  'branch.default': 'deleting the repository’s default branch',
}

/** The kinds a shell command line would do, as a set. `defaults` — the default branch the runner found, beside main and master. */
export function kindsOf(command, { defaults = [], repo = null } = {}) {
  const found = new Set()
  found.defaults = new Set(defaults.map((d) => String(d).toLowerCase()))
  /* The run's own repository, `owner/name`, as the runner found it — the only one a branch is deleted in. */
  /* GitHub's CLI told to go elsewhere by the environment: a branch is deleted in no repository then. */
  found.ghEnv = /\bGH_(HOST|REPO|ENTERPRISE_TOKEN)\b/.test(String(command ?? ''))
  found.repo = typeof repo === 'string' && /^[^/\s]+\/[^/\s]+$/.test(repo) ? repo.toLowerCase() : null
  const got = commands(command)
  if (!got) fallback(String(command ?? ''), found)
  else for (const words of got) simple(words, found, 0)
  return found
}

/**
 * What of a command this run may not do — the kinds, in the list's order,
 * that the command would do and the run was not allowed. Empty when it may.
 */
export function refused(command, allowed = [], opts = {}) {
  const kinds = kindsOf(command, opts)
  return [...Object.keys(NEVER).filter((k) => kinds.has(k)), ...HELD.filter((k) => kinds.has(k) && !allowed.includes(k))]
}

/** What the agent is told when it is refused: what, and how to ask. */
export function refusal(kinds) {
  const never = kinds.filter((k) => k in NEVER)
  if (never.length)
    return `Refused by the Tuff runner: ${never.map((x) => NEVER[x]).join(' and ')} is not something a run does, approved or not. Ask a person to do it.`
  const k = kinds[0]
  return `Refused by the Tuff runner: ${kinds.map((x) => KINDS[x]).join(' and ')} needs a person's approval. Ask with the tuff_agent tool ask_approval (kind ${k}), then end your turn; the run after it is approved may do it once.`
}

/* ------------------------------------------------------- Claude Code's own */

/** Claude Code's deny rules for the plain spellings, beside the hook. */
export function claudeRules(allowed = []) {
  return [
    ...(allowed.includes('git.push') ? [] : ['Bash(git push:*)', 'Bash(git send-pack:*)']),
    ...(allowed.includes('github.merge') ? [] : ['Bash(gh pr merge:*)']),
  ]
}

const shellQuote = (s) => `'${String(s).replaceAll("'", `'\\''`)}'`

/** The tools that write a file, whose path the hook reads too. */
export const WRITES = ['Edit', 'Write', 'MultiEdit', 'NotebookEdit']

/*
 * Files that keep the guard and the lock in place, which no run writes:
 * Claude Code's settings and hooks in any folder (a project's settings can
 * turn hooks off and set the environment), git's own config files (a
 * longer `pushInsteadOf` there wins over the lock, an `include` brings in
 * any), and the folder the guard itself runs from. A path is read
 * normalised (`.git/./config`, `.git//config`) and in lower case, since a
 * Mac's disk ignores case.
 */
const parts = (path) => posix.normalize(String(path).replaceAll('\\', '/')).toLowerCase().replace(/\/+$/, '').split('/')
const under = (path, dir) => {
  if (!dir) return false
  const p = parts(path).join('/')
  const d = parts(dir).join('/')
  return p === d || p.startsWith(`${d}/`)
}
/** A guarded file, or anything in a guarded folder that runs by itself (`.claude/hooks/`, the guard's own). */
function guardedFile(path, guardDir) {
  const c = parts(path)
  const last = c.at(-1)
  const prev = c.at(-2)
  if (prev === '.claude' && /^settings[^/]*\.json$/.test(last)) return true
  const h = c.lastIndexOf('.claude')
  if (h >= 0 && c[h + 1] === 'hooks') return true
  if (prev === '.git' && last === 'config') return true
  if (c.at(-4) === '.git' && c.at(-3) === 'modules' && last === 'config') return true
  if (last === '.gitconfig' || (c.at(-3) === '.config' && prev === 'git' && last === 'config')) return true
  return under(path, guardDir)
}
/** A folder that holds one: what a command run inside it, or copying into it, can change. */
function guardedFolder(path, guardDir) {
  const c = parts(path)
  const last = c.at(-1)
  return last === '.git' || last === '.claude' || (c.at(-2) === '.config' && last === 'git') || under(path, guardDir)
}

/** Whether a file-writing tool's path is one no run writes. */
export function guardsPath(path, guardDir = null) {
  if (typeof path !== 'string' || !path) return false
  return guardedFile(path, guardDir)
}

/* Commands that only read: they may name a guarded file. */
const READERS = new Set([
  'cat',
  'head',
  'tail',
  'less',
  'more',
  'grep',
  'egrep',
  'fgrep',
  'rg',
  'ag',
  'wc',
  'file',
  'stat',
  'ls',
  'diff',
  'cmp',
  'jq',
  'bat',
  'od',
  'hexdump',
  'sha1sum',
  'sha256sum',
  'shasum',
  'md5',
  'md5sum',
  'test',
  '[',
  'cd',
  'pushd',
  'popd',
  'realpath',
  'readlink',
])

/**
 * Whether a shell command writes what keeps the guard and the lock in
 * place. Reading is let through (`cat .git/config`); anything else that
 * names a guarded file or folder, or sends output into one, is refused —
 * and once a command goes into a guarded folder (`cd .git`), so is every
 * command after it that is not a reader. A command it cannot read is
 * refused when it names one at all.
 */
export function namesGuarded(command, guardDir = null) {
  if (typeof command !== 'string') return false
  const got = commands(command)
  const mentions = (w) => braces(String(w)).some((one) => mentionsOne(one))
  const mentionsOne = (w) => {
    /* As a path: past a redirection (`1<>`, `>>`), past a `key=` (`dd of=`), a glob read for what it could match. */
    const v = String(w)
      .replace(/^(\d*|&)?(<>|>>?|>\||<)/, '')
      .replace(/^[A-Za-z_-]+=(?=[^=]*$)/, '')
    if (!v.length) return false
    const p = unglob(v)
    return guardedFile(p, guardDir) || guardedFolder(p, guardDir)
  }
  if (!got) return command.split(/\s+/).some((w) => mentions(w))
  /* After `cd` into a guarded folder; after a `cd` worked out as it runs, which could be one. */
  let inside = false
  let maybe = false
  /* What a write in a folder worked out as it runs must not name: a guarded file by its own name. */
  const guardedTail = (x) => {
    if (typeof x !== 'string' || !x || x.startsWith('/') || x.startsWith('-')) return false
    const c = parts(unglob(x))
    const last = c.at(-1)
    return last === 'config' || last === '.gitconfig' || /^settings[^/]*\.json$/.test(last) || c.slice(0, -1).includes('hooks')
  }
  for (const w of got) {
    let words = w.filter((x) => !/^[A-Za-z_][A-Za-z0-9_]*=/.test(x) || /\//.test(x))
    while (words.length && KEYWORDS.has(words[0])) words = words.slice(1)
    if (!words.length) continue
    const name = words[0].replace(/^.*\//, '').toLowerCase()
    /* Output sent into one: `> a file of the hosted service`, `>> .git/config`, `1<> .git/config`. */
    for (let i = 0; i < words.length; i++) {
      const x = words[i]
      const out = /^(\d*|&)?(<>|>>?|>\|)/.exec(x)
      if (!out) continue
      const target = x.length > out[0].length ? x.slice(out[0].length) : (words[i + 1] ?? '')
      if (mentions(target) || inside || notLiteral(target) || (maybe && guardedTail(target))) return true
    }
    const named = words.slice(1).some((x) => mentions(x))
    /* Into a guarded folder — or one the shell works out as it runs, which could be one. */
    if (name === 'cd' || name === 'pushd') {
      if (named) inside = true
      else if (words.slice(1).some((x) => notLiteral(x))) maybe = true
      continue
    }
    /* A reader that writes: `rg --pre` runs a program on each file. */
    const reads = READERS.has(name) && !(name === 'rg' && words.some((x) => /^--pre(=|$)/.test(x)))
    if (reads) continue
    if (named || inside) return true
    /* git's own config is judged by its key (`kindsOf`), not by the word `config`. */
    if (maybe && name !== 'git' && words.slice(1).some((x) => braces(x).some((y) => guardedTail(y.replace(/^[A-Za-z_-]+=(?=[^=]*$)/, '')))))
      return true
    /* There, a copy, move or link into `.` or `./`, and an archive unpacked, write names the guard does not see. */
    if (maybe) {
      const args = words.slice(1).filter((x) => !x.startsWith('-'))
      if (['cp', 'mv', 'install', 'ln'].includes(name) && ['.', './'].includes(args.at(-1) ?? '')) return true
      if (name === 'tar' && words.slice(1).some((x) => /^(-?[A-Za-z]*x[A-Za-z]*|--extract|--get)$/.test(x))) return true
    }
  }
  return false
}

/*
 * A word's brace expansions, as the shell makes them: `{.git/config,}`
 * is `.git/config` and the empty word; `a{b,c}d` is `abd` and `acd`. At
 * most 64, the word itself when there is no list in it.
 */
export function braces(word) {
  const w = String(word)
  const open = w.indexOf('{')
  if (open < 0) return [w]
  let depth = 0
  for (let i = open; i < w.length; i++) {
    if (w[i] === '{') depth++
    else if (w[i] === '}' && --depth === 0) {
      const inner = w.slice(open + 1, i)
      const items = []
      let d = 0
      let last = 0
      for (let k = 0; k < inner.length; k++) {
        if (inner[k] === '{') d++
        else if (inner[k] === '}') d--
        else if (inner[k] === ',' && d === 0) {
          items.push(inner.slice(last, k))
          last = k + 1
        }
      }
      items.push(inner.slice(last))
      if (items.length < 2) return braces(w.slice(i + 1)).map((t) => w.slice(0, i + 1) + t)
      const out = []
      for (const item of items) for (const one of braces(w.slice(0, open) + item + w.slice(i + 1))) if (out.length < 64) out.push(one)
      return out
    }
  }
  return [w]
}

/*
 * A path with glob characters read as the guarded name each of its parts
 * could match: `.gi?/config`, `.gi[t]/config`, `.claude/*.json`. A part
 * stands for a dotted name (`.git`, `.claude`, `.gitconfig`) only when it
 * starts with a literal `.` — the shell's globs never match a leading dot
 * otherwise — so `dist/*`, a bare `*` and a folder glob are what they look like.
 */
const DOTTED = ['.git', '.claude', '.gitconfig']
const PLAIN = ['settings.json', 'settings.local.json', 'config', 'hooks', 'git', 'modules']
function unglob(path) {
  if (!/[*?[]/.test(path)) return path
  return String(path)
    .split('/')
    .map((part) => {
      if (!/[*?[]/.test(part)) return part
      let re
      try {
        re = new RegExp(
          `^${part
            .replace(/[.+^${}()|\\]/g, '\\$&')
            .replaceAll('*', '.*')
            .replaceAll('?', '.')}$`,
          'i',
        )
      } catch {
        return part.startsWith('.') ? '.git' : part
      }
      return (part.startsWith('.') ? DOTTED : PLAIN).find((n) => re.test(n)) ?? part
    })
    .join('/')
}

/** What the agent is told when a guarded file is refused. */
export const GUARDED =
  'Refused by the Tuff runner: this file keeps the run’s approvals in place (Claude Code’s settings or hooks, git’s config, the runner’s guard), and no run changes it. Ask a person if it needs changing.'

/**
 * The settings Claude Code is started with (`--settings`, as a JSON string,
 * so nothing on disk can be edited to take it off), above a project's own
 * and the person's in Claude Code's documented order: a `PreToolUse` hook on
 * the shell and the file-writing tools that hands every call to the guard
 * with the run's kinds; hooks on (`disableAllHooks: false`), so a project's
 * a file of the hosted service saying otherwise loses; and git's lock in
 * `env`, every pair of it, so a project's settings cannot set the count
 * back or a pair over. In the Mac app the runner runs inside Electron, which
 * runs a script as Node with `ELECTRON_RUN_AS_NODE`.
 */
export function hookSettings(
  guard,
  allowed = [],
  { node = process.execPath, electron = Boolean(process.versions.electron), env = null, defaults = [], repo = null } = {},
) {
  /* The default branch the runner found, which the guard never lets a run delete (beside main and master). */
  const branches = defaults.filter((d) => typeof d === 'string' && /^[A-Za-z0-9._/-]{1,100}$/.test(d))
  /* And the run's own repository, `owner/name` — the only one a branch is deleted in through the API. */
  const own = typeof repo === 'string' && /^[A-Za-z0-9._-]{1,100}\/[A-Za-z0-9._-]{1,100}$/.test(repo) ? ` --repo=${shellQuote(repo)}` : ''
  const run = `${electron ? 'ELECTRON_RUN_AS_NODE=1 ' : ''}${shellQuote(node)} ${shellQuote(guard)} --allowed=${allowedKinds(allowed).join(',')}${branches.length ? ` --default=${shellQuote(branches.join(','))}` : ''}${own}`
  return JSON.stringify({
    disableAllHooks: false,
    hooks: { PreToolUse: [{ matcher: ['Bash', ...WRITES].join('|'), hooks: [{ type: 'command', command: run, timeout: 10 }] }] },
    ...(env && Object.keys(env).length ? { env } : {}),
  })
}

/* ------------------------------------------------------------- git's lock */

/** The transport every push is rewritten to, which does not exist: its name is the hint. */
export const LOCK_SCHEME = 'tuff-approval-needed-for-git-push'
const LOCK_KEY = `url.${LOCK_SCHEME}::.pushInsteadOf`

const lockPair = (env) => {
  const had = Number.parseInt(env.GIT_CONFIG_COUNT ?? '0', 10)
  return Number.isInteger(had) && had >= 0 && had < 1000 ? had : 0
}
const LOCK_PARAM = `'${LOCK_KEY}='`

/**
 * The variables that carry git's lock, given the environment the CLI would
 * be started with: the lock's pair after the person's own `GIT_CONFIG_*`
 * pairs (which stay where they are, in the inherited environment), the
 * count past it, and the lock again in `GIT_CONFIG_PARAMETERS` — the form
 * every git reads, a git older than 2.31 (Debian 11, Ubuntu 20.04)
 * included, which knows no `GIT_CONFIG_COUNT`; written in the older
 * `'key=value'` form, which newer gits read too, after any the person set.
 * Empty when the run may push.
 *
 * Only `git.push` lifts it: a branch deleted through git is a push, and a
 * run allowed only `branch.delete` deletes through GitHub's API.
 */
export function gitLockVars(env, allowed = []) {
  if (allowed.includes('git.push')) return {}
  const n = lockPair(env)
  const before = typeof env.GIT_CONFIG_PARAMETERS === 'string' && env.GIT_CONFIG_PARAMETERS.trim() ? `${env.GIT_CONFIG_PARAMETERS} ` : ''
  return {
    GIT_CONFIG_COUNT: String(n + 1),
    [`GIT_CONFIG_KEY_${n}`]: LOCK_KEY,
    [`GIT_CONFIG_VALUE_${n}`]: '',
    GIT_CONFIG_PARAMETERS: `${before}${LOCK_PARAM}`,
  }
}

/**
 * The same lock as it may go on a command line (Claude Code's `--settings`,
 * Codex's `-c`), which `ps` shows: the count and the lock's own pair, and
 * the parameters only when the person has none — never a value of theirs,
 * which can hold a header with a token in it. Their pairs and parameters
 * stay in the inherited environment, where the lock is too.
 */
export function lockArgVars(env, allowed = []) {
  if (allowed.includes('git.push')) return {}
  const n = lockPair(env)
  const theirs = typeof env.GIT_CONFIG_PARAMETERS === 'string' && env.GIT_CONFIG_PARAMETERS.trim()
  return {
    GIT_CONFIG_COUNT: String(n + 1),
    [`GIT_CONFIG_KEY_${n}`]: LOCK_KEY,
    [`GIT_CONFIG_VALUE_${n}`]: '',
    ...(theirs ? {} : { GIT_CONFIG_PARAMETERS: LOCK_PARAM }),
  }
}

/**
 * What in the person's own git config would beat the lock, read in the
 * run's folder before the run: a `pushInsteadOf` of theirs (any prefix
 * but the empty one is longer than the lock's, and of two of one length
 * git keeps the one it read first, which is never the lock — tried in
 * 2.50), and a remote's `pushurl`, which `pushInsteadOf` never rewrites.
 * Neither can be undone through the environment, so the run says so, or
 * does not start (`run.js`). Answers the keys found, at most ten.
 */
export function pushRewrites(dir, env = process.env, run = execFileSync) {
  const found = []
  for (const re of ['^url\\..*\\.pushinsteadof$', '^remote\\..*\\.pushurl$']) {
    let out = ''
    try {
      out = run('git', ['config', '--get-regexp', re], {
        cwd: dir,
        env,
        encoding: 'utf8',
        timeout: 5000,
        stdio: ['ignore', 'pipe', 'ignore'],
      })
    } catch {}
    for (const line of String(out).split('\n')) {
      const key = line.split(' ')[0]
      if (key && !key.toLowerCase().startsWith(`url.${LOCK_SCHEME}`)) found.push(key)
    }
  }
  return [...new Set(found)].slice(0, 10)
}

/**
 * The run's own repository on GitHub and its default branch: for a folder
 * whose `origin` is on GitHub, asked of GitHub (`gh repo view`, three
 * seconds at most) — both from its answer, or neither: `origin/HEAD` is a
 * ref the agent can move.
 * Answers `{ repo, branch }`, each null when it is not known; a branch is
 * then deleted through the API in no repository (`ghApi`).
 */
export function repoOf(dir, env = process.env, run = execFileSync) {
  let repo = null
  let branch = null
  /* Only a folder whose `origin` is on GitHub is asked about: nothing else has a repository there. */
  let url = ''
  try {
    url = String(
      run('git', ['remote', 'get-url', 'origin'], { cwd: dir, env, encoding: 'utf8', timeout: 3000, stdio: ['ignore', 'pipe', 'ignore'] }),
    ).trim()
  } catch {}
  if (/github\.com[:/]/.test(url)) {
    try {
      const out = JSON.parse(
        String(
          run('gh', ['repo', 'view', '--json', 'defaultBranchRef,nameWithOwner'], {
            cwd: dir,
            env: { ...env, GH_PROMPT_DISABLED: '1', GH_NO_UPDATE_NOTIFIER: '1' },
            encoding: 'utf8',
            timeout: 3000,
            stdio: ['ignore', 'pipe', 'ignore'],
          }),
        ),
      )
      /* Both from GitHub's own answer, or neither: `origin/HEAD` is the agent's to move. */
      if (typeof out?.nameWithOwner === 'string' && typeof out?.defaultBranchRef?.name === 'string') {
        repo = out.nameWithOwner
        branch = out.defaultBranchRef.name
      }
    } catch {}
  }
  const ok = (v, re) => (typeof v === 'string' && re.test(v) ? v : null)
  repo = ok(repo, /^[A-Za-z0-9._-]{1,100}\/[A-Za-z0-9._-]{1,100}$/)
  branch = ok(branch, /^[A-Za-z0-9._/-]{1,100}$/)
  return repo && branch ? { repo, branch } : { repo: null, branch: null }
}

/** The default branch of the run's folder's `origin`, as git knows it, or null. */
export function defaultBranch(dir, env = process.env, run = execFileSync) {
  try {
    const out = String(
      run('git', ['symbolic-ref', '--short', 'refs/remotes/origin/HEAD'], {
        cwd: dir,
        env,
        encoding: 'utf8',
        timeout: 5000,
        stdio: ['ignore', 'pipe', 'ignore'],
      }),
    ).trim()
    const b = out.replace(/^origin\//, '')
    return /^[A-Za-z0-9._/-]{1,100}$/.test(b) ? b : null
  } catch {
    return null
  }
}

/**
 * The environment to start the CLI with: the one given, with git's lock
 * (`gitLockVars`). Every push is rewritten to `LOCK_SCHEME::` and fails —
 * whatever remote, refspec, alias or script made it, and whichever CLI ran
 * it. Fetching is not touched. The one given is not changed.
 */
export function gitLock(env, allowed = []) {
  return { ...env, ...gitLockVars(env, allowed) }
}

/**
 * Codex's own overrides that keep git's lock in the commands it runs,
 * whatever the person's `shell_environment_policy` says: each variable in
 * its `set`, which Codex applies after `inherit` and `exclude`; and, where
 * the person keeps only some variables (`include_only`, applied last),
 * their list with git's added. Empty when there is no lock.
 */
export function codexLockSet(vars, policy = {}) {
  const keys = Object.keys(vars)
  if (!keys.length) return []
  const toml = (list) => `[${list.map((p) => JSON.stringify(p)).join(',')}]`
  const at = (prefix, only) => [
    ...keys.flatMap((k) => ['-c', `${prefix}.set.${k}=${JSON.stringify(vars[k])}`]),
    /* A list of what it keeps, applied last, gets git's beside it. */
    ...(Array.isArray(only) && only.length
      ? ['-c', `${prefix}.include_only=${toml([...only.filter((p) => typeof p === 'string'), 'GIT_CONFIG_*'])}`]
      : []),
  ]
  /* And a profile's own policy, which Codex may take in its place: the same, under each profile that has one. */
  const profiles = Object.entries(policy?.profiles ?? {}).filter(([name]) => /^[A-Za-z0-9_-]+$/.test(name))
  return [
    ...at('shell_environment_policy', policy?.include_only),
    ...profiles.flatMap(([name, p]) => at(`profiles.${name}.shell_environment_policy`, p?.include_only)),
  ]
}

/** The line the prompt carries about it. */
export function promptLine(allowed = []) {
  const open = allowedKinds(allowed)
  const shut = HELD.filter((k) => !open.includes(k))
  const lines = []
  if (shut.length)
    lines.push(
      `In this run ${shut.map((k) => KINDS[k]).join(', ')} ${shut.length > 1 ? 'are' : 'is'} refused unless a person approved it: ask with ask_approval (kind ${shut.join(', ')}), then end your turn; the run after the approval may do it once.`,
    )
  if (open.includes('branch.delete') && !open.includes('git.push'))
    lines.push(
      'Delete the branch through GitHub (gh api -X DELETE repos/<owner>/<repo>/git/refs/heads/<branch>): git push --delete is a push, and pushing is not approved.',
    )
  if (open.length)
    lines.push(
      `A person approved this run to do: ${open.map((k) => KINDS[k]).join(', ')}. Check it is still what was approved (its ref) before you do it.`,
    )
  return lines
}
