import { useState, useEffect, useRef } from 'react'
import { ToolbarSlot } from '../kit.jsx'
import { setPlace } from '../../data/title.js'
import { pictureKey, wearPlaceMark } from '../../data/tabMark.js'
import type { Marked } from '../icons.jsx'
import type { WorkspaceLook } from '../WorkspaceMark.jsx'

/**
 * A room opened from the column: a bar across the whole sheet for its name,
 * its people and its controls — the bar an open task has — and the room
 * under it. `docs/specs/room-people.md`.
 */
export function RoomBar({ children }: { children: React.ReactNode }) {
  const [bar, setBar] = useState<HTMLElement | null>(null)
  return (
    <div className="flex h-full flex-col">
      <div ref={setBar} data-room-bar className="flex shrink-0 items-center gap-2 border-b p-2" style={{ borderColor: 'var(--line)' }} />
      {/* Slack's margins on a narrow window: the room runs nearly to the
          edges, because a sentence is the thing being read and every pixel
          of frame comes out of its line. Little under the line to write on:
          the typing slot below it is already twenty of air. */}
      <div className="min-h-0 flex-1 px-6 pb-1 max-md:px-2 max-md:pb-2">
        <ToolbarSlot value={bar}>{children}</ToolbarSlot>
      </div>
    </div>
  )
}

/* Its own component so its effect has a fixed place among the hooks: the
   shell computes the title after it knows who is signed in, which is after
   the returns that hooks may not follow. */
export function WindowTitle({ title }: { title: string }) {
  useEffect(() => setPlace(title), [title])
  return null
}

/** The theme the page is drawn in now, which the marks' colours follow. */
function useThemeName(): string {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? 'light')
  useEffect(() => {
    const seen = new MutationObserver(() => setTheme(document.documentElement.dataset.theme ?? 'light'))
    seen.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => seen.disconnect()
  }, [])
  return theme
}

/*
 * The tab's icon: the open project's mark, or the workspace's anywhere
 * else — `docs/specs/window-title.md`, "The icon". Beside the title, and
 * for the same reason: one place that knows where the window is. Asked
 * again only when what the mark looks like changes, or the theme its
 * colours come from.
 */
export function TabMark({ project, workspace }: { project: Marked | null; workspace: WorkspaceLook }) {
  const theme = useThemeName()
  const latest = useRef({ project, workspace })
  latest.current = { project, workspace }
  const picture = (url: string | null | undefined) => (url ? pictureKey(url) : null)
  const look = project
    ? ['project', project.id, picture(project.icon_url), project.mark_icon, project.mark_tint]
    : ['workspace', workspace.id, workspace.name.trim()[0], picture(workspace.icon_url), workspace.mark_icon, workspace.mark_tint]
  const key = JSON.stringify([...look, theme])
  // biome-ignore lint/correctness/useExhaustiveDependencies: the key is what the mark looks like; the rows behind it are new objects on every load
  useEffect(() => {
    const now = latest.current
    wearPlaceMark(now.project ? { project: now.project } : { workspace: now.workspace })
  }, [key])
  useEffect(() => () => wearPlaceMark(null), [])
  return null
}
