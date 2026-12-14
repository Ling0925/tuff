import type { ReportWeek } from '@tracker/shared-schema'
import { useState } from 'react'
import { usePhone } from '../kit/layout.jsx'
import { short } from '../MyTasks.jsx'
import { REPORTS as W } from '../../words/reports.js'
import { Card, Key, niceTop, Table, Tip, useWidth } from './parts.jsx'

const SERIES = [
  { key: 'done', color: 'var(--chart-done)', label: () => W.done },
  { key: 'added', color: 'var(--chart-added)', label: () => W.added },
] as const

/* The plot and the bands around it, all on the grid of four. */
const PLOT = 160
const TOP = 12
const AXIS = 24
const LEFT = 32
const RIGHT = 32

/**
 * Done and added, a line each, over the last eight weeks — `docs/specs/
 * reports.md`. One axis, both counts of tasks: the gap between the lines is
 * the question, whether the work is being finished as fast as it arrives.
 *
 * The weeks are the seven days ending today and the seven before those,
 * eight times back, so the last point is the Done number at the top.
 *
 * The pointer finds a week rather than a line: a hairline follows it to the
 * nearest one and the readout gives both counts there. The keys do the
 * same, from the chart's one stop for Tab, ← and →.
 */
export function Weeks({ weeks }: { weeks: readonly ReportWeek[] }) {
  const phone = usePhone()
  const [box, width] = useWidth<HTMLDivElement>()
  const [at, setAt] = useState<number | null>(null)
  const top = niceTop(Math.max(0, ...weeks.flatMap((w) => [w.done, w.added])))
  const inner = Math.max(0, width - LEFT - RIGHT)
  const x = (i: number) => LEFT + (weeks.length > 1 ? (i / (weeks.length - 1)) * inner : inner / 2)
  const y = (n: number) => TOP + PLOT - (n / top) * PLOT
  const ticks = [0, top / 2, top]
  const range = (w: ReportWeek) => W.weekOf(short(w.from), short(w.to))
  const nearest = (clientX: number) => {
    const o = box.current?.getBoundingClientRect()
    if (!o || weeks.length === 0) return null
    const i = Math.round(((clientX - o.left - LEFT) / Math.max(1, inner)) * (weeks.length - 1))
    return Math.max(0, Math.min(weeks.length - 1, i))
  }
  const last = weeks[weeks.length - 1]
  /* The values at the lines' ends, where they sit apart; the legend and the
     readout carry them where they would meet. */
  const ends = last && Math.abs(y(last.done) - y(last.added)) >= 16
  const lit = at === null ? null : weeks[at]

  return (
    <Card
      title={W.weeks}
      note={W.weeksNote}
      testId="weeks"
      aside={
        <div className="flex items-center gap-4" aria-hidden>
          {SERIES.map((s) => (
            <Key key={s.key} color={s.color} label={s.label()} line />
          ))}
        </div>
      }
    >
      <div
        ref={box}
        data-weeks
        role="img"
        tabIndex={0}
        aria-label={`${W.weeks}. ${W.weeksNote}.${last ? ` ${range(last)}: ${W.done} ${last.done}, ${W.added} ${last.added}.` : ''}`}
        className="relative rounded-[var(--r-row)] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
        style={{ height: TOP + PLOT + AXIS }}
        onPointerMove={(e) => setAt(nearest(e.clientX))}
        onPointerLeave={() => setAt(null)}
        onBlur={() => setAt(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault()
            const step = e.key === 'ArrowRight' ? 1 : -1
            setAt((i) => Math.max(0, Math.min(weeks.length - 1, (i ?? (step > 0 ? -1 : weeks.length)) + step)))
          }
          if (e.key === 'Escape') setAt(null)
        }}
      >
        {width > 0 && (
          <svg width={width} height={TOP + PLOT + AXIS} className="block overflow-visible" aria-hidden>
            {/* A hairline a tick, the same grey as every line on the page. */}
            {ticks.map((t) => (
              <g key={t}>
                <line x1={LEFT} x2={width - RIGHT} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth={1} shapeRendering="crispEdges" />
                <text x={LEFT - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-[var(--ink-3)] text-xs tabular-nums">
                  {t}
                </text>
              </g>
            ))}
            {weeks.map((w, i) =>
              /* On a phone every third week is named, from the last back: every
                 other one ran "30 Nov" into the last, end-anchored "14 Dec". */
              phone && (weeks.length - 1 - i) % 3 ? null : (
                <text
                  key={w.to}
                  x={x(i)}
                  y={TOP + PLOT + AXIS - 4}
                  textAnchor={i === weeks.length - 1 ? 'end' : i === 0 ? 'start' : 'middle'}
                  className="fill-[var(--ink-3)] text-xs tabular-nums"
                >
                  {short(w.to)}
                </text>
              ),
            )}
            {lit && at !== null && (
              <line
                x1={x(at)}
                x2={x(at)}
                y1={TOP}
                y2={TOP + PLOT}
                stroke="var(--line-strong)"
                strokeWidth={1}
                shapeRendering="crispEdges"
              />
            )}
            {SERIES.map((s) => (
              <polyline
                key={s.key}
                points={weeks.map((w, i) => `${x(i)},${y(w[s.key])}`).join(' ')}
                fill="none"
                stroke={s.color}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}
            {SERIES.map((s) => {
              const i = at ?? weeks.length - 1
              const w = weeks[i]
              if (!w) return null
              return <circle key={s.key} cx={x(i)} cy={y(w[s.key])} r={4} fill={s.color} stroke="var(--panel)" strokeWidth={2} />
            })}
            {ends &&
              at === null &&
              SERIES.map((s) => (
                <text
                  key={s.key}
                  x={x(weeks.length - 1) + 8}
                  y={y(last[s.key])}
                  dy="0.32em"
                  className="fill-[var(--ink-2)] text-xs tabular-nums"
                >
                  {last[s.key]}
                </text>
              ))}
          </svg>
        )}
        {lit && at !== null && (
          <Tip x={x(at)} y={Math.min(y(lit.done), y(lit.added))} width={width}>
            <span className="text-ink-3">{range(lit)}</span>
            {SERIES.map((s) => (
              <span key={s.key} className="flex items-center gap-2">
                <span aria-hidden style={{ width: 12, height: 2, borderRadius: 1, background: s.color }} />
                <span className="font-medium tabular-nums text-ink">{lit[s.key]}</span>
                <span className="text-ink-2">{s.label()}</span>
              </span>
            ))}
          </Tip>
        )}
      </div>
      {/* What the keys landed on, said: the picture is hidden from a reader. */}
      <span className="sr-only" aria-live="polite">
        {lit ? `${range(lit)}: ${W.done} ${lit.done}, ${W.added} ${lit.added}` : ''}
      </span>
      <Table caption={W.weeks} head={[W.week, W.done, W.added]} rows={weeks.map((w) => [range(w), w.done, w.added])} />
    </Card>
  )
}
