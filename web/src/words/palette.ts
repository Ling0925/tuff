import { say, todoPt } from '../data/words.js'

/** The palette, over the work and as a phone's Search page — `ui/Palette.tsx`. */
export const PALETTE = say({
  workspaceSettings: ['Workspace settings', 'Paramètres de l’espace de travail', todoPt('Workspace settings')],
  accountSettings: ['Account settings', 'Paramètres du compte', todoPt('Account settings')],
  /* What sort of thing a recent row is. */
  project: ['Project', 'Projet', todoPt('Project')],
  person: ['Person', 'Personne', todoPt('Person')],
  room: ['Chat', 'Discussion', todoPt('Chat')],
  screen: ['Screen', 'Écran', todoPt('Screen')],
  task: ['Task', 'Tâche', todoPt('Task')],
  post: ['Announcement', 'Annonce', todoPt('Announcement')],
  doc: ['Doc', 'Document', todoPt('Doc')],
  query: ['Search', 'Recherche', todoPt('Search')],
  /* The groups the rows are listed under. */
  recent: ['Recent', 'Récents', todoPt('Recent')],
  owner: ['Owner', 'Propriétaire', todoPt('Owner')],
  /* The place, every room — not a project's tab, which is "Discussion". */
  chat: ['Chat', 'Discussions', todoPt('Chat')],
  goTo: ['Go to', 'Aller à', todoPt('Go to')],
  results: ['Results', 'Résultats', todoPt('Results')],
  create: ['Create', 'Créer', todoPt('Create')],
  thisTask: ['This task', 'Cette tâche', todoPt('This task')],
  newTask: [(t: string) => `New task “${t}”`, (t: string) => `Nouvelle tâche « ${t} »`, todoPt((t: string) => `New task “${t}”`)],
  /* `blocked by RED-12` typed with a task open. */
  blockedBy: [
    (handle: string) => `Blocked by ${handle}`,
    (handle: string) => `Bloquée par ${handle}`,
    todoPt((handle: string) => `Blocked by ${handle}`),
  ],
  typeToSearch: ['Type to search.', 'Saisissez votre recherche.', todoPt('Type to search.')],
  noResults: ['No results.', 'Aucun résultat.', todoPt('No results.')],
  /* The keys at the foot, in the lower case the English has. */
  esc: ['esc', 'échap', todoPt('esc')],
  close: ['close', 'fermer', todoPt('close')],
  move: ['move', 'naviguer', todoPt('move')],
  open: ['open', 'ouvrir', todoPt('open')],
  /** Narrowing what was said. Slack's words. */
  fromAnyone: ['From anyone', 'De n’importe qui', todoPt('From anyone')],
  from: ['From', 'De', todoPt('From')],
  hasLink: ['Has a link', 'Contient un lien', todoPt('Has a link')],
  hasFile: ['Has a file', 'Contient un fichier', todoPt('Has a file')],
  inThreads: ['In threads', 'Dans les fils de discussion', todoPt('In threads')],
  newestFirst: ['Newest first', 'Plus récents d’abord', todoPt('Newest first')],
  oldestFirst: ['Oldest first', 'Plus anciens d’abord', todoPt('Oldest first')],
  sortBy: ['Sort', 'Trier', todoPt('Sort')],
})
