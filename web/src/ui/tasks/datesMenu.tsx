import { useEffect } from 'react'
import { TIMELINE } from '../../words/timeline.js'
import { Over, inWindow } from '../kit.jsx'
import { Glass } from '../Glass.jsx'
import { Icon } from '../glyphs.jsx'

/**
 * A task's right-click on the timeline and the calendar: its dates taken
 * off, in the board's menu's look, where the hand is.
 * Escape or a press
 * outside closes it.
 */
export function DatesMenu({ at, onClear, onClose }: { at: { x: number; y: number } | null; onClear: () => void; onClose: () => void }) {
  useEffect(() => {
    if (!at) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [at, onClose])
  if (!at) return null
  return (
    <>
      <Over onClose={onClose} />
      <div data-over data-timeline-menu role="menu" className="fixed z-40" style={{ left: inWindow(at.x, 200), top: at.y, width: 200 }}>
        <Glass data-menu radius={16} className="overflow-hidden py-1">
          <button
            type="button"
            role="menuitem"
            data-row
            data-testid="timeline-clear-dates"
            onClick={() => {
              onClose()
              onClear()
            }}
            className="flex w-full items-center gap-3 px-3 text-left text-base text-ink"
            style={{ height: 'var(--row-h)' }}
          >
            <Icon name="close" size={16} className="text-ink-2" />
            {TIMELINE.clearDates}
          </button>
        </Glass>
      </div>
    </>
  )
}
