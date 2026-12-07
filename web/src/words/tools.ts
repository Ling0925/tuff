import type { Tool } from '@tracker/shared-schema'
import { say, todoPt } from '../data/words.js'

/**
 * What the four tools are called, and the two tabs that are not tools.
 *
 * The one place a tool is named. The database stores `tool_kind` —
 * `posts, tasks, files, messages` — and nobody reads those words: the tabs,
 * the switches in the project's settings, the dialog that makes a project,
 * the phone's tab menu, the activity filter, the palette and the window's
 * title all read them from here, through `LABEL` in `data/tools.ts`. Two
 * lists is how a tool gets renamed on its tab and keeps its old name on the
 * switch that turns it off.
 *
 * Keyed by the schema's own `Tool`, so a fifth kind there is a build that
 * fails here rather than a raw word on a screen.
 */
export const TOOLS: Record<Tool | 'calendar' | 'activity' | 'settings', string> = say({
  tasks: ['Tasks', 'Tâches', todoPt('Tasks')],
  /* The work seen by date, a tab after Tasks. */
  calendar: ['Calendar', 'Calendrier', todoPt('Calendar')],
  posts: ['Announcements', 'Annonces', todoPt('Announcements')],
  messages: ['Chat', 'Discussion', todoPt('Chat')],
  /* Files, not Docs: it holds uploads and links beside the documents —
     `docs/specs/docs.md`. The address is still `/files`. */
  files: ['Files', 'Fichiers', todoPt('Files')],
  activity: ['Activity', 'Activité', todoPt('Activity')],
  settings: ['Settings', 'Paramètres', todoPt('Settings')],
})
