import { say } from '../data/words.js'

/** A phone's tabs, its More screen — `ui/PhoneTabs.tsx`. */
export const PHONE_TABS = say({
  places: ['Places', 'Navigation', 'Navegação'],
  tasks: ['Tasks', 'Tâches', 'Tarefas'],
  /* The place, every room — not a project's tab, which is "Discussion". */
  chat: ['Chat', 'Discussions', 'Conversas'],
  more: ['More', 'Plus', 'Mais'],
  search: ['Search', 'Rechercher', 'Pesquisar'],
  workspaceSettings: ['Workspace settings', 'Paramètres de l’espace de travail', 'Configurações do espaço de trabalho'],
  accountSettings: ['Account settings', 'Paramètres du compte', 'Configurações da conta'],
})
