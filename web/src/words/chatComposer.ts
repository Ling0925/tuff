import { say } from '../data/words.js'

/** The line a message is written on — `ui/ChatComposer.tsx`. */
export const COMPOSER = say({
  message: ['Message', 'Message', 'Mensagem', '消息'],
  pasteLink: ['Paste or type a link', 'Collez ou saisissez un lien', 'Cole ou digite um link', '粘贴或输入链接'],
  bold: ['Bold', 'Gras', 'Negrito', '粗体'],
  italic: ['Italic', 'Italique', 'Itálico', '斜体'],
  underline: ['Underline', 'Souligné', 'Sublinhado', '下划线'],
  strikethrough: ['Strikethrough', 'Barré', 'Tachado', '删除线'],
  link: ['Link', 'Lien', 'Link', '链接'],
  numbered: ['Numbered list', 'Liste numérotée', 'Lista numerada', '编号列表'],
  bulleted: ['Bulleted list', 'Liste à puces', 'Lista com marcadores', '项目符号列表'],
  quote: ['Quote', 'Citation', 'Citação', '引用'],
  code: ['Code', 'Code', 'Código', '代码'],
  codeBlock: ['Code block', 'Bloc de code', 'Bloco de código', '代码块'],
  removeGif: ['Remove GIF', 'Retirer le GIF', 'Remover GIF', '移除 GIF'],
  hideFormatting: ['Hide formatting', 'Masquer la mise en forme', 'Ocultar formatação', '隐藏格式'],
  showFormatting: ['Show formatting', 'Afficher la mise en forme', 'Mostrar formatação', '显示格式'],
  emoji: ['Emoji', 'Emoji', 'Emoji', 'Emoji'],
  gif: ['GIF', 'GIF', 'GIF', 'GIF'],
  mentionSomeone: ['Mention someone', 'Mentionner une personne', 'Mencionar alguém', '提及成员'],
  mentionTask: ['Mention a task', 'Mentionner une tâche', 'Mencionar uma tarefa', '提及任务'],
  mentionDoc: ['Mention a doc', 'Mentionner un document', 'Mencionar um documento', '提及文档'],
  /** The heading over what `#` found. */
  matching: [
    (only: 'task' | 'doc' | null, q: string) => `${only === 'doc' ? 'Docs' : only === 'task' ? 'Tasks' : 'Tasks and docs'} matching “${q}”`,
    (only: 'task' | 'doc' | null, q: string) =>
      `${only === 'doc' ? 'Documents' : only === 'task' ? 'Tâches' : 'Tâches et documents'} correspondant à « ${q} »`,
    (only: 'task' | 'doc' | null, q: string) =>
      `${only === 'doc' ? 'Documentos' : only === 'task' ? 'Tarefas' : 'Tarefas e documentos'} correspondentes a “${q}”`,
    (only: 'task' | 'doc' | null, q: string) => `${only === 'doc' ? '文档' : only === 'task' ? '任务' : '任务和文档'}匹配「${q}」`,
  ],
  typeTitleWord: ['Type a word from the title', 'Saisissez un mot du titre', 'Digite uma palavra do título', '输入标题中的一个词'],
  /** The example is a handle from the list — `MYP-61` — or, with none, "a code". */
  typeTitleOrCode: [
    (code: string | null) => `Type a title, a number or ${code ?? 'a code'}`,
    (code: string | null) => `Saisissez un titre, un numéro ou ${code ?? 'un code'}`,
    (code: string | null) => `Digite um título, um número ou ${code ?? 'um código'}`,
    (code: string | null) => `输入标题、编号或 ${code ?? '代码'}`,
  ],
  noDocs: [
    'No matching docs in projects you share',
    'Aucun document correspondant dans les projets que vous partagez',
    'Nenhum documento correspondente nos projetos em comum',
    '你参与的项目中没有匹配的文档',
  ],
  noTasks: [
    'No matching tasks in projects you share',
    'Aucune tâche correspondante dans les projets que vous partagez',
    'Nenhuma tarefa correspondente nos projetos em comum',
    '你参与的项目中没有匹配的任务',
  ],
  noTasksOrDocs: [
    'No matching tasks or docs in projects you share',
    'Aucune tâche ni aucun document correspondant dans les projets que vous partagez',
    'Nenhuma tarefa ou documento correspondente nos projetos em comum',
    '你参与的项目中没有匹配的任务或文档',
  ],
  /** The whole room as one name, in the list under `@` and in the message. */
  everyone: ['everyone', 'tous', 'todos', '所有人'],
  everyoneHere: ['Everyone in this room', 'Tout le monde ici', 'Todos nesta conversa', '此房间中的所有人'],
  searchKlipy: ['Search KLIPY', 'Rechercher sur KLIPY', 'Pesquisar no KLIPY', '搜索 KLIPY'],
  gifsFailed: [
    'Couldn’t load GIFs. Try again.',
    'Impossible de charger les GIF. Réessayez.',
    'Não foi possível carregar os GIFs. Tente novamente.',
    '无法加载 GIF，请重试。',
  ],
  noGifs: ['No GIFs found.', 'Aucun GIF trouvé.', 'Nenhum GIF encontrado.', '未找到 GIF。'],
})
