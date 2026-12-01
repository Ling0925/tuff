import { useCallback, useMemo, useState } from 'react'
import { todayDay } from './timeline/scale.js'
import { gridOf, stepped, type CalScale } from './calendar/month.js'

/** Where each calendar stood, per project or per My Tasks' tab, for
    coming back from a task. For this visit only. */
const stood = new Map<string, number>()

/**
 * The calendar's scale and the days it is on.
 * Made once by the screen that draws it, read by the drawing and by the
 * read of its weeks, and set from the View panel and the month's head.
 * `key` is the project's id or My Tasks' own; `starts` the ISO day the
 * week starts on (`week.md`).
 */
export function useCalendar(key: string, starts: number, phone = false) {
  const kept = `calendar-scale:${key}`
  /* Kept on the device, per project: how somebody likes to read a plan is
     not a thing a link should change. */
  const [chosen, setChosen] = useState<CalScale>(() => {
    try {
      return localStorage.getItem(kept) === 'week' ? 'week' : 'month'
    } catch {
      return 'month'
    }
  })
  const setScale = useCallback(
    (next: CalScale) => {
      setChosen(next)
      try {
        localStorage.setItem(kept, next)
      } catch {
        /* Kept for this visit only. */
      }
    },
    [kept],
  )
  /* A phone reads the month as a list by day: it has no week. */
  const scale: CalScale = phone ? 'month' : chosen
  const today = useMemo(() => todayDay(), [])
  const [anchor, setAnchorState] = useState<number>(() => stood.get(key) ?? today)
  const setAnchor = useCallback(
    (day: number) => {
      stood.set(key, day)
      setAnchorState(day)
    },
    [key],
  )
  const grid = useMemo(() => gridOf(anchor, scale, starts), [anchor, scale, starts])
  /* The weeks of the month before and the month after — or the weeks
     either side — read ahead so ‹ and › draw at once. */
  const ahead = useMemo(() => {
    const before = gridOf(stepped(anchor, scale, -1), scale, starts).weeks
    const after = gridOf(stepped(anchor, scale, 1), scale, starts).weeks
    const shown = new Set(grid.weeks)
    return [...before, ...after].filter((w) => !shown.has(w))
  }, [anchor, scale, starts, grid])
  const go = useCallback((by: number) => setAnchor(stepped(anchor, scale, by)), [anchor, scale, setAnchor])
  const toToday = useCallback(() => setAnchor(today), [setAnchor, today])
  return { scale, chosen, setScale, today, anchor, setAnchor, grid, ahead, go, toToday }
}
export type Calendar = ReturnType<typeof useCalendar>
