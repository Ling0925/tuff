import { useEffect, useRef, useState } from 'react'
import { RUNS as R } from '../../words/runs.js'
import { LOCALE } from '../../data/words.js'
import { api } from '../../data/api.js'
import { recall, remember } from '../../data/memory.js'
import { asDollars, asTokens } from '../../data/spend.js'
import { type Run, type Step, asLine, cursorOf, isLive, onRunHeard, readRun, readRuns } from '../../data/runs.js'
import { Avatar, Button, Hairline, Panel } from '../kit.jsx'
import { Icon } from '../glyphs.jsx'
import { cliName } from '../../data/clis.js'

/**
 * An agent's runs on a task.
 *
 * Under the description: the run block — the agent, what it is doing and
 * for how long, the step it is on, its steps each opening to its detail,
 * and Stop while it runs — and below it the task's runs, each pressed to
 * put it in the block. Drawn from the task's own read, so it opens whole
 * with the task; read again when the project's socket says `agent.run`
 * about this task, and the steps open only on a press.
 */

/** How long, as a person says it: seconds, minutes, hours and minutes. */
export function took(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000))
  if (s < 60) return R.seconds(s)
  const m = Math.floor(s / 60)
  return m < 60 ? R.minutes(m) : R.hours(Math.floor(m / 60), m % 60)
}

/** When, as the people list says it: a minute ago, three hours ago. */
export function ago(at: string, now = Date.now()): string {
  const s = (now - Date.parse(at)) / 1000
  const rtf = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' })
  if (s < 60) return rtf.format(0, 'minute')
  if (s < 3600) return rtf.format(-Math.round(s / 60), 'minute')
  if (s < 86_400) return rtf.format(-Math.round(s / 3600), 'hour')
  return rtf.format(-Math.round(s / 86_400), 'day')
}

/** Why it failed, in words, where Tuff knows; the runner's own code otherwise. */
export function failedSaid(r: Run): string | null {
  const code = r.error_code
  if (!code) return null
  if (code === 'runner_lost') return R.runnerLost
  if (code === 'reach_changed') return R.reachChanged
  if (code === 'disconnected') return R.disconnected
  if (code === 'cli_missing') return R.cliMissing(cliName(r.cli ?? 'claude'), r.machine ?? null)
  if (code === 'claude_code_version_too_old' || code === 'cli_too_old') return R.tooOld
  if (code === 'acp_tuff_server' || code === 'agy_tuff_server') return R.yourTuffServer
  if (code === 'acp_unasked_mcp' || code === 'acp_unasked') return R.unaskedTool
  if (code === 'acp_other_mcp') return R.otherMcp
  if (code === 'acp_needs_trusted') return R.needsTrusted
  if (code === 'acp_auto_allowed') return R.autoAllowed
  if (code === 'acp_escape') return R.escapedRun
  if (code === 'cli_not_signed_in') return R.notSignedIn
  return code
}

/** What the run is doing, or how it ended — the line under the agent's name. */
export function stateSaid(r: Run, now: number): string {
  switch (r.state) {
    case 'queued':
      return R.queued
    case 'running':
      return r.stop_asked ? R.stopping : R.running(took(now - Date.parse(r.started_at ?? r.queued_at)))
    case 'done':
      return R.done(took(Date.parse(r.finished_at ?? r.queued_at) - Date.parse(r.started_at ?? r.queued_at)))
    case 'failed':
      return [R.failed, failedSaid(r)].filter(Boolean).join(' · ')
    default:
      return r.stopped_by_name ? R.stoppedBy(r.stopped_by_name) : R.stopped
  }
}

const OUTCOME = {
  queued: () => R.outcomeQueued,
  running: () => R.outcomeRunning,
  done: () => R.outcomeDone,
  failed: () => R.outcomeFailed,
  stopped: () => R.outcomeStopped,
} as const

/** The outcome and what it cost, on one line: Done · 6 min · 1.2K tokens · $0.12. */
export function outcomeSaid(r: Run, now: number): string {
  const end = r.finished_at ? Date.parse(r.finished_at) : now
  const parts = [OUTCOME[r.state]()]
  if (r.started_at) parts.push(took(end - Date.parse(r.started_at)))
  const t = r.tokens ? r.tokens.input + r.tokens.output + (r.tokens.cache_read ?? 0) + (r.tokens.cache_write ?? 0) : 0
  if (t > 0) parts.push(R.tokens(asTokens(t)))
  if (r.cost_usd != null && r.cost_usd > 0) parts.push(asDollars(r.cost_usd))
  return parts.join(' · ')
}

/** Who woke it and why. */
export function reasonSaid(r: Run): string {
  const by = r.by_name ?? '—'
  return r.reason === 'assigned' ? R.assigned(by) : r.reason === 'answered' ? R.answered(by) : R.mentioned(by)
}

/** A step's glyph: a thought, a tool, words, an error. */
const GLYPH = { thought: 'spark', tool: 'prompt', text: 'bubble', error: 'flag' } as const

/** A clock that moves while something is going, and stands still otherwise. */
export function useNow(going: boolean): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!going) return
    setNow(Date.now())
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [going])
  return now
}

export function RunBlock({ taskId, runs, onRuns }: { taskId: string; runs: Run[]; onRuns: (next: Run[]) => void }) {
  const [chosen, setChosen] = useState<string | null>(null)
  const run = runs.find((r) => r.id === chosen) ?? runs[0] ?? null
  const [open, setOpen] = useState(false)
  const [steps, setSteps] = useState<Step[] | null>(null)
  const [said, setSaid] = useState<string | null>(null)
  /* Whether there are older runs than the ones here: unknown until a page
     says, and a full first page says there may be. */
  const [more, setMore] = useState<boolean | null>(null)
  const older = more ?? runs.length >= 5
  const now = useNow(Boolean(run && run.state === 'running'))
  const runsRef = useRef(runs)
  runsRef.current = runs
  const openRef = useRef({ open, run: run?.id ?? null, last: -1 })
  openRef.current = { open, run: run?.id ?? null, last: steps?.length ? steps[steps.length - 1]!.seq : -1 }

  /* Another task, another block: nothing chosen, nothing open. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: a different task starts the block again
  useEffect(() => {
    setChosen(null)
    setOpen(false)
    setSteps(null)
    setSaid(null)
    setMore(null)
  }, [taskId])

  /* The steps of the run in the block, read when they are opened — or, read
     ahead on the pointer, already there. */
  const readSteps = async (id: string, after?: number) => {
    const key = `run-steps:${id}`
    const r = await readRun(id, after)
    const had = after !== undefined ? (recall<Step[]>(key) ?? []) : []
    const all = [...had.filter((s) => !r.steps.some((n) => n.seq === s.seq)), ...r.steps].sort((a, b) => a.seq - b.seq)
    remember(key, all)
    if (openRef.current.run === id) setSteps(all)
    return r.run
  }

  /* What the project's socket says about this task's runs: the first page
     read again, the older ones kept; the open steps read from where they
     were. A clock reads again too while a run is going and nothing is
     heard — a task opened where no project's socket listens. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: readSteps closes over refs, read when heard
  useEffect(() => {
    let alive = true
    const again = async (runId?: string) => {
      const page = await readRuns(taskId).catch(() => null)
      if (!alive || !page) return
      const fresh = new Set(page.runs.map((r) => r.id))
      const last = page.runs[page.runs.length - 1]
      const older = runsRef.current.filter((r) => !fresh.has(r.id) && (!last || r.queued_at < last.queued_at))
      onRuns([...page.runs, ...older])
      const o = openRef.current
      if (o.open && o.run && (!runId || runId === o.run)) await readSteps(o.run, o.last).catch(() => {})
    }
    const off = onRunHeard((t, runId) => {
      if (t === taskId) void again(runId)
    })
    const tick = setInterval(() => {
      if (runsRef.current.some(isLive)) void again()
    }, 15_000)
    return () => {
      alive = false
      off()
      clearInterval(tick)
    }
  }, [taskId])

  if (!run) return null

  async function stop(r: Run) {
    setSaid(null)
    const was = runsRef.current
    /* At once: a queued run ends here, a running one says it is stopping. */
    onRuns(
      was.map((x) =>
        x.id === r.id ? { ...x, can_stop: false, ...(x.state === 'queued' ? { state: 'stopped' as const } : { stop_asked: true }) } : x,
      ),
    )
    try {
      await api(`/runs/${r.id}/stop`, { method: 'POST' })
    } catch {
      onRuns(was)
      setSaid(R.couldntStop)
    }
  }

  const toggle = () => {
    const next = !open
    setOpen(next)
    if (next) {
      setSteps(recall<Step[]>(`run-steps:${run.id}`) ?? null)
      void readSteps(run.id).catch(() => {})
    }
  }

  const count = Number(run.steps_count ?? 0)
  return (
    <section data-task-runs className="flex shrink-0 flex-col gap-2">
      <Panel>
        <div data-run-block={run.id} data-run-state={run.state} className="flex items-center gap-3 px-4 py-3">
          <Avatar id={run.agent_id} name={run.agent_name} url={run.agent_avatar_url} size={24} on="var(--panel)" />
          <div className="flex min-w-px flex-1 flex-col">
            <span className="truncate text-base font-medium text-ink">{run.agent_name}</span>
            <span data-run-said className="truncate text-sm text-ink-3 tabular-nums" title={reasonSaid(run)}>
              {stateSaid(run, now)}
            </span>
          </div>
          {run.can_stop && (
            <Button data-testid="run-stop" aria-label={R.stopOf(run.agent_name)} onClick={() => void stop(run)}>
              {R.stop}
            </Button>
          )}
        </div>
        {run.step && (
          <>
            <Hairline inset={16} />
            <div className="flex items-center gap-3 px-4 py-3" title={asLine(run.step.title)}>
              <span className="flex size-5 shrink-0 items-center justify-center text-ink-3" aria-hidden>
                <Icon name={GLYPH[run.step.kind]} size={14} />
              </span>
              <span data-run-step className="min-w-px flex-1 truncate text-base text-ink-2">
                {asLine(run.step.title)}
              </span>
            </div>
          </>
        )}
        <Hairline inset={16} />
        <button
          type="button"
          data-row
          data-testid="run-steps-toggle"
          aria-expanded={open}
          onPointerEnter={() => {
            if (!open && recall(`run-steps:${run.id}`) === null) void readSteps(run.id).catch(() => {})
          }}
          onClick={toggle}
          className="flex h-10 shrink-0 items-center justify-between gap-3 px-4 text-left text-sm text-ink-2"
        >
          <span className="flex items-center gap-2">
            <span
              className="transition-transform duration-150 ease-[var(--ease-out)]"
              style={{ transform: open ? 'rotate(90deg)' : 'none' }}
            >
              <Icon name="chevR" size={12} />
            </span>
            {open ? R.hideSteps : R.showSteps}
          </span>
          <span className="tabular-nums text-ink-3">{R.steps(count)}</span>
        </button>
        {open && <StepList key={run.id} steps={steps} />}
      </Panel>
      {said && (
        <p role="alert" className="px-1 text-sm text-danger">
          {said}
        </p>
      )}
      {runs.length > 1 && (
        <Panel>
          {runs.map((r, i) => (
            <div key={r.id} className="contents">
              {i > 0 && <Hairline inset={16} />}
              <RunLine run={r} now={now} on={r.id === run.id} onPress={() => setChosen(r.id)} />
            </div>
          ))}
          {older && (
            <>
              <Hairline inset={16} />
              <button
                type="button"
                data-row
                data-testid="runs-more"
                onClick={async () => {
                  const last = runs[runs.length - 1]
                  if (!last) return
                  const page = await readRuns(taskId, cursorOf(last)).catch(() => null)
                  if (!page) return
                  onRuns([...runs, ...page.runs.filter((x) => !runs.some((y) => y.id === x.id))])
                  setMore(Boolean(page.next_cursor))
                }}
                className="flex h-10 items-center px-4 text-left text-sm text-accent"
              >
                {R.showMore}
              </button>
            </>
          )}
        </Panel>
      )}
    </section>
  )
}

/**
 * A run's steps in order, each opening to its detail — the task's run
 * block draws them under its toggle, and a room's run line in its popover
 * (`ui/chat/roomRuns.tsx`). `null` while they are being read: nothing,
 * rather than a frame that fills.
 */
export function StepList({ steps }: { steps: Step[] | null }) {
  const [detail, setDetail] = useState<Set<number>>(() => new Set())
  return (
    <div data-run-steps className="flex flex-col pb-2">
      {steps === null ? null : steps.length === 0 ? (
        <p className="px-4 py-2 text-sm text-ink-3">{R.noSteps}</p>
      ) : (
        steps.map((s) => {
          const shown = detail.has(s.seq)
          return (
            <div key={s.seq} className="flex flex-col">
              <button
                type="button"
                data-row
                data-run-step-row={s.seq}
                aria-expanded={s.detail ? shown : undefined}
                disabled={!s.detail}
                onClick={() =>
                  setDetail((had) => {
                    const next = new Set(had)
                    if (next.has(s.seq)) next.delete(s.seq)
                    else next.add(s.seq)
                    return next
                  })
                }
                className="flex min-h-8 items-center gap-3 px-4 py-1 text-left text-sm"
                style={{ color: s.kind === 'error' ? 'var(--danger)' : 'var(--ink-2)' }}
              >
                <span className="flex size-5 shrink-0 items-center justify-center text-ink-3" aria-hidden>
                  <Icon name={GLYPH[s.kind]} size={12} />
                </span>
                <span className="min-w-px flex-1 truncate">{asLine(s.title)}</span>
              </button>
              {shown && s.detail && (
                <pre
                  data-run-step-detail={s.seq}
                  className="mr-4 mb-2 ml-12 max-h-[240px] overflow-auto overscroll-contain rounded-[var(--r-row)] p-3 font-mono text-xs leading-4 break-words whitespace-pre-wrap bg-sunken text-ink-2"
                >
                  {s.detail}
                </pre>
              )}
            </div>
          )
        })
      )}
      <p className="px-4 pt-2 text-xs text-ink-3">{R.stepsKept}</p>
    </div>
  )
}

/** One run in a list: who woke it and when, how it ended and what it cost. */
export function RunLine({
  run,
  now,
  on = false,
  onPress,
  where,
}: {
  run: Run
  now: number
  on?: boolean
  onPress: () => void
  /** On the agent's page, which task it was on. */
  where?: string | null
}) {
  return (
    <button
      type="button"
      data-row
      data-run-row={run.id}
      aria-pressed={on}
      onClick={onPress}
      className="flex min-w-px items-center gap-3 px-4 py-2 text-left"
      style={on ? { background: 'var(--hover)' } : undefined}
    >
      <span className="flex min-w-px flex-1 flex-col">
        <span className="truncate text-base text-ink">{where ? `${reasonSaid(run)} ${where}` : reasonSaid(run)}</span>
        <span className="truncate text-sm text-ink-3 tabular-nums">{outcomeSaid(run, now)}</span>
      </span>
      <span className="shrink-0 text-sm text-ink-3">{ago(run.queued_at, now)}</span>
    </button>
  )
}
