import { useCallback, useRef, useState } from 'react'
import { TIMELINE as W } from '../../words/timeline.js'
import { Segments } from '../kit.jsx'
import type { Scale } from './timeline/scale.js'

/**
 * What the timeline's bar holds and the view reads: the scale, whether the
 * *No dates* panel is open, and the way back to today — `docs/specs/
 * timeline.md`. Made once by the tasks screen, so the bar on the project's
 * toolbar and the drawing under it share one answer.
 */
export function useTimeline(projectId: string) {
  const key = `timeline-scale:${projectId}`
  /* Kept on the device, per project: how somebody likes to read one
     project's plan is not a thing a link should change. */
  const [scale, setScaleState] = useState<Scale>(() => {
    try {
      return localStorage.getItem(key) === 'months' ? 'months' : 'weeks'
    } catch {
      return 'weeks'
    }
  })
  const setScale = useCallback(
    (next: Scale) => {
      setScaleState(next)
      try {
        localStorage.setItem(key, next)
      } catch {
        /* Kept for this visit only. */
      }
    },
    [key],
  )
  const [panel, setPanel] = useState(false)
  /** Set by the drawing: brings today back to the middle. */
  const toToday = useRef<() => void>(() => {})
  return { scale, setScale, panel, setPanel, toToday }
}
export type Timeline = ReturnType<typeof useTimeline>

/** A quiet pill on the project's bar, the same height as its other controls. */
const PILL =
  'flex h-9 shrink-0 cursor-default items-center gap-2 rounded-full px-4 text-base tabular-nums transition-[background-color,color,transform] active:scale-[0.97]'

/**
 * The bar over the scale: *Today* and Weeks or Months on the left, where the
 * scale is read from, and *No dates* on the right, over the panel it opens.
 * A row of its own rather than the project's toolbar, which at a laptop's
 * width had no room left for three more controls beside the view switch.
 */
export function TimelineBar({ timeline, undated }: { timeline: Timeline; undated: number | null }) {
  const { scale, setScale, panel, setPanel, toToday } = timeline
  return (
    <div data-timeline-bar className="flex shrink-0 items-center gap-2 pb-3">
      <button
        type="button"
        data-testid="timeline-today"
        onClick={() => toToday.current()}
        className={`${PILL} mouse:hover:text-ink`}
        style={{ background: 'var(--track)', color: 'var(--ink-2)' }}
      >
        {W.today}
      </button>
      <Segments<Scale>
        items={[
          { key: 'weeks', label: W.weeks, testId: 'timeline-weeks' },
          { key: 'months', label: W.months, testId: 'timeline-months' },
        ]}
        value={scale}
        onPick={setScale}
      />
      <span className="flex-1" />
      <button
        type="button"
        data-testid="timeline-no-dates"
        aria-pressed={panel}
        onClick={() => setPanel(!panel)}
        className={PILL}
        style={{
          background: panel ? 'var(--track-on)' : 'var(--track)',
          boxShadow: panel ? 'var(--control-shadow)' : undefined,
          color: panel ? 'var(--ink)' : 'var(--ink-2)',
        }}
      >
        {W.noDates(undated ?? 0)}
      </button>
    </div>
  )
}
