import { say } from '../data/words.js'

/** A phone's tabs, its More screen — `ui/PhoneTabs.tsx`. */
export const PHONE_TABS = say({
  places: ['Places', 'Navigation', 'Navegação', '导航'],
  tasks: ['Tasks', 'Tâches', 'Tarefas', '任务'],
  /* The place, every room — not a project's tab, which is "Discussion". */
  chat: ['Chat', 'Discussions', 'Conversas', '聊天'],
  more: ['More', 'Plus', 'Mais', '更多'],
  search: ['Search', 'Rechercher', 'Pesquisar', '搜索'],
  workspaceSettings: ['Workspace settings', 'Paramètres de l’espace de travail', 'Configurações do espaço de trabalho', '工作区设置'],
  accountSettings: ['Account settings', 'Paramètres du compte', 'Configurações da conta', '账户设置'],
})
