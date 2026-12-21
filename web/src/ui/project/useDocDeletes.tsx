import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../../data/api.js'
import { isKey } from '../../data/keys.js'
import { dropUndo, useUndoOffer } from '../../data/undo.js'
import { forgetShownIn, readShownIn, type ShownIn, type ShownPlace } from '../../data/shownIn.js'
import { DOCS as W } from '../../words/docs.js'
import { UndoBar } from '../UndoToast.jsx'
import { Dialog } from '../kit.jsx'
import { Icon, type IconName } from '../glyphs.jsx'
import { type FileRow } from '../Project.jsx'

/** What is deleted: a row, and whether it is an upload — the only kind a body shows. */
export type Deleting = { id: string; name: string; kind?: string; upload?: boolean }

/**
 * Deleting a row in Docs, and taking it back.
 *
 * What the tasks have, for the other list: the row goes at once, a toast at
 * the foot offers it back for thirty seconds, and ⌘Z takes back the last
 * one while Docs is open. No question first, for the tasks' reason: a
 * dialog on every delete is a press everybody learns to click through, and
 * the slip it guards against is better answered by Undo.
 *
 * Held by the project rather than by the list, so a document deleted from
 * its own screen is offered back on the list it returns to.
 *
 * One exception asks first: an upload a document, task or announcement
 * shows — a screenshot in a guide — names where, and says it goes to
 * Recently Deleted, before it goes. The places are the server's, those the
 * reader may read; shown nowhere they can read, it goes at once as before.
 */
export function useDocDeletes({
  setFiles,
  load,
  active,
}: {
  setFiles: (f: (had: FileRow[] | null) => FileRow[] | null) => void
  load: () => Promise<void> | void
  /** Docs is the screen: ⌘Z is the tasks' own elsewhere. */
  active: boolean
}) {
  const [undo, setUndo] = useState<{ id: string; said: string } | null>(null)
  /* Deletes, newest last, for ⌘Z. */
  const done = useRef<string[]>([])
  /*
   * A restore waits for its delete, as a task's does: a quick Undo sent
   * ahead of the delete found nothing deleted, and the delete then landed.
   */
  const deleting = useRef(new Map<string, Promise<unknown>>())

  const gone = useCallback(
    (f: Deleting) => {
      /* Once: a second press while the first is on its way — a double
         click on Delete — sends no second request and offers no second
         Undo. */
      if (deleting.current.has(f.id)) return
      setFiles((had) => had && had.filter((x) => x.id !== f.id))
      setUndo({ id: f.id, said: W.deleted(f.name) })
      /* The newest delete is the one offered back — `data/undo.ts`. */
      dropUndo()
      done.current.push(f.id)
      const p = api(`/files/${f.id}`, { method: 'DELETE' }).catch(() => null)
      deleting.current.set(f.id, p)
      /* Read again either way: a refusal puts the row back. */
      void p.finally(() => {
        if (deleting.current.get(f.id) === p) deleting.current.delete(f.id)
        void load()
      })
    },
    [setFiles, load],
  )

  /* The window that asks, with where the file is shown; `then` runs just
     before it goes — a file's own screen closes to its list. */
  const [asking, setAsking] = useState<{ f: Deleting; shown: ShownIn; then?: (() => void) | undefined } | null>(null)
  /* Files whose press is waiting on where they are shown: nothing is on
     the screen for that moment, so a second press then is let go rather
     than asking, or deleting, twice. */
  const waiting = useRef(new Set<string>())
  const remove = useCallback(
    async (f: Deleting, how: { then?: () => void } = {}) => {
      if (waiting.current.has(f.id) || deleting.current.has(f.id)) return
      const upload = f.upload ?? f.kind === 'upload'
      waiting.current.add(f.id)
      try {
        /* Asked of the server, read ahead while the hand was on the press;
           an answer that does not come is no reason to keep a file. */
        const shown = upload ? await readShownIn(f.id).catch(() => null) : null
        forgetShownIn(f.id)
        if (shown && shown.places.length > 0) return setAsking({ f, shown, then: how.then })
        how.then?.()
        gone(f)
      } finally {
        waiting.current.delete(f.id)
      }
    },
    [gone],
  )

  const back = useCallback(
    async (id: string) => {
      setUndo((u) => (u?.id === id ? null : u))
      done.current = done.current.filter((x) => x !== id)
      await deleting.current.get(id)
      await api(`/files/${id}/restore`, { method: 'POST' }).catch(() => null)
      await load()
    },
    [load],
  )

  /* ⌘Z, by the key and not the letter; never while typing or under a dialog. */
  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (!isKey(e, 'z') || !(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey) return
      const el = e.target as HTMLElement | null
      if (el?.isContentEditable) return
      if (el && ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) return
      if (document.querySelector('[role="dialog"]')) return
      const last = done.current.at(-1)
      if (!last) return
      e.preventDefault()
      void back(last)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, back])

  /* A newer delete elsewhere — a comment's — holds the foot until it goes. */
  const elsewhere = useUndoOffer()
  const toast = (
    <UndoBar
      offer={active && undo && !elsewhere ? { key: undo.id, said: undo.said } : null}
      onUndo={() => undo && void back(undo.id)}
      onGone={() => setUndo(null)}
    />
  )

  const ask = asking && (
    <Dialog
      title={W.deleteAsk(asking.f.name)}
      testId="delete-shown-file"
      onClose={() => setAsking(null)}
      footer={
        <div className="flex flex-1 items-center justify-end gap-2">
          <button onClick={() => setAsking(null)} className="h-8 px-3 text-base font-medium text-ink-2">
            {W.cancel}
          </button>
          <button
            data-testid="delete-shown-confirm"
            onClick={() => {
              const was = asking
              setAsking(null)
              if (deleting.current.has(was.f.id)) return
              was.then?.()
              gone(was.f)
            }}
            className="flex h-8 items-center rounded-full bg-danger px-4 text-base font-medium text-white"
          >
            {W.delete}
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-2 px-4 pt-2 pb-4 text-base text-ink-2">
        <p>{W.shownIn}</p>
        <ul data-testid="shown-in" className="flex flex-col gap-1">
          {asking.shown.places.map((x) => (
            <li key={x.id} data-shown-in={x.type} className="flex min-w-0 items-center gap-2 text-ink">
              <Icon name={PLACE_ICON[x.type]} size={16} className="shrink-0 text-ink-3" />
              <span className="min-w-0 truncate">{named(x)}</span>
            </li>
          ))}
        </ul>
        {asking.shown.more && <p>{W.shownMore}</p>}
        <p>{W.shownBack}</p>
      </div>
    </Dialog>
  )

  return {
    remove,
    toast: (
      <>
        {toast}
        {ask}
      </>
    ),
  } as const
}

const PLACE_ICON: Record<ShownPlace['type'], IconName> = { file: 'doc', task: 'tasks', post: 'megaphone' }
/** A place as its own screen names it: a task by its handle and title. */
const named = (x: ShownPlace) => (x.type === 'task' && x.key && x.number ? `${x.key}-${x.number} ${x.title}` : x.title)
