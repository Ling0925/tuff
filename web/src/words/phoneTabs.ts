import { say, todoPt } from '../data/words.js'

/** A phone's tabs, its More screen — `ui/PhoneTabs.tsx`. */
export const PHONE_TABS = say({
  places: ['Places', 'Navigation', todoPt('Places')],
  tasks: ['Tasks', 'Tâches', todoPt('Tasks')],
  /* The place, every room — not a project's tab, which is "Discussion". */
  chat: ['Chat', 'Discussions', todoPt('Chat')],
  more: ['More', 'Plus', todoPt('More')],
  search: ['Search', 'Rechercher', todoPt('Search')],
  workspaceSettings: ['Workspace settings', 'Paramètres de l’espace de travail', todoPt('Workspace settings')],
  accountSettings: ['Account settings', 'Paramètres du compte', todoPt('Account settings')],
})
