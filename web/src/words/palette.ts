import { say } from '../data/words.js'

/** The palette, over the work and as a phone's Search page — `ui/Palette.tsx`. */
export const PALETTE = say({
  workspaceSettings: ['Workspace settings', 'Paramètres de l’espace de travail', 'Configurações do espaço de trabalho'],
  accountSettings: ['Account settings', 'Paramètres du compte', 'Configurações da conta'],
  /* What sort of thing a recent row is. */
  project: ['Project', 'Projet', 'Projeto'],
  person: ['Person', 'Personne', 'Pessoa'],
  room: ['Chat', 'Discussion', 'Chat'],
  screen: ['Screen', 'Écran', 'Tela'],
  task: ['Task', 'Tâche', 'Tarefa'],
  post: ['Announcement', 'Annonce', 'Comunicado'],
  doc: ['Doc', 'Document', 'Documento'],
  query: ['Search', 'Recherche', 'Pesquisa'],
  /* The groups the rows are listed under. */
  recent: ['Recent', 'Récents', 'Recentes'],
  owner: ['Owner', 'Propriétaire', 'Proprietário'],
  /* The place, every room — not a project's tab, which is "Discussion". */
  chat: ['Chat', 'Discussions', 'Conversas'],
  goTo: ['Go to', 'Aller à', 'Ir para'],
  results: ['Results', 'Résultats', 'Resultados'],
  create: ['Create', 'Créer', 'Criar'],
  thisTask: ['This task', 'Cette tâche', 'Esta tarefa'],
  newTask: [(t: string) => `New task “${t}”`, (t: string) => `Nouvelle tâche « ${t} »`, (t: string) => `Nova tarefa “${t}”`],
  /* `blocked by RED-12` typed with a task open. */
  blockedBy: [
    (handle: string) => `Blocked by ${handle}`,
    (handle: string) => `Bloquée par ${handle}`,
    (handle: string) => `Bloqueada por ${handle}`,
  ],
  typeToSearch: ['Type to search.', 'Saisissez votre recherche.', 'Digite para pesquisar.'],
  noResults: ['No results.', 'Aucun résultat.', 'Nenhum resultado.'],
  /* The keys at the foot, in the lower case the English has. */
  esc: ['esc', 'échap', 'esc'],
  close: ['close', 'fermer', 'fechar'],
  move: ['move', 'naviguer', 'navegar'],
  open: ['open', 'ouvrir', 'abrir'],
  /** Narrowing what was said. Slack's words. */
  fromAnyone: ['From anyone', 'De n’importe qui', 'De qualquer pessoa'],
  from: ['From', 'De', 'De'],
  hasLink: ['Has a link', 'Contient un lien', 'Tem link'],
  hasFile: ['Has a file', 'Contient un fichier', 'Tem arquivo'],
  inThreads: ['In threads', 'Dans les fils de discussion', 'Em tópicos'],
  newestFirst: ['Newest first', 'Plus récents d’abord', 'Mais recentes primeiro'],
  oldestFirst: ['Oldest first', 'Plus anciens d’abord', 'Mais antigas primeiro'],
  sortBy: ['Sort', 'Trier', 'Ordenar'],
})
