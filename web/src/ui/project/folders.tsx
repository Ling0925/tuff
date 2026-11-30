import { useMemo, useState } from 'react'
import { Icon } from '../glyphs.jsx'
import { Dialog, Popover, notALogin } from '../kit.jsx'
import { LOCALE } from '../../data/words.js'
import { LABEL } from '../../data/tools.js'
import { DOCS as W } from '../../words/docs.js'
import { type DocRow, DRAGGED_FILE, KIND_TINT } from '../Docs.jsx'

/**
 * Folders in a project's Files.
 *
 * The tiles a kind's list and a folder's page draw their folders as, the
 * path at the head of a folder, and the two small windows: a folder's name,
 * and where to move something. All drawn from the project's folders, which
 * are held as one list (`useProjectContent`), so none of them waits on a
 * request to open.
 */

/** A folder at the top is level one; none deeper than this. */
export const DEEPEST_FOLDER = 4

const byName = (a: DocRow, b: DocRow) => a.name.localeCompare(b.name, LOCALE, { numeric: true, sensitivity: 'base' })

/** The folders from the top down to this one, itself last. */
export function pathTo(id: string | null, byId: Map<string, DocRow>): DocRow[] {
  const out: DocRow[] = []
  let at = id ? byId.get(id) : undefined
  while (at && out.length < 16) {
    out.unshift(at)
    at = at.folder_id ? byId.get(at.folder_id) : undefined
  }
  return out
}

/** How many levels a folder brings with it: itself, and its deepest folder below. */
export function levelsIn(id: string, folders: DocRow[]): number {
  const under = folders.filter((f) => f.folder_id === id)
  return (
    1 +
    under.reduce(
      (most, f) =>
        Math.max(
          most,
          levelsIn(
            f.id,
            folders.filter((x) => x.id !== id),
          ),
        ),
      0,
    )
  )
}

/** A folder and everything inside it, by id. */
function within(id: string, folders: DocRow[]): Set<string> {
  const out = new Set([id])
  let grew = true
  while (grew) {
    grew = false
    for (const f of folders)
      if (f.folder_id && out.has(f.folder_id) && !out.has(f.id)) {
        out.add(f.id)
        grew = true
      }
  }
  return out
}

/** Whether a drag carries one of Files' rows. */
const carriesRow = (e: React.DragEvent) => e.dataTransfer.types.includes(DRAGGED_FILE)

/**
 * Folders as tiles, by name — at the head of a kind's list (the top level's)
 * and of a folder's page (its own). A tile opens its folder; its menu
 * renames, moves and deletes it; a row dragged onto it is moved into it.
 */
export function FolderTiles({
  folders,
  onOpen,
  onRename,
  onMove,
  onDelete,
  mayEdit,
  mayDelete,
  onDropRow,
  onNear,
}: {
  folders: DocRow[]
  onOpen: (f: DocRow) => void
  onRename: (f: DocRow) => void
  onMove: (f: DocRow) => void
  onDelete: (f: DocRow) => void
  mayEdit: (f: DocRow) => boolean
  mayDelete: (f: DocRow) => boolean
  /** A row dropped onto a folder: its id, and the folder's. */
  onDropRow?: ((rowId: string, folderId: string) => void) | undefined
  /** The hand is on a folder: read it ahead, so it opens whole. */
  onNear?: ((id: string) => void) | undefined
}) {
  const [over, setOver] = useState<string | null>(null)
  const sorted = useMemo(() => [...folders].sort(byName), [folders])
  if (sorted.length === 0) return null
  return (
    <div role="list" aria-label={W.folders} data-folders className="grid shrink-0 grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {sorted.map((f) => {
        const pending = f.id.startsWith('pending:')
        const editable = !pending && mayEdit(f)
        const deletable = !pending && mayDelete(f)
        return (
          <div
            key={f.id}
            role="listitem"
            data-folder
            data-folder-id={f.id}
            data-row
            draggable={editable}
            onPointerEnter={() => onNear?.(f.id)}
            onPointerDown={() => onNear?.(f.id)}
            onDragStart={(e) => {
              e.dataTransfer.setData(DRAGGED_FILE, f.id)
              e.dataTransfer.effectAllowed = 'move'
            }}
            onDragOver={(e) => {
              if (!onDropRow || pending || !carriesRow(e)) return
              e.preventDefault()
              e.dataTransfer.dropEffect = 'move'
              if (over !== f.id) setOver(f.id)
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver((o) => (o === f.id ? null : o))
            }}
            onDrop={(e) => {
              const id = e.dataTransfer.getData(DRAGGED_FILE)
              setOver(null)
              if (!onDropRow || !id || id === f.id) return
              e.preventDefault()
              onDropRow(id, f.id)
            }}
            onClick={(e) => {
              if (pending || (e.target as Element).closest('button:not([data-open-folder]),a,input')) return
              onOpen(f)
            }}
            className="group relative flex h-12 min-w-0 cursor-pointer items-center gap-3 pr-1 pl-3"
            style={{
              background: 'var(--panel)',
              borderRadius: 'var(--r-card)',
              /* Lit where it will take the drop, without moving anything. */
              boxShadow: over === f.id ? 'inset 0 0 0 2px var(--accent)' : undefined,
            }}
          >
            <Icon name="folder" size={20} className="shrink-0" style={{ color: KIND_TINT.folder }} />
            <button data-open-folder disabled={pending} className="min-w-0 flex-1 truncate text-left text-base text-ink">
              {f.name}
            </button>
            {(editable || deletable) && (
              <span className="flex size-8 shrink-0 items-center justify-center" onClick={(e) => e.stopPropagation()}>
                <Popover
                  shape="bare"
                  width={232}
                  align="right"
                  sheet={false}
                  testId="folder-menu"
                  said={W.moreFor(f.name)}
                  label={
                    <span className="flex size-8 items-center justify-center rounded-full text-ink-3 opacity-0 mouse:hover:bg-[var(--hover)] on-group-hover:opacity-100 group-focus-within:opacity-100 in-[[aria-expanded=true]]:opacity-100 max-[1023px]:opacity-100">
                      <Icon name="ellipsis" size={16} />
                    </span>
                  }
                >
                  {(close) => (
                    <div role="menu" data-menu className="py-1">
                      {editable &&
                        (
                          [
                            ['rename-folder', 'compose', W.rename, onRename],
                            ['move-folder', 'folder', W.moveTo, onMove],
                          ] as const
                        ).map(([testId, icon, said, act]) => (
                          <button
                            key={testId}
                            role="menuitem"
                            data-row
                            data-testid={testId}
                            onClick={() => {
                              close()
                              act(f)
                            }}
                            className="flex w-full items-center gap-3 px-3 text-left text-base text-ink"
                            style={{ height: 'var(--row-h)' }}
                          >
                            <Icon name={icon} size={16} />
                            {said}
                          </button>
                        ))}
                      {deletable && (
                        <button
                          role="menuitem"
                          data-row
                          data-testid="delete-folder"
                          onClick={() => {
                            close()
                            onDelete(f)
                          }}
                          className="flex w-full items-center gap-3 px-3 text-left text-base text-danger"
                          style={{ height: 'var(--row-h)' }}
                        >
                          <Icon name="trash" size={16} />
                          {W.deleteFolder}
                        </button>
                      )}
                    </div>
                  )}
                </Popover>
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}

/**
 * Where a folder is: Files, and the folders down to this one, each a way
 * back up — and a place to drop a row, which moves it there.
 */
export function FolderPath({
  path,
  onTop,
  onOpen,
  onDropRow,
}: {
  /** From the top down to the open folder, itself last. */
  path: { id: string; name: string }[]
  onTop: () => void
  onOpen: (id: string) => void
  onDropRow?: ((rowId: string, folderId: string | null) => void) | undefined
}) {
  const [over, setOver] = useState<string | null>(null)
  const crumb = (key: string, target: string | null, label: string, go: () => void) => (
    <button
      data-crumb={target ?? 'top'}
      onClick={go}
      onDragOver={(e) => {
        if (!onDropRow || !carriesRow(e)) return
        e.preventDefault()
        if (over !== key) setOver(key)
      }}
      onDragLeave={() => setOver((o) => (o === key ? null : o))}
      onDrop={(e) => {
        const id = e.dataTransfer.getData(DRAGGED_FILE)
        setOver(null)
        if (!onDropRow || !id || id === target) return
        e.preventDefault()
        onDropRow(id, target)
      }}
      className="flex h-8 min-w-0 shrink items-center truncate rounded-full px-2 text-ink-2 mouse:hover:bg-[var(--hover)]"
      style={{ boxShadow: over === key ? 'inset 0 0 0 2px var(--accent)' : undefined }}
    >
      <span className="truncate">{label}</span>
    </button>
  )
  const here = path[path.length - 1]
  return (
    <nav aria-label={W.whereItIs} data-testid="folder-path" className="-ml-2 flex h-8 min-w-0 shrink-0 items-center gap-1 text-base">
      {crumb('top', null, LABEL.files ?? '', onTop)}
      {path.slice(0, -1).map((f) => (
        <span key={f.id} className="flex min-w-0 shrink items-center gap-1">
          <span aria-hidden className="text-ink-3">
            ›
          </span>
          {crumb(f.id, f.id, f.name, () => onOpen(f.id))}
        </span>
      ))}
      {here && (
        <span className="flex min-w-0 shrink-0 items-center gap-1">
          <span aria-hidden className="text-ink-3">
            ›
          </span>
          <span data-crumb-here aria-current="page" className="flex min-w-0 items-center gap-2 truncate px-2 font-medium text-ink">
            <Icon name="folder" size={16} className="shrink-0" style={{ color: KIND_TINT.folder }} />
            <span className="truncate">{here.name}</span>
          </span>
        </span>
      )}
    </nav>
  )
}

/** A folder's name, asked for a new one or a new name. */
export function FolderNameDialog({
  title,
  initial,
  action,
  onClose,
  onDone,
}: {
  title: string
  initial: string
  action: string
  onClose: () => void
  onDone: (name: string) => void
}) {
  const [name, setName] = useState(initial)
  const go = () => {
    onDone(name.trim() || W.untitledFolder)
    onClose()
  }
  return (
    <Dialog
      title={title}
      testId="folder-name"
      onClose={onClose}
      footer={
        <div className="flex flex-1 items-center justify-end gap-2">
          <button onClick={onClose} className="h-8 px-3 text-base font-medium text-ink-2">
            {W.cancel}
          </button>
          <button
            data-testid="folder-name-done"
            onClick={go}
            className="flex h-8 items-center rounded-full px-4 text-base font-medium bg-accent text-on-accent"
          >
            {action}
          </button>
        </div>
      }
    >
      <label className="flex flex-col gap-1 px-4 pt-2 pb-4">
        <span className="text-sm text-ink-3">{W.folderName}</span>
        <input
          {...notALogin}
          autoFocus
          data-testid="folder-name-field"
          value={name}
          maxLength={300}
          placeholder={W.untitledFolder}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && go()}
          className="h-10 rounded-[var(--r-row)] px-3 text-base outline-none bg-sunken text-ink"
        />
      </label>
    </Dialog>
  )
}

/**
 * Where to move a row: the project's folders by their path, narrowed by a
 * field, with the top level first. Its list has a height of its own, so the
 * window is drawn whole and does not change size as the field narrows it.
 * Not offered: where it is already, a folder itself and anything inside it,
 * and a folder that would take a moved folder past the fourth level.
 */
export function MoveDialog({
  row,
  folders,
  onClose,
  onMove,
}: {
  row: DocRow
  folders: DocRow[]
  onClose: () => void
  onMove: (to: string | null) => void
}) {
  const [words, setWords] = useState('')
  const standing = folders.filter((f) => !f.id.startsWith('pending:'))
  const byId = new Map(standing.map((f) => [f.id, f]))
  const banned = row.kind === 'folder' ? within(row.id, standing) : new Set<string>()
  const brings = row.kind === 'folder' ? levelsIn(row.id, standing) : 0
  const entries = standing
    .map((f) => {
      const path = pathTo(f.id, byId)
      return { f, names: path.map((p) => p.name), depth: path.length }
    })
    .sort((a, b) => a.names.join('\u0000').localeCompare(b.names.join('\u0000'), LOCALE, { numeric: true, sensitivity: 'base' }))
  const w = words.trim().toLowerCase()
  const shown = w ? entries.filter((e) => e.names.join(' / ').toLowerCase().includes(w)) : entries
  const go = (to: string | null) => {
    onMove(to)
    onClose()
  }
  const entry = (key: string, to: string | null, names: string[], off: boolean) => (
    <button
      key={key}
      role="menuitem"
      data-row
      data-testid="move-target"
      data-folder-id={to ?? 'top'}
      disabled={off}
      onClick={() => go(to)}
      className="flex w-full shrink-0 items-center gap-3 px-4 text-left text-base disabled:opacity-40"
      style={{ height: 'var(--row-h)' }}
    >
      <Icon name={to ? 'folder' : 'doc'} size={16} className="shrink-0" style={{ color: to ? KIND_TINT.folder : 'var(--ink-3)' }} />
      <span className="min-w-0 flex-1 truncate">
        {names.slice(0, -1).map((n, i) => (
          <span key={i} className="text-ink-3">{`${n} / `}</span>
        ))}
        <span className="text-ink">{names[names.length - 1]}</span>
      </span>
    </button>
  )
  return (
    <Dialog
      title={W.moveName(row.name)}
      testId="move-file"
      onClose={onClose}
      footer={
        <div className="flex flex-1 items-center justify-end gap-2">
          <button onClick={onClose} className="h-8 px-3 text-base font-medium text-ink-2">
            {W.cancel}
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-2 pt-2 pb-2">
        <div className="px-4">
          <input
            {...notALogin}
            autoFocus
            data-testid="move-find"
            value={words}
            placeholder={W.findFolder}
            onChange={(e) => setWords(e.target.value)}
            className="h-10 w-full rounded-[var(--r-row)] px-3 text-base outline-none bg-sunken text-ink"
          />
        </div>
        {/* A height of its own, so narrowing never resizes the window. */}
        <div role="menu" className="flex h-72 flex-col overflow-y-auto">
          {!w && entry('top', null, [`${LABEL.files ?? ''} · ${W.topLevel}`], (row.folder_id ?? null) === null)}
          {shown.map((e) =>
            entry(e.f.id, e.f.id, e.names, banned.has(e.f.id) || e.f.id === row.folder_id || e.depth + brings > DEEPEST_FOLDER),
          )}
          {w && shown.length === 0 && <p className="px-4 py-2 text-base text-ink-3">{W.noFolderMatches}</p>}
        </div>
      </div>
    </Dialog>
  )
}
