import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { api, unlessOffline } from '../../data/api.js'
import { recall, remember } from '../../data/memory.js'
import { LOCALE } from '../../data/words.js'
import { numbered } from '../../data/route.js'
import { TIMELINE as W } from '../../words/timeline.js'
import { Avatar, writtenDay } from '../kit.jsx'
import { Dot, markColor } from '../kit/marks.jsx'
import { Icon } from '../glyphs.jsx'
import { HOLD_MS, THRESHOLD, useCarrying } from '../useDrag.js'
import { inKeyOrder, type List, type Task } from './model.jsx'
import { TimelineBar, type Timeline } from './timelineBar.jsx'
import type { TaskData } from './useTaskData.js'
import type { BoardMoves } from './useBoardMoves.js'
import {
  DAY_PX,
  REACH,
  arrowPath,
  dateOf,
  datesFor,
  daysDrawn,
  endOf,
  isLate,
  isWeekend,
  isoOf,
  markOf,
  mondays,
  monthStarts,
  moved,
  nextMonth,
  startOf,
  todayDay,
  type Grip,
  type Mark,
} from './timeline/scale.js'

/**
 * The tasks on a scale of days.
 *
 * Names in a column on the left, a band for each list in the board's order,
 * a bar for each task with a date, today in the middle. Bars and lines and
 * little else: the board's surfaces, no glass, every size a multiple of
 * four. Only the rows and the days that show are drawn, with a screen's
 * worth either side, and the arrows are one SVG over what is drawn.
 */

/** The heights and widths everything is laid out on. */
const HEADER = 48
const BAND = 40
const ROW = 32
const BAR = 24
const NAMES = 280
const PANEL = 288
const DIAMOND = 12
/** How near an edge of the scale a carried bar starts it scrolling, and how fast. */
const EDGE = 48
const EDGE_SPEED = 12

type Row = { kind: 'band'; list: List; count: number; top: number } | { kind: 'task'; task: Task; mark: Mark; list: List; top: number }

/** Where the screen stood, per project, for coming back to it: the day in
    the middle and how far down. For this visit only. */
const stood = new Map<string, { day: number; top: number }>()

/** A strong ease-out, the house's own (`--ease-out`). */
const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)'
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/* How wide a title is, to say whether it fits inside its bar. One canvas,
   the page's own font. */
let pen: CanvasRenderingContext2D | null = null
function textWidth(text: string): number {
  if (!pen) {
    pen = document.createElement('canvas').getContext('2d')
    if (!pen) return text.length * 7
    const family = getComputedStyle(document.body).fontFamily || 'system-ui'
    pen.font = `500 13px ${family}`
  }
  return pen.measureText(text).width
}

/** The words for a span of days while it is carried: *3 Dec → 9 Dec*. */
function spanSaid(m: Mark): string {
  if (m.kind === 'diamond') return writtenDay(isoOf(m.on))
  return m.from === m.to ? writtenDay(isoOf(m.from)) : `${writtenDay(isoOf(m.from))} → ${writtenDay(isoOf(m.to))}`
}

export function TimelineView({
  projectId,
  projectKey,
  canWrite,
  tasks,
  setTasks,
  lists,
  people,
  isShut,
  narrow,
  patch,
  undone,
  setOpen,
  undated,
  setUndated,
  revision,
  timeline,
}: {
  projectId: string
  projectKey: string
  canWrite: boolean
  revision: number
  timeline: Timeline
} & Pick<TaskData, 'tasks' | 'setTasks' | 'lists' | 'people' | 'isShut' | 'narrow' | 'patch' | 'setOpen' | 'undated' | 'setUndated'> &
  Pick<BoardMoves, 'undone'>) {
  const { scale, panel, setPanel, toToday } = timeline
  const px = DAY_PX[scale]
  const today = useMemo(() => todayDay(), [])
  /* The first day of the scale. Fixed for the life of the screen, so a day
     is always at the same place on it. */
  const origin = today - REACH
  const scaleWidth = (2 * REACH + 1) * px

  /* ----------------------------------------------------------- the rows */

  /* Which bands are folded, as one word: `isShut` is a new function on
     every render, and the rows are worked out again only when a fold, a
     list or a task changes — not on every frame of a scroll. */
  const folded = lists.map((l) => (isShut(l.id) ? '1' : '0')).join('')
  const rows = useMemo(() => {
    const out: Row[] = []
    let top = 0
    const byList = new Map<string, { task: Task; mark: Mark }[]>()
    for (const t of tasks ?? []) {
      if (t.parent_id || !t.list_id) continue
      const mark = markOf(t)
      if (!mark) continue
      const at = byList.get(t.list_id) ?? []
      at.push({ task: t, mark })
      byList.set(t.list_id, at)
    }
    for (const l of lists) {
      const mine = (byList.get(l.id) ?? []).sort((a, b) => inKeyOrder(a.task, b.task))
      /* A list with nothing dated has no band: a column of empty headings
         under the work was most of the screen on a project that dates a
         few things. A task given a date there brings its band. */
      if (mine.length === 0) continue
      out.push({ kind: 'band', list: l, count: mine.length, top })
      top += BAND
      if (folded[lists.indexOf(l)] === '1') continue
      for (const r of mine) {
        out.push({ kind: 'task', task: r.task, mark: r.mark, list: l, top })
        top += ROW
      }
    }
    return { rows: out, height: top }
  }, [tasks, lists, folded])
  const dated = rows.rows.some((r) => r.kind === 'task')

  /* ------------------------------------------------- the window onto it */

  const scroller = useRef<HTMLDivElement | null>(null)
  const [view, setView] = useState({ left: 0, top: 0, width: 0, height: 0 })
  const frame = useRef(0)
  /* The day in the middle of the scale, kept as it is scrolled: what a
     change of scale and a return from a task come back to. Read from the
     scroll and not after a change of scale, when the browser has already
     cut the scroll short to the narrower scale. */
  const middleDay = useRef<number | null>(null)
  const scaleOf = useRef(px)
  const read = useCallback(() => {
    const el = scroller.current
    if (!el) return
    if (el.clientWidth > NAMES) middleDay.current = origin + (el.scrollLeft + (el.clientWidth - NAMES) / 2) / scaleOf.current
    setView((v) =>
      v.left === el.scrollLeft && v.top === el.scrollTop && v.width === el.clientWidth && v.height === el.clientHeight
        ? v
        : { left: el.scrollLeft, top: el.scrollTop, width: el.clientWidth, height: el.clientHeight },
    )
  }, [origin])
  const onScroll = useCallback(() => {
    if (frame.current) return
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      read()
    })
  }, [read])
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const watch = new ResizeObserver(read)
    watch.observe(el)
    return () => watch.disconnect()
  }, [read])

  /* Drawn whole: on a cold start nothing until the tasks and the lists are
     in, as the board waits; then the scale opens on what it showed last,
     or with today in the middle. */
  const ready = tasks !== null && (lists.length > 0 || tasks.length === 0)
  const placed = useRef(false)
  const centre = useCallback(
    (day: number, smooth = false) => {
      const el = scroller.current
      if (!el) return
      const left = (day - origin) * px + px / 2 - (el.clientWidth - NAMES) / 2
      const far = Math.abs(left - el.scrollLeft) > 3 * el.clientWidth
      el.scrollTo({ left, behavior: smooth && !far && !reduced() ? 'smooth' : 'auto' })
    },
    [origin, px],
  )
  useLayoutEffect(() => {
    const el = scroller.current
    if (!ready || !el) return
    if (!placed.current) {
      placed.current = true
      scaleOf.current = px
      const was = stood.get(projectId)
      centre(was?.day ?? today)
      if (was) el.scrollTop = was.top
      read()
      return
    }
    /* Weeks to months and back: the day in the middle stays in the middle. */
    if (scaleOf.current !== px) {
      const middle = middleDay.current ?? today
      scaleOf.current = px
      centre(Math.floor(middle))
      read()
    }
  }, [ready, px, centre, today, projectId, read])
  toToday.current = () => centre(today, true)
  /* And where it stood is kept for coming back from a task. */
  useEffect(() => {
    const el = scroller.current
    return () => {
      if (!el || !placed.current || middleDay.current === null) return
      stood.set(projectId, { day: Math.floor(middleDay.current), top: el.scrollTop })
    }
  }, [projectId])

  /* The rows, and at least the window's height, so the weekends and
     today's line reach the foot of the screen under a short project. */
  const bodyHeight = Math.max(rows.height + 16, view.height - HEADER)
  const scaleView = Math.max(0, view.width - NAMES)
  const days = daysDrawn(origin, view.left, scaleView, px)
  const yFrom = view.top - view.height
  const yTo = view.top + 2 * view.height
  const drawn = rows.rows.filter((r) => r.top + (r.kind === 'band' ? BAND : ROW) >= yFrom && r.top <= yTo)

  /* ------------------------------------------------------ the arrows' data */

  const [pairs, setPairs] = useState<{ task_id: string; blocked_by: string }[]>(() => recall(`blocks:${projectId}`) ?? [])
  // biome-ignore lint/correctness/useExhaustiveDependencies: revision is the trigger: the pairs are read again when the project says something changed
  useEffect(() => {
    let live = true
    void (async () => {
      type Page = { pairs: { task_id: string; blocked_by: string }[]; next_cursor: string | null }
      let all: Page['pairs'] = []
      let cursor: string | null = null
      do {
        const page: Page = await api<Page>(`/projects/${projectId}/blocks${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''}`)
        if (!live) return
        all = [...all, ...page.pairs]
        cursor = page.next_cursor
      } while (cursor)
      setPairs(remember(`blocks:${projectId}`, all))
    })().catch(unlessOffline(() => {}))
    return () => {
      live = false
    }
  }, [projectId, revision])

  /* ------------------------------------------------------------ carrying */

  /** The bar being carried, where it would land now. */
  const [live, setLive] = useState<{ id: string; mark: Mark; grip: Grip } | null>(null)
  const [held, setHeld] = useState<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const carry = useRef<{
    task: Task
    mark: Mark
    grip: Grip
    x0: number
    y0: number
    left0: number
    pointer: number
    el: HTMLElement
    ready: boolean
    started: boolean
    lastX: number
    by: number
    timer: number | null
  } | null>(null)
  const edgeLoop = useRef(0)
  useCarrying(live !== null, live?.grip === 'start' || live?.grip === 'end' ? 'ew-resize' : 'grabbing')

  const markAt = (id: string, m: Mark) => (live?.id === id ? live.mark : m)

  const follow = useCallback(
    (clientX: number) => {
      const c = carry.current
      const el = scroller.current
      if (!c || !el) return
      c.lastX = clientX
      const travel = clientX - c.x0 + (el.scrollLeft - c.left0)
      const by = Math.round(travel / px)
      /* A body and a diamond follow the hand to the pixel, drawn at the day
         they would land on and carried the rest of the way; an end is
         pulled a day at a time. */
      const whole = c.grip === 'body' || c.grip === 'diamond'
      c.el.style.transform = whole ? `translateX(${travel - by * px}px)` : ''
      if (by !== c.by) {
        c.by = by
        setLive({ id: c.task.id, mark: moved(c.mark, c.grip, by), grip: c.grip })
      }
    },
    [px],
  )

  /* The scale moves under a bar carried to its edge. */
  const edge = useCallback(() => {
    const c = carry.current
    const el = scroller.current
    if (!c?.started || !el) {
      edgeLoop.current = 0
      return
    }
    const box = el.getBoundingClientRect()
    const left = box.left + NAMES
    /* The scale's own edge: inside the scrollbar, and the panel when it is open. */
    const right = box.left + el.clientWidth - (panel ? PANEL : 0)
    const step = c.lastX < left + EDGE ? -EDGE_SPEED : c.lastX > right - EDGE ? EDGE_SPEED : 0
    if (step) {
      el.scrollLeft += step
      follow(c.lastX)
    }
    edgeLoop.current = requestAnimationFrame(edge)
  }, [follow, panel])

  const letGo = useCallback(
    (commit: boolean) => {
      const c = carry.current
      carry.current = null
      if (edgeLoop.current) cancelAnimationFrame(edgeLoop.current)
      edgeLoop.current = 0
      if (!c) return
      if (c.timer !== null) clearTimeout(c.timer)
      setHeld(null)
      if (!c.started) return
      const was = c.el.style.transform
      c.el.style.transform = ''
      const landed = moved(c.mark, c.grip, c.by)
      setLive(null)
      if (!commit) return
      /* What was left of the hand's travel, settled into the day in a
         short ease-out, not jumped. */
      const rest = Number(/translateX\((-?[\d.]+)px\)/.exec(was)?.[1] ?? 0)
      if (rest && !reduced())
        c.el.animate([{ transform: `translateX(${rest}px)` }, { transform: 'translateX(0)' }], { duration: 160, easing: EASE })
      const before = { starts_on: c.task.starts_on ?? null, due_on: c.task.due_on ?? null }
      const next = datesFor(c.task, landed)
      if (next.starts_on === before.starts_on && next.due_on === before.due_on) return
      /* One request with both dates, the screen first; ⌘Z puts both back
         with another — `docs/specs/many-at-once.md`. */
      undone.current.push({ kind: 'dates', id: c.task.id, ...before })
      void patch(c.task.id, next, next)
    },
    [patch, undone],
  )

  const press = (e: React.PointerEvent<HTMLElement>, task: Task, mark: Mark) => {
    if (e.button !== 0 || carry.current) return
    const el = e.currentTarget
    const said = (e.target as HTMLElement).closest<HTMLElement>('[data-grip]')?.dataset.grip as Grip | undefined
    const grip: Grip = mark.kind === 'diamond' ? 'diamond' : (said ?? 'body')
    const mouse = e.pointerType === 'mouse'
    /* Held from the press: an end is pressed four pixels from the bar's
       edge, and the first move past it would otherwise go to whatever is
       beside the bar. Nothing inside a bar is a button, so no click is
       lost — pressing one opens its task on the release, below. */
    el.setPointerCapture(e.pointerId)
    carry.current = {
      task,
      mark,
      grip,
      x0: e.clientX,
      y0: e.clientY,
      left0: scroller.current?.scrollLeft ?? 0,
      pointer: e.pointerId,
      el,
      ready: mouse && canWrite,
      started: false,
      lastX: e.clientX,
      by: 0,
      /* A finger holds before it carries, as on the board, and the bar
         shows its ends when the hold is answered. */
      timer:
        !mouse && canWrite
          ? window.setTimeout(() => {
              const c = carry.current
              if (!c) return
              c.ready = true
              c.timer = null
              setHeld(task.id)
              if (navigator.vibrate) navigator.vibrate(8)
            }, HOLD_MS)
          : null,
    }
  }
  const drag = (e: React.PointerEvent<HTMLElement>) => {
    const c = carry.current
    if (!c || e.pointerId !== c.pointer) return
    if (!c.started) {
      if (Math.hypot(e.clientX - c.x0, e.clientY - c.y0) < THRESHOLD) return
      /* Moved before the hold answered, or nothing to move with: not a carry. */
      if (!c.ready) {
        if (c.timer !== null) clearTimeout(c.timer)
        carry.current = null
        return
      }
      c.started = true
      setLive({ id: c.task.id, mark: c.mark, grip: c.grip })
      edgeLoop.current = requestAnimationFrame(edge)
    }
    follow(e.clientX)
  }
  const release = (e: React.PointerEvent<HTMLElement>, task: Task) => {
    const c = carry.current
    if (!c || e.pointerId !== c.pointer) return
    /* A press that only brushed the bar opens the task, as a card's does;
       a hold that was answered and let go only showed the ends. */
    if (!c.started) {
      const answered = e.pointerType !== 'mouse' && c.ready && c.timer === null
      letGo(false)
      if (!answered) setOpen(task.id)
      return
    }
    letGo(true)
  }

  /* Escape puts it back. */
  useEffect(() => {
    if (!live) return
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      letGo(false)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [live, letGo])

  /* ------------------------------------------------ No dates, and its drag */

  const [loose, setLoose] = useState<Task[]>(() => recall(`loose:${projectId}`) ?? [])
  const looseCursor = useRef<string | null>(null)
  const looseAsking = useRef(false)
  const readLoose = useCallback(
    async (more: boolean) => {
      if (looseAsking.current || (more && !looseCursor.current)) return
      looseAsking.current = true
      try {
        type Page = { tasks: Task[]; next_cursor?: string | null }
        const r = await api<Page>(
          `/projects/${projectId}/tasks?dated=0&limit=200${more && looseCursor.current ? `&cursor=${encodeURIComponent(looseCursor.current)}` : ''}`,
        )
        numbered(r.tasks, projectId, 'task')
        looseCursor.current = r.next_cursor ?? null
        setLoose((was) => {
          const next = more ? [...was, ...r.tasks.filter((t) => !was.some((w) => w.id === t.id))] : r.tasks
          return more ? next : remember(`loose:${projectId}`, next)
        })
      } catch {
        /* Nothing said: the panel keeps what it had. */
      } finally {
        looseAsking.current = false
      }
    },
    [projectId],
  )
  /* Read ahead, so the panel opens whole the first time it is pressed. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: revision is the trigger: read again when the project says something changed
  useEffect(() => void readLoose(false), [readLoose, revision])
  /* What the panel lists: the server's undated tasks, less any given a date
     here since, and any whose dates were taken off here — ⌘Z after a drop. */
  const byId = useMemo(() => new Map((tasks ?? []).map((t) => [t.id, t])), [tasks])
  const looseShown = useMemo(() => {
    const out: Task[] = []
    const seen = new Set<string>()
    for (const t of tasks ?? []) {
      if (!t.parent_id && !t.due_on && !t.starts_on) {
        out.push(t)
        seen.add(t.id)
      }
    }
    for (const t of loose) {
      if (seen.has(t.id)) continue
      const now = byId.get(t.id)
      if (now && (now.due_on || now.starts_on)) continue
      out.push(now ?? t)
    }
    return out
  }, [tasks, loose, byId])

  const ghost = useRef<HTMLDivElement | null>(null)
  const [taking, setTaking] = useState<{ task: Task; day: number | null } | null>(null)
  const take = useRef<{ task: Task; x0: number; y0: number; pointer: number; started: boolean; day: number | null } | null>(null)
  useCarrying(taking !== null)
  const dayUnder = (x: number, y: number): number | null => {
    const el = scroller.current
    if (!el) return null
    const box = el.getBoundingClientRect()
    const right = box.right - (panel ? PANEL : 0)
    if (x < box.left + NAMES || x > right || y < box.top || y > box.bottom) return null
    return origin + Math.floor((x - box.left - NAMES + el.scrollLeft) / px)
  }
  const pickUp = (e: React.PointerEvent<HTMLElement>, task: Task) => {
    if (e.button !== 0 || !canWrite || e.pointerType !== 'mouse') return
    take.current = { task, x0: e.clientX, y0: e.clientY, pointer: e.pointerId, started: false, day: null }
  }
  const carryLoose = (e: React.PointerEvent<HTMLElement>) => {
    const t = take.current
    if (!t || e.pointerId !== t.pointer) return
    if (!t.started) {
      if (Math.hypot(e.clientX - t.x0, e.clientY - t.y0) < THRESHOLD) return
      t.started = true
      e.currentTarget.setPointerCapture(t.pointer)
      setTaking({ task: t.task, day: null })
    }
    if (ghost.current) ghost.current.style.transform = `translate(${e.clientX + 12}px, ${e.clientY + 12}px)`
    const day = dayUnder(e.clientX, e.clientY)
    if (day !== t.day) {
      t.day = day
      setTaking({ task: t.task, day })
    }
  }
  const dropLoose = (e: React.PointerEvent<HTMLElement>, task: Task) => {
    const t = take.current
    take.current = null
    if (!t || e.pointerId !== t.pointer) return
    setTaking(null)
    if (!t.started) {
      setOpen(task.id)
      return
    }
    if (t.day === null) return
    /* Given that day as its due date, into its list's band; ⌘Z takes the
       date off again and it comes back here. */
    const due = isoOf(t.day)
    setTasks((now) => ((now ?? []).some((x) => x.id === task.id) ? now : [...(now ?? []), { ...task, due_on: null, starts_on: null }]))
    undone.current.push({ kind: 'dates', id: task.id, starts_on: null, due_on: null, then: () => setUndated((n) => (n ?? 0) + 1) })
    setUndated((n) => Math.max(0, (n ?? 1) - 1))
    void patch(task.id, { due_on: due }, { due_on: due })
  }

  /* ---------------------------------------------------------------- draw */

  const rowOf = useMemo(() => {
    const m = new Map<string, Extract<Row, { kind: 'task' }>>()
    for (const r of rows.rows) if (r.kind === 'task') m.set(r.task.id, r)
    return m
  }, [rows])

  /* Where a mark sits on the scale, in its own coordinates. */
  const xOf = (day: number) => (day - origin) * px
  const box = (m: Mark) =>
    m.kind === 'bar'
      ? { left: xOf(m.from), right: xOf(m.to) + px }
      : { left: xOf(m.on) + px / 2 - DIAMOND / 2 - 2, right: xOf(m.on) + px / 2 + DIAMOND / 2 + 2 }

  /* Each render, which is cheap: a project has tens of pairs, and the
     carried bar's own arrows follow it. */
  const arrows = (() => {
    const out: { key: string; d: string; late: boolean; lit: boolean; x0: number; x1: number; y0: number; y1: number }[] = []
    for (const p of pairs) {
      const waits = rowOf.get(p.task_id)
      const blocker = rowOf.get(p.blocked_by)
      if (!waits || !blocker) continue
      const bm = markAt(blocker.task.id, blocker.mark)
      const wm = markAt(waits.task.id, waits.mark)
      const x1 = box(bm).right
      const y1 = blocker.top + ROW / 2
      const x2 = box(wm).left
      const y2 = waits.top + ROW / 2
      out.push({
        key: `${p.blocked_by}>${p.task_id}`,
        d: arrowPath(x1, y1, x2, y2, ROW / 2),
        late: startOf(wm) < endOf(bm),
        lit: hovered === p.task_id || hovered === p.blocked_by,
        x0: Math.min(x1, x2 - 8),
        x1: Math.max(x1 + 8, x2),
        y0: Math.min(y1, y2),
        y1: Math.max(y1, y2),
      })
    }
    return out
  })()
  const sx0 = xOf(days.from)
  const sx1 = xOf(days.to + 1)
  const shownArrows = arrows.filter((a) => a.x1 >= sx0 && a.x0 <= sx1 && a.y1 >= yFrom && a.y0 <= yTo)

  const year = new Date().getFullYear()
  const monthName = (day: number) => {
    const d = new Date(day * 86_400_000)
    return d.toLocaleDateString(LOCALE, {
      month: 'long',
      timeZone: 'UTC',
      ...(d.getUTCFullYear() === year ? {} : { year: 'numeric' }),
    })
  }
  /* A week's or a month's name stays at the scale's left edge while any of
     it shows, and gives way to the next one's: "ember" was a November
     whose first day had scrolled out of sight. */
  const heldIn = (x: number, next: number, wide: number) => Math.max(x, Math.min(view.left, next - wide))
  const weekStarts = mondays(days.from, days.to)
  const monthsDrawn = monthStarts(days.from, days.to)
  const dayList: number[] = []
  for (let d = days.from; d <= days.to; d++) dayList.push(d)

  const face = (t: Task) => {
    const id = t.assignee_ids?.[0] ?? t.assignee_id
    const p = id ? people.find((x) => x.actor_id === id) : undefined
    return p ? <Avatar id={p.actor_id} name={p.name} url={p.avatar_url ?? null} size={20} on="var(--surface)" /> : null
  }

  const takingDay = taking?.day ?? null

  return (
    <div data-timeline className="-mb-6 flex min-h-0 flex-1 flex-col">
      <TimelineBar timeline={timeline} undated={undated} />
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div
          ref={scroller}
          data-timeline-scroll
          onScroll={onScroll}
          className="relative min-h-0 flex-1 overflow-auto"
          style={{ overscrollBehaviorX: 'contain', background: 'var(--surface)', borderTop: '1px solid var(--line)' }}
        >
          {ready && (
            <div className="relative" style={{ width: NAMES + scaleWidth, height: HEADER + bodyHeight }}>
              {/* The scale's head: the larger unit above, the smaller under it. */}
              <div
                className="sticky top-0 z-[3]"
                style={{ height: HEADER, background: 'var(--surface)', borderBottom: '1px solid var(--line)' }}
              >
                <div
                  className="sticky left-0 z-[1]"
                  style={{ width: NAMES, height: HEADER, background: 'var(--surface)', borderRight: '1px solid var(--line)' }}
                />
                {scale === 'weeks'
                  ? weekStarts.map((d) => (
                      <span
                        key={`w${d}`}
                        className="absolute top-1 whitespace-nowrap pl-2 text-sm font-medium text-ink-2"
                        style={{ left: NAMES + heldIn(xOf(d), xOf(d + 7), 72), lineHeight: '20px' }}
                      >
                        {writtenDay(isoOf(d))}
                      </span>
                    ))
                  : monthsDrawn.map((d) => (
                      <span
                        key={`m${d}`}
                        className="absolute top-1 whitespace-nowrap pl-2 text-sm font-medium text-ink-2"
                        style={{ left: NAMES + heldIn(xOf(d), xOf(nextMonth(d)), 128), lineHeight: '20px' }}
                      >
                        {monthName(d)}
                      </span>
                    ))}
                {scale === 'weeks'
                  ? dayList.map((d) => (
                      <span
                        key={`d${d}`}
                        className="absolute flex items-center justify-center text-xs tabular-nums"
                        style={{
                          left: NAMES + xOf(d),
                          top: 24,
                          width: px,
                          height: 20,
                          color: d === today ? 'var(--on-accent)' : isWeekend(d) ? 'var(--ink-3)' : 'var(--ink-2)',
                        }}
                      >
                        {d === today && (
                          <span className="absolute inset-x-1 inset-y-0 rounded-full" style={{ background: 'var(--accent)' }} />
                        )}
                        <span className="relative">{dateOf(d)}</span>
                      </span>
                    ))
                  : weekStarts.map((d) => (
                      <span
                        key={`n${d}`}
                        className="absolute text-xs tabular-nums text-ink-3"
                        style={{ left: NAMES + xOf(d) + 4, top: 24, lineHeight: '20px' }}
                      >
                        {dateOf(d)}
                      </span>
                    ))}
              </div>

              <div className="relative" style={{ height: bodyHeight }}>
                {/* Behind the names, down the whole height: what scrolls under
                  them goes out of sight there, rows or not. */}
                <div
                  aria-hidden
                  className="sticky left-0 z-[2]"
                  style={{ width: NAMES, height: bodyHeight, background: 'var(--surface)', borderRight: '1px solid var(--line)' }}
                />
                {/* The ground: weekends shaded, a line at each week or month,
                  today in the accent, and the day a task is carried to. */}
                <div className="pointer-events-none absolute inset-y-0" style={{ left: NAMES, width: scaleWidth }}>
                  {dayList.filter(isWeekend).map((d) => (
                    <div key={`s${d}`} className="absolute inset-y-0" style={{ left: xOf(d), width: px, background: 'var(--band)' }} />
                  ))}
                  {(scale === 'weeks' ? weekStarts : monthsDrawn).map((d) => (
                    <div key={`l${d}`} className="absolute inset-y-0" style={{ left: xOf(d), width: 1, background: 'var(--line)' }} />
                  ))}
                  {takingDay !== null && (
                    <div className="absolute inset-y-0" style={{ left: xOf(takingDay), width: px, background: 'var(--accent-soft)' }} />
                  )}
                  <div
                    data-testid="timeline-today-line"
                    className="absolute inset-y-0"
                    style={{ left: xOf(today) + px / 2 - 1, width: 2, background: 'var(--accent)' }}
                  />
                </div>

                {/* The arrows, one drawing over what is drawn. */}
                {shownArrows.length > 0 && (
                  <svg
                    data-arrows
                    aria-hidden
                    className="pointer-events-none absolute top-0 overflow-visible"
                    style={{ left: NAMES, width: 1, height: 1 }}
                  >
                    <defs>
                      {(['quiet', 'late', 'lit'] as const).map((k) => (
                        <marker
                          key={k}
                          id={`tl-head-${k}`}
                          viewBox="0 0 8 8"
                          refX="7"
                          refY="4"
                          markerWidth="8"
                          markerHeight="8"
                          markerUnits="userSpaceOnUse"
                          orient="auto"
                        >
                          <path d="M0 0L8 4L0 8Z" fill={k === 'late' ? 'var(--danger)' : k === 'lit' ? 'var(--ink-2)' : 'var(--ink-3)'} />
                        </marker>
                      ))}
                    </defs>
                    {shownArrows.map((a) => (
                      <path
                        key={a.key}
                        data-arrow={a.key}
                        data-late={a.late || undefined}
                        d={a.d}
                        fill="none"
                        strokeWidth={1.5}
                        stroke={a.late ? 'var(--danger)' : a.lit ? 'var(--ink-2)' : 'var(--ink-3)'}
                        markerEnd={`url(#tl-head-${a.late ? 'late' : a.lit ? 'lit' : 'quiet'})`}
                        style={{ opacity: hovered && !a.lit ? 0.24 : 1 }}
                      />
                    ))}
                  </svg>
                )}

                {drawn.map((r) =>
                  r.kind === 'band' ? (
                    <Band
                      key={`b${r.list.id}`}
                      list={r.list}
                      count={r.count}
                      top={r.top}
                      shut={isShut(r.list.id)}
                      onFold={() => narrow(r.list.id, !isShut(r.list.id))}
                      width={NAMES + scaleWidth}
                    />
                  ) : (
                    <div
                      key={r.task.id}
                      data-timeline-row={r.task.id}
                      className="absolute left-0"
                      style={{ top: r.top, height: ROW, width: NAMES + scaleWidth }}
                    >
                      <button
                        type="button"
                        data-timeline-name={r.task.number}
                        onClick={() => setOpen(r.task.id)}
                        className="sticky left-0 z-[2] flex h-full items-center gap-2 pr-4 pl-4 text-left mouse:hover:bg-[var(--hover)]"
                        style={{ width: NAMES, background: 'var(--surface)', borderRight: '1px solid var(--line)' }}
                      >
                        <span className="shrink-0 text-sm tabular-nums text-ink-3">
                          {projectKey}-{r.task.number}
                        </span>
                        <span
                          className="min-w-0 flex-1 truncate text-base"
                          style={{ color: r.task.completed_at ? 'var(--ink-3)' : 'var(--ink)' }}
                        >
                          {r.task.title}
                        </span>
                        {face(r.task)}
                      </button>
                      <Bar
                        task={r.task}
                        list={r.list}
                        mark={markAt(r.task.id, r.mark)}
                        x={(d) => NAMES + xOf(d)}
                        px={px}
                        today={today}
                        carried={live?.id === r.task.id}
                        held={held === r.task.id}
                        canWrite={canWrite}
                        onPointerDown={(e) => press(e, r.task, r.mark)}
                        onPointerMove={drag}
                        onPointerUp={(e) => release(e, r.task)}
                        onPointerCancel={() => letGo(false)}
                        onHover={(on) => setHovered(on ? r.task.id : null)}
                      />
                      {live?.id === r.task.id && <Said mark={live.mark} x={(d) => NAMES + xOf(d)} px={px} below={r.top < ROW} />}
                    </div>
                  ),
                )}
              </div>
            </div>
          )}
        </div>

        {/* Nothing dated yet: said once, over the scale, and nothing else. */}
        {ready && !dated && (
          <div
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1"
            style={{ paddingLeft: NAMES }}
          >
            <p className="text-base font-medium text-ink">{W.nothingDated}</p>
            <p className="text-base text-ink-3">{W.giveADate}</p>
          </div>
        )}

        {panel && (
          <NoDates
            tasks={looseShown}
            projectKey={projectKey}
            canWrite={canWrite}
            onClose={() => setPanel(false)}
            onMore={() => void readLoose(true)}
            onPointerDown={pickUp}
            onPointerMove={carryLoose}
            onPointerUp={dropLoose}
            onPointerCancel={() => {
              take.current = null
              setTaking(null)
            }}
            takingId={taking?.task.id ?? null}
          />
        )}
      </div>

      {taking && (
        <div
          ref={ghost}
          aria-hidden
          className="pointer-events-none fixed top-0 left-0 z-50 flex max-w-80 items-center gap-2 rounded-[var(--r-row)] px-3 py-2"
          style={{
            transform: `translate(${(take.current?.x0 ?? 0) + 12}px, ${(take.current?.y0 ?? 0) + 12}px)`,
            background: 'var(--card)',
            boxShadow: 'var(--card-shadow), 0 8px 24px rgb(0 0 0 / 0.12)',
          }}
        >
          <span className="truncate text-base text-ink">{taking.task.title}</span>
          {takingDay !== null && <span className="shrink-0 text-sm tabular-nums text-ink-2">{writtenDay(isoOf(takingDay))}</span>}
        </div>
      )}
    </div>
  )
}

/** A list's band: its mark, its name, how many dated tasks it holds, and
    the fold — the same fold as the board's narrowed column. */
function Band({
  list,
  count,
  top,
  shut,
  onFold,
  width,
}: {
  list: List
  count: number
  top: number
  shut: boolean
  onFold: () => void
  width: number
}) {
  return (
    <div data-band={list.id} className="absolute left-0" style={{ top, height: BAND, width, borderTop: '1px solid var(--line)' }}>
      <button
        type="button"
        aria-expanded={!shut}
        aria-label={shut ? W.unfold(list.name) : W.fold(list.name)}
        onClick={onFold}
        className="sticky left-0 z-[2] flex h-full items-center gap-2 pr-4 pl-4 text-left mouse:hover:bg-[var(--hover)]"
        style={{ width: NAMES, background: 'var(--surface)', borderRight: '1px solid var(--line)' }}
      >
        <span
          className="flex shrink-0 text-ink-3 transition-transform duration-150"
          style={{ transform: shut ? 'rotate(0deg)' : 'rotate(90deg)', transitionTimingFunction: EASE }}
        >
          <Icon name="chevR" size={16} />
        </span>
        <Dot icon={list.icon} color={list.color} />
        <span className="min-w-0 truncate text-base font-medium text-ink">{list.name}</span>
        <span className="shrink-0 text-base tabular-nums text-ink-3">{count}</span>
      </button>
    </div>
  )
}

/** A task on the scale: a bar from its start to its due date, or a diamond
    on the day it is due. */
function Bar({
  task,
  list,
  mark,
  x,
  px,
  today,
  carried,
  held,
  canWrite,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onHover,
}: {
  task: Task
  list: List
  mark: Mark
  x: (day: number) => number
  px: number
  today: number
  carried: boolean
  held: boolean
  canWrite: boolean
  onPointerDown: (e: React.PointerEvent<HTMLElement>) => void
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => void
  onPointerUp: (e: React.PointerEvent<HTMLElement>) => void
  onPointerCancel: () => void
  onHover: (on: boolean) => void
}) {
  const finished = !!task.completed_at || list.finishes
  const late = isLate(task.due_on, today, finished)
  const colour = finished ? 'var(--ink-3)' : markColor(list.icon, list.color)
  const handlers = {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    onPointerEnter: () => onHover(true),
    onPointerLeave: () => onHover(false),
  }
  const said =
    mark.kind === 'diamond'
      ? W.dueOnly(task.title, writtenDay(isoOf(mark.on)))
      : task.due_on
        ? W.span(task.title, writtenDay(isoOf(mark.from)), writtenDay(isoOf(mark.to)))
        : W.startOnly(task.title, writtenDay(isoOf(mark.from)))
  if (mark.kind === 'diamond') {
    const mid = x(mark.on) + px / 2
    return (
      <>
        <div
          data-bar={task.id}
          data-kind="diamond"
          data-carried={carried || undefined}
          data-late={late || undefined}
          role="button"
          aria-label={said}
          {...handlers}
          className="absolute flex items-center justify-center"
          style={{
            left: mid - 12,
            top: (ROW - 24) / 2,
            width: 24,
            height: 24,
            touchAction: 'none',
            cursor: canWrite ? (carried ? 'grabbing' : 'grab') : 'pointer',
            zIndex: carried ? 1 : undefined,
          }}
        >
          <span
            className="block"
            style={{
              width: DIAMOND,
              height: DIAMOND,
              borderRadius: 2,
              transform: 'rotate(45deg)',
              background: late ? 'var(--danger)' : colour,
              boxShadow: carried ? '0 4px 12px rgb(0 0 0 / 0.16)' : undefined,
            }}
          />
        </div>
        <span
          className="pointer-events-none absolute truncate text-sm"
          style={{ left: mid + 12, top: 0, lineHeight: `${ROW}px`, maxWidth: 320, color: finished ? 'var(--ink-3)' : 'var(--ink-2)' }}
        >
          {task.title}
        </span>
      </>
    )
  }
  const left = x(mark.from)
  const width = (mark.to - mark.from + 1) * px
  const inside = textWidth(task.title) + 24 <= width
  const ends = width >= 32 ? 'both' : width >= 16 ? 'end' : 'none'
  const radius = px >= 32 ? 8 : 4
  return (
    <>
      <div
        data-bar={task.id}
        data-kind="bar"
        data-carried={carried || undefined}
        data-held={held || undefined}
        data-late={late || undefined}
        data-from={isoOf(mark.from)}
        data-to={isoOf(mark.to)}
        role="button"
        aria-label={said}
        {...handlers}
        className="absolute flex items-center overflow-hidden"
        style={{
          left,
          top: (ROW - BAR) / 2,
          width,
          height: BAR,
          borderRadius: radius,
          background: `color-mix(in oklch, ${colour} ${finished ? 12 : 22}%, var(--surface))`,
          boxShadow: carried
            ? `inset 0 0 0 1px color-mix(in oklch, ${colour} 48%, transparent), 0 4px 12px rgb(0 0 0 / 0.12)`
            : `inset 0 0 0 1px color-mix(in oklch, ${colour} 32%, transparent)`,
          touchAction: 'none',
          cursor: canWrite ? (carried ? 'grabbing' : 'grab') : 'pointer',
          zIndex: carried ? 1 : undefined,
        }}
      >
        {inside && (
          <span
            className="pointer-events-none min-w-0 truncate px-3 text-sm font-medium"
            style={{ color: finished ? 'var(--ink-3)' : 'var(--ink)' }}
          >
            {task.title}
          </span>
        )}
        {/* Due and not done: its end in red. */}
        {late && (
          <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0" style={{ width: 4, background: 'var(--danger)' }} />
        )}
        {canWrite && ends === 'both' && <Grip side="start" colour={colour} />}
        {canWrite && ends !== 'none' && <Grip side="end" colour={colour} />}
      </div>
      {!inside && (
        <span
          className="pointer-events-none absolute truncate text-sm"
          style={{
            left: left + width + 8,
            top: 0,
            lineHeight: `${ROW}px`,
            maxWidth: 320,
            color: finished ? 'var(--ink-3)' : 'var(--ink-2)',
          }}
        >
          {task.title}
        </span>
      )}
    </>
  )
}

/** An end of a bar, shown as a handle under the pointer (`theme.css`). */
function Grip({ side, colour }: { side: 'start' | 'end'; colour: string }) {
  return (
    <span
      data-grip={side}
      className="absolute inset-y-0 flex w-2 items-center justify-center"
      style={{ [side === 'start' ? 'left' : 'right']: 0, cursor: 'ew-resize' }}
    >
      <span data-grip-mark className="block h-3 w-1 rounded-full" style={{ background: colour }} />
    </span>
  )
}

/** The days a carried bar would land on, over it. */
function Said({ mark, x, px, below }: { mark: Mark; x: (day: number) => number; px: number; below: boolean }) {
  const from = mark.kind === 'bar' ? mark.from : mark.on
  const to = mark.kind === 'bar' ? mark.to : mark.on
  const mid = (x(from) + x(to) + px) / 2
  return (
    <span
      data-testid="timeline-said"
      className="pointer-events-none absolute z-[5] flex h-6 items-center whitespace-nowrap rounded-[var(--r-row)] px-2 text-sm font-medium tabular-nums"
      style={{
        left: mid,
        top: below ? ROW : -4,
        transform: below ? 'translateX(-50%)' : 'translate(-50%, -100%)',
        background: 'var(--ink)',
        color: 'var(--surface)',
      }}
    >
      {spanSaid(mark)}
    </span>
  )
}

/** The tasks with no date, at the right of the scale, to be dragged onto a day. */
function NoDates({
  tasks,
  projectKey,
  canWrite,
  onClose,
  onMore,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  takingId,
}: {
  tasks: Task[]
  projectKey: string
  canWrite: boolean
  onClose: () => void
  onMore: () => void
  onPointerDown: (e: React.PointerEvent<HTMLElement>, t: Task) => void
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => void
  onPointerUp: (e: React.PointerEvent<HTMLElement>, t: Task) => void
  onPointerCancel: () => void
  takingId: string | null
}) {
  const list = useRef<HTMLDivElement | null>(null)
  /* It arrives from the side it lives on and leaves the same way. */
  const self = useRef<HTMLDivElement | null>(null)
  useLayoutEffect(() => {
    if (reduced()) return
    self.current?.animate(
      [
        { transform: 'translateX(16px)', opacity: 0 },
        { transform: 'translateX(0)', opacity: 1 },
      ],
      { duration: 200, easing: EASE },
    )
  }, [])
  return (
    <div
      ref={self}
      data-testid="timeline-no-dates-panel"
      className="absolute top-0 right-0 bottom-0 z-[6] flex flex-col"
      style={{
        width: PANEL,
        background: 'var(--surface)',
        borderLeft: '1px solid var(--line)',
        boxShadow: '-8px 0 24px rgb(0 0 0 / 0.06)',
      }}
    >
      <div className="flex h-12 shrink-0 items-center gap-2 pr-2 pl-4" style={{ borderBottom: '1px solid var(--line)' }}>
        <span className="min-w-0 flex-1 text-base font-medium text-ink">{W.noDatesTitle}</span>
        <button
          type="button"
          aria-label={W.closePanel}
          onClick={onClose}
          className="flex size-8 items-center justify-center rounded-full text-ink-3 active:scale-[0.94] mouse:hover:bg-[var(--hover)] mouse:hover:text-ink"
        >
          <Icon name="close" size={16} />
        </button>
      </div>
      {canWrite && tasks.length > 0 && <p className="shrink-0 px-4 pt-3 pb-2 text-sm text-ink-3">{W.dragOntoADay}</p>}
      <div
        ref={list}
        className="min-h-0 flex-1 overflow-y-auto pb-4"
        onScroll={(e) => {
          const el = e.currentTarget
          if (el.scrollTop + el.clientHeight > el.scrollHeight - 200) onMore()
        }}
      >
        {tasks.length === 0 && <p className="px-4 pt-4 text-base text-ink-3">{W.everyTaskDated}</p>}
        {tasks.map((t) => (
          <div
            key={t.id}
            data-loose={t.number}
            role="button"
            tabIndex={-1}
            onPointerDown={(e) => onPointerDown(e, t)}
            onPointerMove={onPointerMove}
            onPointerUp={(e) => onPointerUp(e, t)}
            onPointerCancel={onPointerCancel}
            className="mx-2 flex h-8 cursor-grab items-center gap-2 rounded-[var(--r-row)] px-2 mouse:hover:bg-[var(--hover)]"
            style={{ opacity: takingId === t.id ? 0.4 : 1 }}
          >
            <span className="shrink-0 text-sm tabular-nums text-ink-3">
              {projectKey}-{t.number}
            </span>
            <span className="min-w-0 flex-1 truncate text-base text-ink">{t.title}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
