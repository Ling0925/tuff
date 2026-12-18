import { useCallback, useEffect, useRef, useState } from 'react'
import type { PublicBoard as Board, PublicBoardCard as Card, PublicBoardPage, PublicBoardTask } from '@tracker/shared-schema'
import { wearBrand } from '../data/brand.js'
import { seedLinks } from '../data/files.js'
import { shortDay } from '../data/words.js'
import { PUBLIC_BOARD as W } from '../words/publicBoard.js'
import { Doc } from './Doc.jsx'
import { Icon } from './glyphs.jsx'
import { Looks, MadeBy } from './PublicDoc.jsx'
import { Avatar } from './kit/avatar.jsx'
import { LabelChip } from './kit/labels.jsx'
import { Button, Dialog, SecretInput } from './kit.jsx'

/**
 * A project's board anybody can see by its link.
 *
 * Its columns and cards, and a card's window over them, and nothing that
 * writes: no menu, no drag, no field but the password's. Read again when
 * the tab comes back into view and every minute while it is in view, so a
 * board kept open on a wall is at most a minute behind. No session: the
 * password, when there is one, leaves a grant for this link alone, kept by
 * the browser where this page cannot read it.
 */

const LIVE_EVERY = 60_000

type State =
  | { at: 'loading' }
  | { at: 'missing' }
  | { at: 'locked' }
  | { at: 'trouble' }
  | { at: 'board'; board: Board; more: Record<string, { tasks: Card[]; next: string | null }> }

const day = (s: string) => shortDay(new Date(`${s}T12:00:00`))

export function PublicBoard({ token }: { token: string }) {
  const base = `/api/public/boards/${encodeURIComponent(token)}`
  const [state, setState] = useState<State>({ at: 'loading' })
  const [open, setOpen] = useState<PublicBoardTask | null>(null)
  const [gone, setGone] = useState(false)
  /* A card's window, read ahead on the pointer's way to it and kept, so it
     opens whole on the press. */
  const read = useRef(new Map<number, Promise<PublicBoardTask | null>>())

  const load = useCallback(async () => {
    try {
      const r = await fetch(base, { headers: { 'x-api-version': '1' } })
      if (r.status === 401) return setState({ at: 'locked' })
      if (r.status === 404) return setState({ at: 'missing' })
      if (!r.ok) return setState((s) => (s.at === 'board' ? s : { at: 'trouble' }))
      const board = (await r.json()) as Board
      read.current.clear()
      /* What Show more brought stays, less what the first pages hold now —
         a minute's read does not take back what somebody asked to see. */
      setState((s) => {
        const first = new Set(board.tasks.map((t) => t.number))
        const more: Record<string, { tasks: Card[]; next: string | null }> = {}
        if (s.at === 'board') {
          for (const l of board.lists) {
            const had = s.more[l.id]
            if (had) more[l.id] = { tasks: had.tasks.filter((t) => !first.has(t.number)), next: had.next }
          }
        }
        return { at: 'board', board, more }
      })
    } catch {
      setState((s) => (s.at === 'board' ? s : { at: 'trouble' }))
    }
  }, [base])

  useEffect(() => {
    void load()
    const again = () => {
      if (document.visibilityState === 'visible') void load()
    }
    const every = setInterval(again, LIVE_EVERY)
    document.addEventListener('visibilitychange', again)
    window.addEventListener('focus', again)
    return () => {
      clearInterval(every)
      document.removeEventListener('visibilitychange', again)
      window.removeEventListener('focus', again)
    }
  }, [load])

  const board = state.at === 'board' ? state.board : null
  useEffect(() => {
    document.title = board
      ? `${board.name} — ${board.brand?.name ?? 'Tuff'}`
      : state.at === 'missing'
        ? W.notSharedTitle
        : state.at === 'locked'
          ? W.lockedTitle
          : 'Tuff'
    wearBrand(board?.brand ?? null)
  }, [board, state.at])

  const task = (number: number) => {
    let got = read.current.get(number)
    if (!got) {
      got = fetch(`${base}/tasks/${number}`, { headers: { 'x-api-version': '1' } })
        .then(async (r) => {
          if (r.status === 401) {
            setState({ at: 'locked' })
            return null
          }
          if (!r.ok) return null
          const t = (await r.json()) as PublicBoardTask
          seedLinks(t.pictures)
          return t
        })
        .catch(() => null)
      read.current.set(number, got)
      /* Read once for the press it was read ahead of; the next opening reads again. */
      void got.then(() => setTimeout(() => read.current.delete(number), 30_000))
    }
    return got
  }
  const press = async (number: number) => {
    const t = await task(number)
    read.current.delete(number)
    if (t) setOpen(t)
    else setGone(true)
  }

  const more = async (listId: string, cursor: string) => {
    const r = await fetch(`${base}?list=${encodeURIComponent(listId)}&cursor=${encodeURIComponent(cursor)}`, {
      headers: { 'x-api-version': '1' },
    }).catch(() => null)
    if (!r?.ok) return
    const page = (await r.json()) as PublicBoardPage
    setState((s) => {
      if (s.at !== 'board') return s
      const had = s.more[listId]?.tasks ?? []
      return { ...s, more: { ...s.more, [listId]: { tasks: [...had, ...page.tasks], next: page.next_cursor } } }
    })
  }

  return (
    <div data-public-board data-page className="flex min-h-screen flex-col bg-surface text-ink">
      {state.at === 'locked' ? (
        <Unlock base={base} onOpen={() => void load()} />
      ) : state.at === 'missing' || state.at === 'trouble' ? (
        <main className="mx-auto flex max-w-[720px] flex-col gap-3 px-4 pt-32 text-center">
          <h1 className="text-title font-semibold">{state.at === 'missing' ? W.notShared : W.couldntLoad}</h1>
          {state.at === 'missing' && <p className="text-md text-ink-2">{W.notSharedBody}</p>}
        </main>
      ) : board ? (
        <main className="flex min-h-0 flex-1 flex-col pt-8">
          <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-4 pb-6 sm:px-8">
            <h1 className="text-display leading-[1.15] font-semibold" style={{ letterSpacing: '-0.02em' }}>
              {board.name}
            </h1>
            <span className="text-sm text-ink-3">{W.viewOnly}</span>
          </header>
          <div data-public-columns className="flex min-h-0 flex-1 items-start gap-4 overflow-x-auto px-4 pb-8 sm:px-8">
            {board.lists.map((l) => {
              const first = board.tasks.filter((t) => t.list_id === l.id)
              const extra = state.at === 'board' ? state.more[l.id] : undefined
              const cards = [...first, ...(extra?.tasks ?? [])]
              const next = extra ? extra.next : l.next_cursor
              return (
                <section
                  key={l.id}
                  data-public-column={l.name}
                  aria-label={l.name}
                  className="flex w-[272px] shrink-0 flex-col gap-2 rounded-[var(--r-card)] p-2 bg-sunken"
                >
                  <h2 className="flex items-center gap-2 px-2 pt-1 text-base font-medium">
                    <span className="min-w-px flex-1 truncate">{l.name}</span>
                    <span className="text-sm text-ink-3 tabular-nums">{l.total}</span>
                  </h2>
                  {cards.length === 0 && <p className="px-2 pb-2 text-sm text-ink-3">{W.noTasks}</p>}
                  {cards.map((c) => (
                    <CardFace key={c.number} card={c} onAhead={() => void task(c.number)} onOpen={() => void press(c.number)} />
                  ))}
                  {next && (
                    <button
                      type="button"
                      data-public-more
                      onClick={() => void more(l.id, next)}
                      className="h-8 rounded-[var(--r-tile)] px-2 text-left text-sm text-ink-2"
                    >
                      {W.showMore}
                    </button>
                  )}
                </section>
              )
            })}
          </div>
        </main>
      ) : (
        <main className="flex-1" />
      )}
      <footer className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 pt-6 pb-8 text-sm text-ink-3 sm:px-8">
        <span className="ml-auto flex items-center gap-4">
          <Looks />
          <MadeBy known={state.at !== 'loading'} brand={board?.brand} />
        </span>
      </footer>
      {open && <TaskWindow task={open} onClose={() => setOpen(null)} />}
      {gone && (
        <Dialog
          title={W.taskGone}
          testId="public-board-gone"
          onClose={() => setGone(false)}
          footer={<Button onClick={() => setGone(false)}>{W.close}</Button>}
        >
          {null}
        </Dialog>
      )}
    </div>
  )
}

function People({ people, size = 20 }: { people: Card['assignees']; size?: number }) {
  return (
    <span className="flex items-center -space-x-1">
      {people.slice(0, 4).map((p) => (
        <span key={`${p.name}.${p.avatar_url}`} title={p.name} className="rounded-full" style={{ boxShadow: '0 0 0 2px var(--surface)' }}>
          <Avatar name={p.name} url={p.avatar_url} size={size} />
        </span>
      ))}
    </span>
  )
}

function CardFace({ card, onAhead, onOpen }: { card: Card; onAhead: () => void; onOpen: () => void }) {
  const done = Boolean(card.completed_at)
  return (
    <button
      type="button"
      data-public-card={card.number}
      onPointerEnter={onAhead}
      onFocus={onAhead}
      onClick={onOpen}
      className="flex w-full flex-col gap-2 rounded-[var(--r-tile)] p-3 text-left bg-surface transition-transform active:scale-[0.99]"
      style={{ boxShadow: '0 0 0 1px var(--line)' }}
    >
      <span className={`text-base ${done ? 'text-ink-3 line-through' : 'text-ink'}`}>{card.title}</span>
      {card.labels.length > 0 && (
        <span className="flex flex-wrap gap-1">
          {card.labels.map((l) => (
            <LabelChip key={l.name} label={{ ...l, id: l.name }} />
          ))}
        </span>
      )}
      {(card.due_on || card.steps > 0 || card.assignees.length > 0) && (
        <span className="flex items-center gap-3 text-sm text-ink-3">
          {card.due_on && <span>{W.due(day(card.due_on))}</span>}
          {card.steps > 0 && (
            <span aria-label={W.stepsDone(card.steps_done, card.steps)} className="tabular-nums">
              {card.steps_done}/{card.steps}
            </span>
          )}
          <span className="ml-auto">
            <People people={card.assignees} />
          </span>
        </span>
      )}
    </button>
  )
}

/** One of the window's rows: what it is, and what the card says. */
function Fact({ said, children }: { said: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-[32px] items-center gap-4">
      <dt className="w-24 shrink-0 text-sm text-ink-3">{said}</dt>
      <dd className="flex min-w-px flex-1 flex-wrap items-center gap-x-4 gap-y-2 text-base text-ink">{children}</dd>
    </div>
  )
}

/**
 * A card's window: read like the card it opens — the list it is in at the
 * head, the title as the window's heading, its dates, people and labels as
 * rows, then its description and its steps. The window that grows with
 * what it holds, to the height of the screen, the rest scrolling in it.
 */
function TaskWindow({ task, onClose }: { task: PublicBoardTask; onClose: () => void }) {
  const t = task.task
  return (
    <Dialog
      title={t.title}
      testId="public-board-task"
      head={
        <span data-public-task-list className="truncate text-ink-2" style={{ letterSpacing: 'var(--track-body)' }}>
          {t.completed_at ? `${t.list_name} · ${W.done}` : t.list_name}
        </span>
      }
      onClose={onClose}
      footer={<Button onClick={onClose}>{W.close}</Button>}
    >
      <div className="flex flex-col gap-6 px-4 pt-2 pb-6">
        <h2
          className={`text-xl leading-[1.3] font-semibold ${t.completed_at ? 'text-ink-3' : 'text-ink'}`}
          style={{ letterSpacing: '-0.01em' }}
        >
          {t.title}
        </h2>
        {(t.due_on || t.assignees.length > 0 || t.labels.length > 0) && (
          <dl className="flex flex-col gap-1">
            {t.due_on && <Fact said={W.dueLabel}>{day(t.due_on)}</Fact>}
            {t.assignees.length > 0 && (
              <Fact said={W.assignees}>
                {t.assignees.map((p) => (
                  <span key={`${p.name}.${p.avatar_url}`} className="flex items-center gap-2">
                    <Avatar name={p.name} url={p.avatar_url} size={20} />
                    {p.name}
                  </span>
                ))}
              </Fact>
            )}
            {t.labels.length > 0 && (
              <Fact said={W.labels}>
                <span className="flex flex-wrap gap-1">
                  {t.labels.map((l) => (
                    <LabelChip key={l.name} label={{ ...l, id: l.name }} />
                  ))}
                </span>
              </Fact>
            )}
          </dl>
        )}
        {t.body != null && (
          <div className="reads">
            <Doc body={t.body} />
          </div>
        )}
        {t.steps.length > 0 && (
          <section className="flex flex-col gap-2">
            <h3 className="text-sm font-medium text-ink-3">{W.steps}</h3>
            <ul className="flex flex-col gap-2">
              {t.steps.map((s, i) => (
                <li key={`${i}.${s.title}`} data-public-step={s.done ? 'done' : 'open'} className="flex items-start gap-2 text-base">
                  <span
                    aria-hidden
                    className="mt-1 flex size-4 shrink-0 items-center justify-center rounded-full"
                    style={
                      s.done ? { background: 'var(--accent)', color: 'var(--on-accent)' } : { boxShadow: 'inset 0 0 0 1px var(--ink-3)' }
                    }
                  >
                    {s.done && <Icon name="check" size={12} />}
                  </span>
                  <span className={s.done ? 'text-ink-3 line-through' : 'text-ink'}>{s.title}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Dialog>
  )
}

/**
 * The password, asked before anything of the board is read: the page says
 * nothing of the project behind it.
 */
function Unlock({ base, onOpen }: { base: string; onOpen: () => void }) {
  const [password, setPassword] = useState('')
  const [said, setSaid] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!password || busy) return
    setBusy(true)
    setSaid(null)
    try {
      const r = await fetch(`${base}/unlock`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-version': '1' },
        body: JSON.stringify({ password }),
      })
      if (r.ok) return onOpen()
      setSaid(r.status === 429 ? W.tooMany : r.status === 403 ? W.wrongPassword : W.couldntLoad)
    } catch {
      setSaid(W.couldntLoad)
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="mx-auto flex w-full max-w-[360px] flex-1 flex-col gap-4 px-4 pt-32">
      <h1 className="text-title font-semibold">{W.locked}</h1>
      <p className="text-md text-ink-2">{W.lockedBody}</p>
      <form data-public-unlock onSubmit={(e) => void send(e)} className="flex flex-col gap-3">
        <SecretInput
          aria-label={W.password}
          placeholder={W.password}
          data-testid="public-board-password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="h-10 rounded-[var(--r-field)] px-3 text-base outline-none placeholder:text-[var(--ink-3)]"
          style={{ background: 'var(--sunken)', color: 'var(--ink)' }}
        />
        {/* Its line is always there, so a word about the password moves nothing. */}
        <span data-testid="public-board-said" className="min-h-[20px] text-sm text-danger">
          {said}
        </span>
        <span>
          <Button tone="primary" type="submit" disabled={!password || busy} data-testid="public-board-unlock">
            {W.unlock}
          </Button>
        </span>
      </form>
    </main>
  )
}
