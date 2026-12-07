import { say } from '../data/words.js'

/** The line a message is written on — `ui/ChatComposer.tsx`. */
export const COMPOSER = say({
  message: ['Message', 'Message', 'Mensagem'],
  pasteLink: ['Paste or type a link', 'Collez ou saisissez un lien', 'Cole ou digite um link'],
  bold: ['Bold', 'Gras', 'Negrito'],
  italic: ['Italic', 'Italique', 'Itálico'],
  underline: ['Underline', 'Souligné', 'Sublinhado'],
  strikethrough: ['Strikethrough', 'Barré', 'Tachado'],
  link: ['Link', 'Lien', 'Link'],
  numbered: ['Numbered list', 'Liste numérotée', 'Lista numerada'],
  bulleted: ['Bulleted list', 'Liste à puces', 'Lista com marcadores'],
  quote: ['Quote', 'Citation', 'Citação'],
  code: ['Code', 'Code', 'Código'],
  codeBlock: ['Code block', 'Bloc de code', 'Bloco de código'],
  removeGif: ['Remove GIF', 'Retirer le GIF', 'Remover GIF'],
  hideFormatting: ['Hide formatting', 'Masquer la mise en forme', 'Ocultar formatação'],
  showFormatting: ['Show formatting', 'Afficher la mise en forme', 'Mostrar formatação'],
  emoji: ['Emoji', 'Emoji', 'Emoji'],
  gif: ['GIF', 'GIF', 'GIF'],
  mentionSomeone: ['Mention someone', 'Mentionner une personne', 'Mencionar alguém'],
  mentionTask: ['Mention a task', 'Mentionner une tâche', 'Mencionar uma tarefa'],
  mentionDoc: ['Mention a doc', 'Mentionner un document', 'Mencionar um documento'],
  /** The heading over what `#` found. */
  matching: [
    (only: 'task' | 'doc' | null, q: string) => `${only === 'doc' ? 'Docs' : only === 'task' ? 'Tasks' : 'Tasks and docs'} matching “${q}”`,
    (only: 'task' | 'doc' | null, q: string) =>
      `${only === 'doc' ? 'Documents' : only === 'task' ? 'Tâches' : 'Tâches et documents'} correspondant à « ${q} »`,
    (only: 'task' | 'doc' | null, q: string) =>
      `${only === 'doc' ? 'Documentos' : only === 'task' ? 'Tarefas' : 'Tarefas e documentos'} correspondentes a “${q}”`,
  ],
  typeTitleWord: ['Type a word from the title', 'Saisissez un mot du titre', 'Digite uma palavra do título'],
  /** The example is a handle from the list — `MYP-61` — or, with none, "a code". */
  typeTitleOrCode: [
    (code: string | null) => `Type a title, a number or ${code ?? 'a code'}`,
    (code: string | null) => `Saisissez un titre, un numéro ou ${code ?? 'un code'}`,
    (code: string | null) => `Digite um título, um número ou ${code ?? 'um código'}`,
  ],
  noDocs: [
    'No matching docs in projects you share',
    'Aucun document correspondant dans les projets que vous partagez',
    'Nenhum documento correspondente nos projetos em comum',
  ],
  noTasks: [
    'No matching tasks in projects you share',
    'Aucune tâche correspondante dans les projets que vous partagez',
    'Nenhuma tarefa correspondente nos projetos em comum',
  ],
  noTasksOrDocs: [
    'No matching tasks or docs in projects you share',
    'Aucune tâche ni aucun document correspondant dans les projets que vous partagez',
    'Nenhuma tarefa ou documento correspondente nos projetos em comum',
  ],
  /** The whole room as one name, in the list under `@` and in the message. */
  everyone: ['everyone', 'tous', 'todos'],
  everyoneHere: ['Everyone in this room', 'Tout le monde ici', 'Todos nesta conversa'],
  searchKlipy: ['Search KLIPY', 'Rechercher sur KLIPY', 'Pesquisar no KLIPY'],
  gifsFailed: [
    'Couldn’t load GIFs. Try again.',
    'Impossible de charger les GIF. Réessayez.',
    'Não foi possível carregar os GIFs. Tente novamente.',
  ],
  noGifs: ['No GIFs found.', 'Aucun GIF trouvé.', 'Nenhum GIF encontrado.'],
})
