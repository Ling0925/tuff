/**
 * Folders held after a careful run planted something in them (the final
 * review, H-final-1). A careful run of Antigravity that changes what git,
 * an agent or a shell starts from — a server or a hook in `.agents/`, a
 * hook in `.git/` or `.claude/` — is ended at once; but ending it does not
 * undo the file, and the next run would take it as it finds it: agy would
 * start the server, Claude Code would run the hook, unattended. So what it
 * changed is kept here, with what it held before, and no run of any CLI
 * starts in a folder holding one of those paths while it still differs.
 *
 * It is let go when the file is as it was again — put back, or the planted
 * one removed — or with `tuff-runner release`. It is kept in a file
 * (`~/.config/tuff/held.json`, mode 600), so a restart does not let it go
 * quietly: a restart is the first thing somebody tries.
 *
 * "As it was" is the content, not the time it was written: a file put back
 * byte for byte matches. A folder is its sorted names; a link, where it
 * points; Claude Code's settings without `permissions`, which Claude Code
 * itself rewrites when somebody allows a tool, so allowing one in the same
 * folder is not taken for a planted hook.
 */
import { createHash } from 'node:crypto'
import { lstatSync, mkdirSync, readdirSync, readFileSync, readlinkSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'

/** Where it is kept: beside the settings file every runner of this user reads. */
export const heldFile = (home) => join(home, '.config', 'tuff', 'held.json')

const sha = (b) => createHash('sha256').update(b).digest('hex')
/* Claude Code's settings, as compared: everything but what it rewrites itself. */
const claudeSettings = (p) => basename(dirname(p)).toLowerCase() === '.claude' && /^settings(\.local)?\.json$/i.test(basename(p))

/** What a path holds, as compared: `-` when it is not there. Read up to 4 MB; past that, its size and the first 4 MB. */
export function contentKey(p) {
  let st
  try {
    st = lstatSync(p)
  } catch {
    return '-'
  }
  try {
    if (st.isSymbolicLink()) return `l:${readlinkSync(p)}`
    if (st.isDirectory()) return `d:${sha(readdirSync(p).sort().join('\0'))}`
    const b = readFileSync(p)
    if (claudeSettings(p)) {
      try {
        const { permissions, ...rest } = JSON.parse(b.toString('utf8'))
        return `c:${sha(JSON.stringify(rest))}`
      } catch {}
    }
    return `f:${st.size}:${sha(b.subarray(0, 4 << 20))}`
  } catch {
    return `?:${st.mode}:${st.size}`
  }
}

/** What is held, as it was written; nothing when there is no file or it cannot be read. */
export function readHeld(home) {
  try {
    const v = JSON.parse(readFileSync(heldFile(home), 'utf8'))
    return Array.isArray(v?.held) ? v.held.filter((h) => typeof h?.path === 'string' && typeof h?.before === 'string') : []
  } catch {
    return []
  }
}

function writeHeld(home, held) {
  const file = heldFile(home)
  if (!held.length) {
    rmSync(file, { force: true })
    return
  }
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 })
  const tmp = `${file}.${process.pid}.tmp`
  writeFileSync(tmp, `${JSON.stringify({ held }, null, 2)}\n`, { mode: 0o600 })
  renameSync(tmp, file)
}

/** Hold `entries` (`{ path, before }`, `before` its `contentKey` before the run), with why. The first `before` of a path is kept. */
export function hold(home, entries, why) {
  const held = readHeld(home)
  const at = new Date().toISOString()
  for (const e of entries) if (!held.some((h) => h.path === e.path)) held.push({ path: e.path, before: e.before, why, at })
  writeHeld(home, held)
  return held
}

/**
 * What still holds a run out of `folders` (each as given and its real
 * path): the held paths inside one of them that still differ from what
 * they held before. Those that match again are let go, from the file too.
 */
export function stillHeld(home, folders) {
  const held = readHeld(home)
  if (!held.length) return []
  const keep = held.filter((h) => contentKey(h.path) !== h.before)
  if (keep.length !== held.length) {
    try {
      writeHeld(home, keep)
    } catch {}
  }
  return keep.filter((h) => folders.some((f) => h.path === f || h.path.startsWith(`${f}/`)))
}

/** `tuff-runner release`: let go of everything held, answering what it was. */
export function release(home) {
  const held = readHeld(home)
  rmSync(heldFile(home), { force: true })
  return held
}
