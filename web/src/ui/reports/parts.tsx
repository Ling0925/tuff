import { useLayoutEffect, useRef, useState } from 'react'

/*
 * The pieces Reports' charts are made of.
 *
 * Plain HTML and SVG written here: a chart library would be a dependency,
 * and the design fixes the stack. The marks follow one set of rules across
 * the page — thin bars with a square baseline and a rounded end, 2px lines,
 * 8px dots, a 2px surface gap between touching fills, hairline grids, text
 * in the text inks and never in a series' colour — and every chart has a
 * table a screen reader reads instead.
 */

/**
 * A card on the page: flat, like every content surface (`glass.md`), with
 * its name and what it counts over it, and its legend or a link beside.
 * Under them, what the chart says in a sentence, worked out from the
 * numbers: a chart that needs explaining is read as that sentence first.
 *
 * `relative`, so the table a screen reader reads, which is out of sight
 * and positioned, is placed inside the card and the screen's scroller.
 * Placed against the page, four of them made the window itself taller
 * than the screen, and the window scrolled past the panel's foot.
 */
/**
 * A group of cards on the list's ground, as My Tasks' Stats is: the ground
 * (`--lane`) four pixels round them, the cards on it white, their corners
 * four tighter so the two curves run side by side — the author's, 15
 * December 2026. Three of them: the numbers, the hand-out, the charts.
 */
export const LANE: React.CSSProperties = { background: 'var(--lane)', borderRadius: 'var(--r-card)' }

export function Lane({ children, className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} className={`flex flex-col gap-1 p-1 ${className ?? ''}`} style={LANE}>
      {children}
    </div>
  )
}

export function Card({
  title,
  note,
  say,
  aside,
  children,
  testId,
  className,
}: {
  className?: string
  title: string
  note?: string | undefined
  say?: string | undefined
  aside?: React.ReactNode
  children: React.ReactNode
  testId?: string
}) {
  return (
    <section
      data-report-card={testId}
      aria-label={title}
      className={`relative flex flex-col gap-4 p-4 ${className ?? ''}`}
      style={{ background: 'var(--card)', borderRadius: 'calc(var(--r-card) - 4px)' }}
    >
      <div className="flex min-h-8 flex-wrap items-center gap-x-4 gap-y-2">
        <h2
          className="flex min-w-0 flex-1 items-baseline gap-2 text-md font-medium text-ink"
          style={{ letterSpacing: 'var(--track-body)' }}
        >
          <span className="truncate">{title}</span>
          {note && <span className="truncate text-sm font-normal text-ink-3 max-sm:hidden">{note}</span>}
        </h2>
        {aside}
      </div>
      {say && (
        <p data-report-say className="-mt-4 text-base text-ink-2" style={{ letterSpacing: 'var(--track-body)' }}>
          {say}
        </p>
      )}
      {children}
    </section>
  )
}

/** One key of a legend: a mark the shape of the chart's own, and its name. */
export function Key({ color, label, line = false, round = false }: { color: string; label: string; line?: boolean; round?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2 text-sm text-ink-2">
      <span
        aria-hidden
        className="shrink-0"
        style={
          line
            ? { width: 12, height: 2, borderRadius: 1, background: color }
            : { width: 8, height: 8, borderRadius: round ? 4 : 2, background: color }
        }
      />
      <span className="truncate">{label}</span>
    </span>
  )
}

/**
 * The readout over a mark under the pointer or the keyboard: the value
 * first and strong, what it is after it. Never the only way to a number —
 * each chart's table holds them all. No motion: it is shown dozens of
 * times a minute.
 */
export function Tip({ x, y, width, children }: { x: number; y: number; width: number; children: React.ReactNode }) {
  /* Kept inside the card: a readout off the edge is a readout cut in half. */
  const half = 120
  const left = Math.max(half, Math.min(width - half, x))
  return (
    <div
      role="presentation"
      data-report-tip
      className="pointer-events-none absolute z-10 flex w-max max-w-[240px] flex-col gap-1 px-3 py-2 text-sm"
      style={{
        left,
        top: y,
        transform: 'translate(-50%, calc(-100% - 8px))',
        background: 'var(--float)',
        boxShadow: 'var(--float-shadow)',
        borderRadius: 'var(--r-row)',
      }}
    >
      {children}
    </div>
  )
}

/**
 * The width a chart has to draw in, measured before the first paint so the
 * marks are laid out once and never moved: a chart drawn at a guessed width
 * and redrawn at the real one is the page arriving in pieces.
 */
export function useWidth<T extends HTMLElement>(): [React.RefObject<T | null>, number] {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    setWidth(el.clientWidth)
    const seen = new ResizeObserver(() => setWidth(el.clientWidth))
    seen.observe(el)
    return () => seen.disconnect()
  }, [])
  return [ref, width]
}

/** A chart as a table, for whoever reads the page without seeing it. */
export function Table({ caption, head, rows }: { caption: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>
          {head.map((h) => (
            <th key={h} scope="col">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((c, j) =>
              j === 0 ? (
                <th key={j} scope="row">
                  {c}
                </th>
              ) : (
                <td key={j}>{c}</td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** The press under a list: more of it, or less. */
export function More({
  shown,
  all,
  open,
  onToggle,
  label,
  fewer,
}: {
  shown: number
  all: number
  open: boolean
  onToggle: () => void
  label: string
  fewer: string
}) {
  if (all <= shown && !open) return null
  return (
    <div className="flex">
      <button
        type="button"
        data-report-more
        aria-expanded={open}
        onClick={onToggle}
        className="-ml-2 h-8 rounded-full px-2 text-sm text-ink-2 mouse:hover:bg-[var(--hover)]"
      >
        {open ? fewer : label}
      </button>
    </div>
  )
}

/** A round number at or above `n` for an axis's top: 1, 2, 5, 10, 20, 50… */
export function niceTop(n: number): number {
  if (n <= 4) return 4
  const step = 10 ** Math.floor(Math.log10(n))
  for (const m of [1, 2, 4, 5, 10]) if (m * step >= n) return m * step
  return 10 * step
}

/**
 * A column standing on the baseline: square at its foot, its top corners
 * rounded 4 — less where it is narrower or shorter than that.
 */
export function column(x: number, y: number, w: number, h: number): string {
  const r = Math.max(0, Math.min(4, w / 2, h))
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`
}
