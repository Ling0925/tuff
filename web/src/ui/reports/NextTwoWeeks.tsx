import type { ReportDashboard } from '@tracker/shared-schema'
import { useRef, useState } from 'react'
import { dayMonth, weekday } from '../../data/words.js'
import { REPORTS as W } from '../../words/reports.js'
import { Card, Key, Table, Tip, useWidth } from './parts.jsx'

/**
 * How many projects get a colour of their own. Four, not eight: in a day's
 * stack any two projects can sit side by side, so every pair of colours has
 * to be told apart, and Tuff's tints pass the validator's every-pair check
 * four at a time and no more. The rest
 * are Other, in the grey.
 */
export const COLOURED = 4
const SLOTS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)'] as const
const OTHER = 'var(--chart-quiet)'

/* A dot is 8 on a 12 pitch, eight to a day at most, the count of the rest
   over them; the days' names in the band at the foot. */
const DOT = 8
const PITCH = 12
const FOOT = 40
const HEIGHT = 160

/** What a date says about the week: a cross-project week is Monday first,
    Saturday and Sunday off, as My Tasks' calendar draws it (`week.md`). */
const isWeekend = (day: string) => {
  const d = new Date(`${day}T00:00:00Z`).getUTCDay()
  return d === 0 || d === 6
}
const dateOf = (day: string) => {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y!, m! - 1, d!, 12)
}

/**
 * The next two weeks. Every deadline from today,
 * a dot a task, stacked on its day and coloured by its project; the
 * weekend's days quieter, today marked as every calendar here marks it.
 * The pointer on a dot names the task, and a press opens it.
 *
 * Which projects are coloured is the four with the most deadlines in these
 * two weeks; among them the colours go by name, so a project keeps its
 * colour while the four stay the same. In a day's stack the dots are in
 * that order too, a project's together.
 *
 * One stop for Tab: the arrows walk the days and the dots of a day, and
 * Enter opens the task.
 */
export function NextTwoWeeks({
  dashboard,
  onTask,
  onNear,
  onAll,
  onAllNear,
}: {
  dashboard: Pick<ReportDashboard, 'days' | 'deadline_projects' | 'projects' | 'today'>
  onTask: (projectId: string, taskId: string) => void
  onNear: (taskId: string) => void
  onAll: () => void
  onAllNear: () => void
}) {
  const { days, deadline_projects: busiest, today } = dashboard
  const names = new Map([...dashboard.projects.map((p) => [p.id, p.name] as const), ...busiest.map((p) => [p.project_id, p.name] as const)])
  const coloured = busiest
    .slice(0, COLOURED)
    .map((p) => p.project_id)
    .sort((a, b) => (names.get(a) ?? '').localeCompare(names.get(b) ?? ''))
  const slot = (projectId: string) => {
    const i = coloured.indexOf(projectId)
    return i < 0 ? COLOURED : i
  }
  const colourOf = (projectId: string) => SLOTS[slot(projectId)] ?? OTHER
  const others = busiest.length > COLOURED

  const [box, width] = useWidth<HTMLDivElement>()
  const column = width / Math.max(1, days.length)
  /* Each day's dots, bottom up, a project's together in the legend's order. */
  const stacks = days.map((d) => [...d.tasks].sort((a, b) => slot(a.project_id) - slot(b.project_id)))
  const dots = useRef(new Map<string, HTMLButtonElement>())
  const [at, setAt] = useState<[number, number] | null>(null)
  const [lit, setLit] = useState<{ day: number; dot: number } | null>(null)
  const first = (() => {
    const d = stacks.findIndex((s) => s.length > 0)
    return d < 0 ? null : ([d, 0] as [number, number])
  })()
  const focusAt = at && stacks[at[0]]?.[at[1]] ? at : first
  const move = (d: number, k: number) => {
    setAt([d, k])
    dots.current.get(`${d}:${k}`)?.focus()
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (!focusAt) return
    const [d, k] = focusAt
    const day = (dir: 1 | -1) => {
      for (let e2 = d + dir; e2 >= 0 && e2 < stacks.length; e2 += dir) {
        const n = stacks[e2]!.length
        if (n) return move(e2, Math.min(k, n - 1))
      }
    }
    const keys: Record<string, () => void> = {
      ArrowRight: () => day(1),
      ArrowLeft: () => day(-1),
      ArrowUp: () => k + 1 < stacks[d]!.length && move(d, k + 1),
      ArrowDown: () => k > 0 && move(d, k - 1),
    }
    const go = keys[e.key]
    if (go) {
      e.preventDefault()
      go()
    }
  }
  const said = (day: string) => `${weekday(dateOf(day), 'short')} ${dayMonth(dateOf(day))}`
  const litTask = lit ? stacks[lit.day]?.[lit.dot] : undefined
  const empty = days.every((d) => d.count === 0)

  return (
    <Card
      title={W.next}
      testId="next"
      aside={
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
          {coloured.map((id) => (
            <Key key={id} color={colourOf(id)} label={names.get(id) ?? ''} round />
          ))}
          {others && <Key color={OTHER} label={W.other} round />}
          <button
            type="button"
            data-report-upcoming
            onClick={onAll}
            onPointerEnter={onAllNear}
            className="-mr-2 h-8 rounded-full px-2 text-sm text-ink-2 mouse:hover:bg-[var(--hover)]"
          >
            {W.allUpcoming}
          </button>
        </div>
      }
    >
      <div ref={box} data-next-days className="relative" style={{ height: HEIGHT }} onKeyDown={onKey} onPointerLeave={() => setLit(null)}>
        {width > 0 &&
          days.map((d, i) => {
            const weekend = isWeekend(d.day)
            const isToday = d.day === today
            const stack = stacks[i]!
            const date = dateOf(d.day)
            return (
              <div
                key={d.day}
                data-day={d.day}
                data-count={d.count}
                aria-label={W.dueOn(d.count, said(d.day))}
                role="group"
                className="absolute top-0 bottom-0"
                style={{ left: i * column, width: column }}
              >
                {/* The weekend a quieter ground, as the calendars draw it. */}
                {weekend && (
                  <div aria-hidden className="absolute inset-y-0 inset-x-1 rounded-[var(--r-row)]" style={{ background: 'var(--track)' }} />
                )}
                <div
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 flex flex-col items-center justify-end gap-1 pb-1"
                  style={{ height: FOOT }}
                >
                  <span className="text-xs leading-none" style={{ color: weekend ? 'var(--ink-3)' : 'var(--ink-2)' }}>
                    {weekday(date, 'narrow')}
                  </span>
                  <span
                    className="flex size-5 items-center justify-center rounded-full text-xs tabular-nums"
                    style={
                      isToday
                        ? { background: 'var(--today)', color: 'var(--on-today)' }
                        : { color: weekend ? 'var(--ink-3)' : 'var(--ink)' }
                    }
                  >
                    {date.getDate()}
                  </span>
                </div>
                {stack.map((t, k) => (
                  <button
                    key={t.id}
                    type="button"
                    ref={(el) => {
                      if (el) dots.current.set(`${i}:${k}`, el)
                      else dots.current.delete(`${i}:${k}`)
                    }}
                    data-deadline={t.id}
                    tabIndex={focusAt && focusAt[0] === i && focusAt[1] === k ? 0 : -1}
                    aria-label={`${t.title}, ${names.get(t.project_id) ?? ''}, ${said(d.day)}`}
                    onPointerEnter={() => {
                      setLit({ day: i, dot: k })
                      onNear(t.id)
                    }}
                    onPointerDown={() => onNear(t.id)}
                    onFocus={() => {
                      setAt([i, k])
                      setLit({ day: i, dot: k })
                      onNear(t.id)
                    }}
                    onBlur={() => setLit(null)}
                    onClick={() => onTask(t.project_id, t.id)}
                    /* The column's width and the dot's pitch are the target. */
                    className="group absolute inset-x-0 flex items-center justify-center outline-none"
                    style={{ bottom: FOOT + 8 + k * PITCH, height: PITCH }}
                  >
                    <span
                      className="block rounded-full group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-[var(--accent)]"
                      style={{
                        width: DOT,
                        height: DOT,
                        background: colourOf(t.project_id),
                        opacity: lit && (lit.day !== i || lit.dot !== k) ? 0.6 : 1,
                      }}
                    />
                  </button>
                ))}
                {d.count > stack.length && (
                  <span
                    aria-hidden
                    className="absolute inset-x-0 text-center text-xs leading-4 tabular-nums text-ink-3"
                    style={{ bottom: FOOT + 8 + stack.length * PITCH }}
                  >
                    {W.more(d.count - stack.length)}
                  </span>
                )}
              </div>
            )
          })}
        {empty && (
          <p className="absolute inset-x-0 top-0 flex items-center justify-center text-sm text-ink-3" style={{ bottom: FOOT }}>
            {W.noDeadlines}
          </p>
        )}
        {lit && litTask && (
          <Tip x={(lit.day + 0.5) * column} y={HEIGHT - FOOT - 8 - (lit.dot + 1) * PITCH} width={width}>
            <span className="truncate font-medium text-ink">{litTask.title}</span>
            <span className="flex items-center gap-2 text-ink-2">
              <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: colourOf(litTask.project_id) }} />
              <span className="truncate">{names.get(litTask.project_id)}</span>
            </span>
            <span className="text-ink-3">{said(days[lit.day]!.day)}</span>
          </Tip>
        )}
      </div>
      <Table
        caption={W.next}
        head={[W.day, W.project, W.task]}
        rows={days.flatMap((d) => stacks[days.indexOf(d)]!.map((t) => [said(d.day), names.get(t.project_id) ?? '', t.title]))}
      />
    </Card>
  )
}
