import { say } from '../data/words.js'

/** The palette, over the work and as a phone's Search page — `ui/Palette.tsx`. */
export const PALETTE = say({
  workspaceSettings: ['Workspace settings', 'Paramètres de l’espace de travail', 'Configurações do espaço de trabalho', '工作区设置'],
  accountSettings: ['Account settings', 'Paramètres du compte', 'Configurações da conta', '账户设置'],
  /* What sort of thing a recent row is. */
  project: ['Project', 'Projet', 'Projeto', '项目'],
  person: ['Person', 'Personne', 'Pessoa', '成员'],
  room: ['Chat', 'Discussion', 'Chat', '聊天'],
  screen: ['Screen', 'Écran', 'Tela', '页面'],
  task: ['Task', 'Tâche', 'Tarefa', '任务'],
  post: ['Announcement', 'Annonce', 'Comunicado', '公告'],
  doc: ['Doc', 'Document', 'Documento', '文档'],
  query: ['Search', 'Recherche', 'Pesquisa', '搜索'],
  /* The groups the rows are listed under. */
  recent: ['Recent', 'Récents', 'Recentes', '最近'],
  owner: ['Owner', 'Propriétaire', 'Proprietário', '所有者'],
  /* The place, every room — not a project's tab, which is "Discussion". */
  chat: ['Chat', 'Discussions', 'Conversas', '聊天'],
  goTo: ['Go to', 'Aller à', 'Ir para', '前往'],
  results: ['Results', 'Résultats', 'Resultados', '结果'],
  create: ['Create', 'Créer', 'Criar', '创建'],
  thisTask: ['This task', 'Cette tâche', 'Esta tarefa', '此任务'],
  newTask: [
    (t: string) => `New task “${t}”`,
    (t: string) => `Nouvelle tâche « ${t} »`,
    (t: string) => `Nova tarefa “${t}”`,
    (t: string) => `新建任务「${t}」`,
  ],
  /* `blocked by RED-12` typed with a task open. */
  blockedBy: [
    (handle: string) => `Blocked by ${handle}`,
    (handle: string) => `Bloquée par ${handle}`,
    (handle: string) => `Bloqueada por ${handle}`,
    (handle: string) => `被 ${handle} 阻塞`,
  ],
  typeToSearch: ['Type to search.', 'Saisissez votre recherche.', 'Digite para pesquisar.', '输入以搜索。'],
  noResults: ['No results.', 'Aucun résultat.', 'Nenhum resultado.', '没有结果。'],
  /* The keys at the foot, in the lower case the English has. */
  esc: ['esc', 'échap', 'esc', 'Esc'],
  close: ['close', 'fermer', 'fechar', '关闭'],
  move: ['move', 'naviguer', 'navegar', '移动'],
  open: ['open', 'ouvrir', 'abrir', '打开'],
  /** Narrowing what was said. Slack's words. */
  fromAnyone: ['From anyone', 'De n’importe qui', 'De qualquer pessoa', '来自任何人'],
  from: ['From', 'De', 'De', '来自'],
  hasLink: ['Has a link', 'Contient un lien', 'Tem link', '包含链接'],
  hasFile: ['Has a file', 'Contient un fichier', 'Tem arquivo', '包含文件'],
  inThreads: ['In threads', 'Dans les fils de discussion', 'Em tópicos', '在话题中'],
  newestFirst: ['Newest first', 'Plus récents d’abord', 'Mais recentes primeiro', '最新优先'],
  oldestFirst: ['Oldest first', 'Plus anciens d’abord', 'Mais antigas primeiro', '最早优先'],
  sortBy: ['Sort', 'Trier', 'Ordenar', '排序'],
})
