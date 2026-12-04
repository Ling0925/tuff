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
}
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
const NAMES_THE_LOCK = /GIT_CONFIG_(COUNT|KEY_|VALUE_|PARAMETERS|NOSYSTEM|GLOBAL|SYSTEM)/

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

function gitKinds(words, found) {
  let i = 1
  while (i < words.length) {
    const w = words[i]
    if (w === '-c' || w === '--config-env') {
      if (unpicksLock(words[i + 1] ?? '')) found.add('git.push')
      i += 2
      continue
    }
    if (w.startsWith('-c') && w.length > 2) {
      if (unpicksLock(w)) found.add('git.push')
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
  const rest = words.slice(i + 1).filter((w) => !redirection(w))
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
    if (pushes) found.add('git.push')
    if (deletes) found.add('branch.delete')
    return
  }
  /* Taking the lock off is a push by other means. */
  if ((sub === 'config' || sub === 'remote') && rest.some((w) => unpicksLock(w) || w === '--push')) found.add('git.push')
}

const GH_TAKES = new Set([
  '-X',
  '--method',
  '-H',
  '--header',
  '-f',
  '--raw-field',
  '-F',
  '--field',
  '--input',
  '-q',
  '--jq',
  '-t',
  '--template',
  '--hostname',
  '--cache',
  '-p',
  '--preview',
  '-R',
  '--repo',
])

function ghKinds(words, found) {
  const args = words.slice(1).filter((w) => !redirection(w))
  /* `gh -R x pr merge`: the repository before the command. */
  let i = 0
  while (i < args.length && args[i].startsWith('-')) i += args[i] === '-R' || args[i] === '--repo' ? 2 : 1
  const [group, verb] = [args[i], args[i + 1]]
  if (group === 'pr' && verb === 'merge') {
    found.add('github.merge')
    if (args.some((w) => w === '-d' || w === '--delete-branch' || /^-[a-zA-Z]*d[a-zA-Z]*$/.test(w))) found.add('branch.delete')
    return
  }
  if (group !== 'api') return
  let method = null
  let fields = false
  let endpoint = null
  const rest = args.slice(i + 1)
  for (let j = 0; j < rest.length; j++) {
    const w = rest[j]
    if (w === '-X' || w === '--method') method = rest[++j] ?? ''
    else if (w.startsWith('-X') && w.length > 2) method = w.slice(2)
    else if (w.startsWith('--method=')) method = w.slice(9)
    else if (/^(-f|-F|--field|--raw-field|--input)$/.test(w)) {
      fields = true
      j++
    } else if (/^(--field|--raw-field|--input)=/.test(w)) fields = true
    else if (GH_TAKES.has(w)) j++
    else if (!w.startsWith('-') && endpoint === null) endpoint = w
  }
  const verbOf = (method ?? (fields ? 'POST' : 'GET')).toUpperCase()
  const where = endpoint ?? ''
  if (verbOf !== 'GET' && /\/pulls\/[^/\s]+\/merge\b/.test(where)) found.add('github.merge')
  if (verbOf === 'DELETE' && /\/git\/refs\//.test(where)) found.add('branch.delete')
  if (/^graphql$/i.test(where) || /\/graphql\b/.test(where)) {
    const all = rest.join(' ')
    if (/mergePullRequest|enablePullRequestAutoMerge/.test(all)) found.add('github.merge')
    if (/deleteRef\b/.test(all)) found.add('branch.delete')
  }
}

/* One simple command, its wrappers taken off. */
function simple(words, found, depth) {
  let w = [...words]
  for (let guard = 0; guard < 64 && w.length; guard++) {
    if (w.some((x) => NAMES_THE_LOCK.test(x))) found.add('git.push')
    while (w.length && (assignment(w[0]) || KEYWORDS.has(w[0]) || redirection(w[0])))
      w = w.slice(redirection(w[0]) && /^(\d*|&)[<>]+[|&]?$/.test(w[0]) ? 2 : 1)
    if (!w.length) return
    const name = base(w[0])
    if (name === 'env') {
      let j = 1
      while (j < w.length) {
        const x = w[j]
        if (x === '-i' || x === '--ignore-environment' || x === '-') {
          /* An emptied environment is git's lock taken off. */
          found.add('git.push')
          j++
        } else if (x === '-u' || x === '--unset' || x === '-C' || x === '--chdir') j += 2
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
    if (name === 'git-push') return gitKinds(['git', 'push', ...w.slice(1)], found)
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

/** The kinds a shell command line would do, as a set. */
export function kindsOf(command) {
  const found = new Set()
  const got = commands(command)
  if (!got) fallback(String(command ?? ''), found)
  else for (const words of got) simple(words, found, 0)
  return found
}

/**
 * What of a command this run may not do — the kinds, in the list's order,
 * that the command would do and the run was not allowed. Empty when it may.
 */
export function refused(command, allowed = []) {
  const kinds = kindsOf(command)
  return HELD.filter((k) => kinds.has(k) && !allowed.includes(k))
}

/** What the agent is told when it is refused: what, and how to ask. */
export function refusal(kinds) {
  const k = kinds[0]
  return `Refused by the Tuff runner: ${kinds.map((x) => KINDS[x]).join(' and ')} needs a person's approval. Ask with the tuff_agent tool ask_approval (kind ${k}), then end your turn; the run after it is approved may do it once.`
}

/* ------------------------------------------------------- Claude Code's own */

/** Claude Code's deny rules for the plain spellings, beside the hook. */
export function claudeRules(allowed = []) {
  return [
    ...(allowed.includes('git.push') ? [] : ['Bash(git push:*)']),
    ...(allowed.includes('github.merge') ? [] : ['Bash(gh pr merge:*)']),
  ]
}

const shellQuote = (s) => `'${String(s).replaceAll("'", `'\\''`)}'`

/**
 * The settings Claude Code is started with (`--settings`, as a JSON string,
 * so nothing on disk can be edited to take it off): a `PreToolUse` hook on
 * `Bash` that hands every command to the guard with the run's kinds. In the
 * Mac app the runner runs inside Electron, which runs a script as Node with
 * `ELECTRON_RUN_AS_NODE`.
 */
export function hookSettings(guard, allowed = [], { node = process.execPath, electron = Boolean(process.versions.electron) } = {}) {
  const run = `${electron ? 'ELECTRON_RUN_AS_NODE=1 ' : ''}${shellQuote(node)} ${shellQuote(guard)} --allowed=${allowedKinds(allowed).join(',')}`
  return JSON.stringify({ hooks: { PreToolUse: [{ matcher: 'Bash', hooks: [{ type: 'command', command: run, timeout: 10 }] }] } })
}

/* ------------------------------------------------------------- git's lock */

/** The transport every push is rewritten to, which does not exist: its name is the hint. */
export const LOCK_SCHEME = 'tuff-approval-needed-for-git-push'

/**
 * Git's own config, through the environment, after any the person set:
 * every URL a push goes to is rewritten to `LOCK_SCHEME::`, and the push
 * fails — whatever remote, refspec, alias or script made it, and whichever
 * CLI ran it. Fetching is not touched. Off when the run may push or delete
 * a branch, both being pushes. Answers the environment to start the CLI
 * with; the one given is not changed.
 */
export function gitLock(env, allowed = []) {
  if (allowed.includes('git.push') || allowed.includes('branch.delete')) return env
  const had = Number.parseInt(env.GIT_CONFIG_COUNT ?? '0', 10)
  const n = Number.isInteger(had) && had >= 0 && had < 1000 ? had : 0
  return {
    ...env,
    GIT_CONFIG_COUNT: String(n + 1),
    [`GIT_CONFIG_KEY_${n}`]: `url.${LOCK_SCHEME}::.pushInsteadOf`,
    [`GIT_CONFIG_VALUE_${n}`]: '',
  }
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
  if (open.length)
    lines.push(
      `A person approved this run to do: ${open.map((k) => KINDS[k]).join(', ')}. Check it is still what was approved (its ref) before you do it.`,
    )
  return lines
}
