import type { ReportPerson } from '@tracker/shared-schema'
import { useRef, useState } from 'react'
import type { ReportLens } from '../../data/route.js'
import { REPORTS as W } from '../../words/reports.js'
import { Icon } from '../glyphs.jsx'
import { Avatar } from '../kit.jsx'
import { Card, Key, More, Table, Tip, useWidth } from './parts.jsx'

/** A person's open work, or nobody's, split as the bar draws it. */
type Load = { overdue: number; this_week: number; later: number; undated: number; open: number }
type Face = { actor_id: string; name: string; avatar_url?: string | null | undefined }

/**
 * The four parts of a bar, in the order they are drawn, each with the list
 * it opens: the most pressing at the baseline, where the eye starts.
 */
export const PARTS = [
  { key: 'overdue', lens: 'overdue', color: 'var(--chart-overdue)', label: () => W.partOverdue },
  { key: 'this_week', lens: 'week', color: 'var(--chart-week)', label: () => W.partWeek },
  { key: 'later', lens: 'later', color: 'var(--chart-later)', label: () => W.partLater },
  { key: 'undated', lens: 'undated', color: 'var(--chart-quiet)', label: () => W.partUndated },
] as const satisfies readonly { key: keyof Load; lens: ReportLens; color: string; label: () => string }[]

/** How many people are drawn before Show all. */
const SHOWN = 8
/** A bar is 16 tall in a 32 row: thin, and the row's height is the target. */
const ROW = 32

/**
 * Workload. One bar a person, split by when their
 * open work is due, the most work first, with the work nobody has at the
 * foot. Every bar on one scale, the largest load across the bar, so a bar
 * twice as long is twice the work — and the scale is everybody's, shown or
 * not, so Show all adds rows and moves none.
 *
 * A press on a part opens that person's tasks of that kind; a press on a
 * name, their page (Unassigned's, its list). The bars are one stop for Tab
 * and walked with the arrows, as a grid: a hundred parts are not a hundred
 * stops on the way to the next chart.
 */
export function Workload({
  people,
  nobody,
  faces,
  onPart,
  onNear,
  onPerson,
}: {
  people: readonly ReportPerson[]
  nobody: Load
  faces: ReadonlyMap<string, Face>
  /** A part pressed: the list of that kind, for a person or for nobody. */
  onPart: (lens: ReportLens, who: string) => void
  /** A part under the pointer or the keys: its list, read ahead. */
  onNear: (lens: ReportLens, who: string) => void
  onPerson: (actorId: string) => void
}) {
  const [all, setAll] = useState(false)
  const shown = all ? people : people.slice(0, SHOWN)
  const rows: { id: string; name: string; load: Load }[] = [
    ...shown.map((p) => ({ id: p.actor_id, name: faces.get(p.actor_id)?.name ?? p.name, load: p })),
    { id: 'nobody', name: W.unassigned, load: nobody },
  ]
  /* Everybody's scale, so a row shown later is drawn on the same one. */
  const most = Math.max(1, nobody.open, ...people.map((p) => p.open))

  const [box, width] = useWidth<HTMLDivElement>()
  const [lit, setLit] = useState<{ row: number; part: number; x: number; y: number } | null>(null)
  /* The part the keys are on; the first one there is until they move. */
  const [at, setAt] = useState<[number, number] | null>(null)
  const parts = useRef(new Map<string, HTMLButtonElement>())
  const has = (r: number, p: number) => (rows[r]?.load[PARTS[p]!.key] ?? 0) > 0
  const first = (() => {
    for (let r = 0; r < rows.length; r++) for (let p = 0; p < PARTS.length; p++) if (has(r, p)) return [r, p] as [number, number]
    return null
  })()
  const focusAt = at && has(at[0], at[1]) ? at : first
  const move = (r: number, p: number) => {
    setAt([r, p])
    parts.current.get(`${r}:${p}`)?.focus()
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (!focusAt) return
    const [r, p] = focusAt
    const along = (dir: 1 | -1) => {
      for (let q = p + dir; q >= 0 && q < PARTS.length; q += dir) if (has(r, q)) return move(r, q)
    }
    const across = (dir: 1 | -1) => {
      for (let s = r + dir; s >= 0 && s < rows.length; s += dir) {
        /* The part nearest the one the keys were on, in the next row that has any. */
        const near = [0, 1, 2, 3].filter((q) => has(s, q)).sort((a, b) => Math.abs(a - p) - Math.abs(b - p))[0]
        if (near !== undefined) return move(s, near)
      }
    }
    const keys: Record<string, () => void> = {
      ArrowRight: () => along(1),
      ArrowLeft: () => along(-1),
      ArrowDown: () => across(1),
      ArrowUp: () => across(-1),
    }
    const k = keys[e.key]
    if (k) {
      e.preventDefault()
      k()
    }
  }

  return (
    <Card
      title={W.workload}
      testId="workload"
      aside={
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1" aria-hidden>
          {PARTS.map((p) => (
            <Key key={p.key} color={p.color} label={p.label()} />
          ))}
        </div>
      }
    >
      <div ref={box} className="relative flex flex-col" onKeyDown={onKey} onPointerLeave={() => setLit(null)}>
        {rows.map((row, r) => {
          const total = row.load.open
          let from = 0
          const last = PARTS.reduce((n, p, i) => (row.load[p.key] > 0 ? i : n), -1)
          return (
            <div
              key={row.id}
              data-workload-row={row.id}
              className="grid items-center gap-3 max-sm:grid-cols-[96px_1fr_32px] sm:grid-cols-[160px_1fr_40px]"
              style={{ height: ROW }}
            >
              <button
                type="button"
                data-workload-name
                onClick={() => (row.id === 'nobody' ? onPart('unassigned', '') : onPerson(row.id))}
                onPointerEnter={() => row.id === 'nobody' && onNear('unassigned', '')}
                className="-ml-1 flex h-7 min-w-0 items-center gap-2 rounded-[var(--r-row)] pr-2 pl-1 text-left text-sm text-ink mouse:hover:bg-[var(--hover)]"
              >
                {row.id === 'nobody' ? (
                  <span
                    className="flex size-5 shrink-0 items-center justify-center rounded-full text-ink-3"
                    style={{ background: 'var(--track)' }}
                  >
                    <Icon name="person" size={12} />
                  </span>
                ) : (
                  <Avatar name={row.name} id={row.id} url={faces.get(row.id)?.avatar_url ?? null} size={20} on="var(--panel)" />
                )}
                <span className="truncate">{row.name}</span>
              </button>
              <div className="relative h-4" style={{ background: total ? undefined : 'var(--track)', borderRadius: total ? undefined : 2 }}>
                {PARTS.map((part, p) => {
                  const n = row.load[part.key]
                  if (!n) return null
                  const left = (from / most) * 100
                  const span = (n / most) * 100
                  from += n
                  const end = p === last
                  const who = row.id
                  const label = W.partOf(row.name, part.label(), n)
                  const show = (el: HTMLElement) => {
                    const b = el.getBoundingClientRect()
                    const o = box.current?.getBoundingClientRect()
                    if (o) setLit({ row: r, part: p, x: b.left - o.left + b.width / 2, y: b.top - o.top })
                    onNear(part.lens, who === 'nobody' ? 'nobody' : who)
                  }
                  return (
                    <button
                      key={part.key}
                      type="button"
                      ref={(el) => {
                        if (el) parts.current.set(`${r}:${p}`, el)
                        else parts.current.delete(`${r}:${p}`)
                      }}
                      data-part={part.lens}
                      data-count={n}
                      tabIndex={focusAt && focusAt[0] === r && focusAt[1] === p ? 0 : -1}
                      aria-label={label}
                      onPointerEnter={(e) => show(e.currentTarget)}
                      onFocus={(e) => {
                        setAt([r, p])
                        show(e.currentTarget)
                      }}
                      onBlur={() => setLit(null)}
                      onClick={() => onPart(part.lens, who === 'nobody' ? 'nobody' : who)}
                      /* The row's height is the target; the mark is the 16 in its middle. */
                      className="group absolute -top-2 -bottom-2 outline-none"
                      style={{ left: `${left}%`, width: `${span}%` }}
                    >
                      <span
                        className="absolute inset-y-2 left-0 group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-[var(--accent)]"
                        style={{
                          /* A gap of the card's own ground between parts: four,
                             the grid's smallest step. */
                          right: end ? 0 : 4,
                          minWidth: 4,
                          background: part.color,
                          /* Square at the baseline, rounded where the bar ends. */
                          borderRadius: end ? '0 4px 4px 0' : 0,
                          opacity: lit && (lit.row !== r || lit.part !== p) ? 0.6 : 1,
                        }}
                      />
                    </button>
                  )
                })}
              </div>
              <span
                aria-label={W.openCount(total)}
                className="text-right text-sm tabular-nums"
                style={{ color: total ? 'var(--ink)' : 'var(--ink-3)' }}
              >
                {total}
              </span>
            </div>
          )
        })}
        {lit &&
          (() => {
            const row = rows[lit.row]
            const part = PARTS[lit.part]
            if (!row || !part) return null
            return (
              <Tip x={lit.x} y={lit.y} width={width}>
                <span className="flex items-center gap-2">
                  <span aria-hidden style={{ width: 12, height: 2, borderRadius: 1, background: part.color }} />
                  <span className="font-medium tabular-nums text-ink">{row.load[part.key]}</span>
                  <span className="text-ink-2">{part.label()}</span>
                </span>
                <span className="truncate text-ink-3">{row.name}</span>
              </Tip>
            )
          })()}
      </div>
      <More
        shown={SHOWN}
        all={people.length}
        open={all}
        onToggle={() => setAll((a) => !a)}
        label={W.showAll(people.length)}
        fewer={W.showFewer}
      />
      <Table
        caption={W.workload}
        head={[W.person, ...PARTS.map((p) => p.label()), W.open]}
        rows={[
          ...people.map((p) => ({ name: faces.get(p.actor_id)?.name ?? p.name, load: p as Load })),
          { name: W.unassigned, load: nobody },
        ].map((r) => [r.name, ...PARTS.map((p) => r.load[p.key]), r.load.open])}
      />
    </Card>
  )
}
