import {
  attachmentsOf,
  commentsOf,
  fromStore,
  numberOf,
  peopleOf,
  scan,
  statusesOf,
  tasksOf,
  type Attachment,
  type Comment,
  type Got,
  type Person,
  type Status,
  type Task,
} from './clickup.js'
import { Refused } from './importing.js'
import { cut, fileOf, kitOf, talk, turn, wentThrough, writePage, type Claimed, type Kit, type Progress } from './importKit.js'

/**
 * A ClickUp list's turn of an import.
 * The writing, the waits and the endings are every import's
 * (`importKit.ts`); this is how ClickUp is read.
 *
 * A list is read twice over: its top tasks first, then its sub-tasks,
 * each under the top of its chain — ClickUp lists them in one order by
 * date, and a part is written only under a task already here. A page is a
 * hundred tasks, and each asks ClickUp for its comments and, with *Bring
 * attachments* on, the task itself for its files: at a hundred requests a
 * minute a page is minutes, so a turn is two of them.
 */
const PAGES = 2
/* Read before a list's project is made, to see how its tasks are numbered: thirty thousand tasks. */
const SCAN_PAGES = 300
/* A list of a hundred thousand tasks is one ClickUp does not end. */
const MAX_PAGES = 1000

/* ClickUp's status types, as the import door's kinds (`linearImport.ts`). */
function kindOf(s: Status): string {
  if (s.type === 'done' || s.type === 'closed') return 'completed'
  if (s.type === 'open') return /^backlog$/i.test(s.name) ? 'backlog' : 'unstarted'
  return 'started'
}
/* ClickUp sends its statuses in lower case and draws them in capitals; a list here is named as a sentence. */
const named = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/**
 * What a run has read once and keeps for its next turns, in this worker's
 * memory: the people, each list's statuses, the last page read of each
 * list (so one given back again stops the import rather than looping), and
 * the files already put for the task being read, so a wait part-way
 * through it does not upload them twice. Read again only after a restart.
 * Kept for a few runs, a day at most.
 */
type Run = {
  at: number
  people?: Map<string, Person>
  statuses: Map<string, Status[]>
  previous: Map<string, string>
  put: Map<string, string>
}
const RUNS = new Map<string, Run>()
const DAY = 24 * 3600_000

function runOf(id: string): Run {
  const now = Date.now()
  for (const [k, r] of RUNS) if (now - r.at > DAY) RUNS.delete(k)
  let run = RUNS.get(id)
  if (!run) {
    if (RUNS.size >= 8) RUNS.delete(RUNS.keys().next().value!)
    run = { at: now, statuses: new Map(), previous: new Map(), put: new Map() }
    RUNS.set(id, run)
  }
  return run
}

/* One task's comments or files that ClickUp no longer gives — the task
   deleted or moved out of the token's sight since the list was read — are
   nothing for that task, counted; never the end of the import. */
async function orNothing<T>(ask: () => Promise<T[]>, gone: { partial: boolean }): Promise<T[]> {
  try {
    return await ask()
  } catch (e) {
    if (e instanceof Refused && (e.status === 404 || e.status === 403)) {
      gone.partial = true
      return []
    }
    throw e
  }
}

/* Where a list's reading is: its top tasks or its parts, and the page. */
type Where = { phase: 'top' | 'parts'; page: number }
function whereOf(cursor: string | null | undefined): Where {
  const m = /^(top|parts):([0-9]{1,6})$/.exec(cursor ?? '')
  return m ? { phase: m[1] as Where['phase'], page: Number(m[2]) } : { phase: 'top', page: 0 }
}
type Kept = Progress & { prefix?: string | null }

export function clickupTurn(job: Claimed, token: string): Promise<number> {
  const kit = kitOf(job)
  const { ours, save } = kit
  const run = runOf(job.id)
  return turn(job, async (pages) => {
    /* Who ClickUp's ids are, for a task that names its people by id only. */
    run.people ??= await peopleOf(token)
    const people = run.people
    const said = (who: Person | string | null) => {
      if (!who) return null
      const p = typeof who === 'string' ? people.get(who) : who
      return p ? { email: p.email, name: p.name, key: p.id } : { email: null, name: null, key: who as string }
    }
    for (const team of job.teams) {
      const p = (job.progress[team.id] ??= {}) as Kept
      if (p.done) continue
      let statuses = run.statuses.get(team.id)
      if (!statuses) {
        statuses = await statusesOf(token, team.id)
        run.statuses.set(team.id, statuses)
      }
      const states: { id: string; name: string; type: string; position: number }[] = []
      for (const [at, s] of statuses.entries()) {
        if (states.some((x) => x.name.toLowerCase() === s.name.toLowerCase())) continue
        states.push({ id: s.name, name: named(s.name), type: kindOf(s), position: Number.isFinite(s.order) ? s.order : at })
      }
      if (!states.length) states.push({ id: 'to do', name: 'To do', type: 'unstarted', position: 0 })
      if (!p.project_id) {
        /* Before the project is made: whether any task had several people
           (`one-assignee.md`), and whether every task keeps a custom id of
           one prefix, so `DEV-42` is 42 here — and a checklist's item, made
           a part and numbered here, comes after the highest. */
        const seen = await scan(token, team.id, SCAN_PAGES)
        const made = await ours<{ project_id: string }>('/import/linear/project', {
          team: { id: team.id, key: (seen.prefix ?? '').slice(0, 10), name: team.name },
          states,
          cycles: [],
          several: seen.several,
          ...(seen.top ? { reserve: seen.top } : {}),
        })
        p.project_id = made.project_id
        p.issues = 0
        p.prefix = seen.prefix
        p.cursor = 'top:0'
        await save()
      }
      const stateOf = new Map(states.map((s) => [s.id.toLowerCase(), s.name]))
      const kindIn = new Map(statuses.map((s) => [s.name.toLowerCase(), s.type]))
      for (;;) {
        if (pages.n >= PAGES) {
          await save(true)
          return 'later'
        }
        const at = whereOf(p.cursor)
        if (at.page >= MAX_PAGES) throw new Refused(502, 'ClickUp’s list did not end.')
        const read = await tasksOf(token, team.id, at.page, { markdown: true })
        /* A page given back again — ClickUp not reading `page` — stops the
           import rather than reading the same hundred for ever. */
        const ids = read.tasks.map((t) => t.id).join(',')
        const was = run.previous.get(team.id)
        if (ids && was === `${at.phase}:${ids}`) throw new Refused(502, 'ClickUp gave the same page again.')
        run.previous.set(team.id, `${at.phase}:${ids}`)
        /* Archived tasks are not brought, and a task added to this list
           from another comes once, from its home list. */
        const mine = read.tasks.filter(
          (t) => !t.archived && (!t.list || t.list === team.id) && (at.phase === 'top' ? !t.parent : Boolean(t.parent)),
        )
        /* What came already is known by ClickUp's own id, never by its number. */
        const { origins } = mine.length
          ? await ours<{ origins: string[] }>('/import/linear/have', {
              project_id: p.project_id,
              numbers: [],
              origins: mine.map((t) => t.id),
            })
          : { origins: [] as string[] }
        const fresh = mine.filter((t) => !origins.includes(t.id))
        for (const [n, t] of fresh.entries()) {
          p.reading = n
          if (n % 5 === 0) await save()
          const gone = { partial: false }
          const talked = talk(
            (await orNothing<Comment>(() => commentsOf(token, t.id), gone)).map((c) => ({
              body: c.text,
              createdAt: c.date,
              user: said(c.user),
            })),
            'clickup',
          )
          /* The list leaves files out: they are asked of the task itself, only when they are wanted. */
          const attached = kit.files ? await orNothing<Attachment>(() => attachmentsOf(token, t.id), gone) : []
          if (gone.partial) kit.left('items_partial')
          const number = numberOf(t, p.prefix ?? null)
          const type = t.statusType ?? (t.status ? kindIn.get(t.status.toLowerCase()) : undefined) ?? null
          const finished = type === 'done' || type === 'closed'
          const issue = {
            number,
            origin: t.id,
            parentOrigin: at.phase === 'parts' ? t.parent : null,
            title: (t.name || 'Untitled task').slice(0, 1000),
            body: cut(
              [await bodyOf(kit, run, p.project_id!, t, attached, number === undefined, at.phase === 'parts'), talked.note]
                .filter(Boolean)
                .join('\n\n'),
              200_000,
              'clickup',
            ),
            priority: t.priority,
            dueDate: t.due,
            startDate: t.start,
            createdAt: t.created ?? new Date().toISOString(),
            completedAt: finished ? (t.done ?? t.created) : null,
            state: t.status ? (stateOf.get(t.status.toLowerCase()) ?? null) : null,
            assignee: said(t.assignees[0] ?? null),
            assignees: t.assignees.map(said),
            creator: said(t.creator),
            labels: [...new Set(t.tags)].slice(0, 60),
            cycle: null,
            parent: null,
            comments: talked.kept.map((c) => ({ ...c, body: cut(c.body, 100_000, 'clickup') })),
          }
          /* A checklist on a top task is its parts, ticked as they were;
             on a part, it stays in the part's words (`bodyOf`). */
          const checks =
            at.phase === 'top'
              ? t.checks.map((c) => ({
                  origin: `check:${c.id}`.slice(0, 100),
                  parentOrigin: t.id,
                  title: c.name.slice(0, 1000),
                  body: '',
                  priority: 0,
                  dueDate: null,
                  startDate: null,
                  createdAt: t.created ?? new Date().toISOString(),
                  completedAt: c.done ? (t.done ?? t.created ?? new Date().toISOString()) : null,
                  state: null,
                  assignee: null,
                  assignees: [],
                  creator: null,
                  labels: [],
                  cycle: null,
                  parent: null,
                  comments: [],
                }))
              : []
          await writePage(job, kit, p, [issue, ...checks])
          /* Written: what was put for it is the task's now. */
          run.put.clear()
        }
        p.reading = 0
        pages.n += 1
        wentThrough(job)
        if (read.last && at.phase === 'top') {
          p.cursor = 'parts:0'
          run.previous.delete(team.id)
          await save()
          continue
        }
        if (read.last) {
          p.done = true
          await save()
          break
        }
        p.cursor = `${at.phase}:${at.page + 1}`
        await save()
      }
    }
    RUNS.delete(job.id)
    return 'done'
  })
}

/** A time estimate in ClickUp's milliseconds, as a person says it: `2h`, `1h 30m`, `45m`. */
export function estimateOf(ms: number): string {
  const minutes = Math.round(ms / 60_000)
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return [h ? `${h}h` : null, m || !h ? `${m}m` : null].filter(Boolean).join(' ')
}

/**
 * What the task said, with what has no field here said first, its
 * pictures and attachments brought as files of the project — or, with a
 * file ClickUp would not give, named.
 */
async function bodyOf(
  kit: Kit,
  run: Run,
  projectId: string,
  t: Task,
  attached: Attachment[],
  numberedHere: boolean,
  isPart: boolean,
): Promise<string> {
  const facts = [
    numberedHere ? `Imported from ClickUp: https://app.clickup.com/t/${t.id}` : null,
    t.estimate ? `Estimate: ${estimateOf(t.estimate)}` : null,
  ]
    .filter(Boolean)
    .join(' · ')
  const words = await pictures(kit, run, projectId, t, t.markdown)
  const list = isPart && t.checks.length ? t.checks.map((c) => `- ${c.done ? '✓ ' : ''}${c.name}`).join('\n') : ''
  const files: string[] = []
  const named: string[] = []
  for (const a of attached) {
    const id = await once(run, a.url, async () => keep(kit, projectId, await fromStore(a.url, t.workspace, a.size), a.name))
    if (id) files.push(`![${a.name}](file:${id})`)
    else named.push(a.name)
    await kit.save()
  }
  if (named.length) files.push(`Attached in ClickUp: ${named.join(', ')}.`)
  return [facts, words, list, ...files].filter(Boolean).join('\n\n')
}

/* A picture or file of ClickUp's in the words, by its link to the store.
   Bounded: this is somebody else's text. */
const LINKED = /!?\[([^\]\n]{0,200})\]\((https:\/\/t[0-9]{1,24}\.p\.clickup-attachments\.com\/[^\s)]{1,2000})\)/g

/**
 * ClickUp's pictures in some words, each a file of the project. One that
 * will not come, or with *Bring attachments* off, stays its link: the
 * address is ClickUp's, and opens there for whoever may see it.
 */
async function pictures(kit: Kit, run: Run, projectId: string, t: Task, text: string): Promise<string> {
  if (!text.includes('clickup-attachments.com')) return text
  const found = [...text.matchAll(LINKED)].slice(0, 20)
  if (!kit.files) {
    kit.left('files_named', found.length)
    return text
  }
  let out = text
  for (const m of found) {
    const label = m[1]!.replace(/[[\]()]/g, '') || 'Picture'
    const id = await once(run, m[2]!, async () => keep(kit, projectId, await fromStore(m[2], t.workspace), label))
    if (id) out = out.replace(m[0], () => `\n\n![${label}](file:${id})\n\n`)
  }
  return out
}

/* A file put once for the task being read: asked again after a wait, the
   one already uploaded is the one used — the same picture in the words and
   among the attachments included. */
async function once(run: Run, key: string, put: () => Promise<string | null>): Promise<string | null> {
  const had = run.put.get(key)
  if (had) return had
  const id = await put()
  if (id) run.put.set(key, id)
  return id
}

/** A file fetched, kept through the upload door; or why not, for the report. */
async function keep(kit: Kit, projectId: string, got: Got, name: string): Promise<string | null> {
  if (got === 'big') {
    kit.left('files_big')
    return null
  }
  if (got === 'withheld') {
    kit.left('files_withheld')
    return null
  }
  return kit.put(projectId, fileOf(got.bytes, got.type, name))
}
