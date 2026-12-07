import { say, todoPt } from '../data/words.js'

/** The line a message is written on — `ui/ChatComposer.tsx`. */
export const COMPOSER = say({
  message: ['Message', 'Message', todoPt('Message')],
  pasteLink: ['Paste or type a link', 'Collez ou saisissez un lien', todoPt('Paste or type a link')],
  bold: ['Bold', 'Gras', todoPt('Bold')],
  italic: ['Italic', 'Italique', todoPt('Italic')],
  underline: ['Underline', 'Souligné', todoPt('Underline')],
  strikethrough: ['Strikethrough', 'Barré', todoPt('Strikethrough')],
  link: ['Link', 'Lien', todoPt('Link')],
  numbered: ['Numbered list', 'Liste numérotée', todoPt('Numbered list')],
  bulleted: ['Bulleted list', 'Liste à puces', todoPt('Bulleted list')],
  quote: ['Quote', 'Citation', todoPt('Quote')],
  code: ['Code', 'Code', todoPt('Code')],
  codeBlock: ['Code block', 'Bloc de code', todoPt('Code block')],
  removeGif: ['Remove GIF', 'Retirer le GIF', todoPt('Remove GIF')],
  hideFormatting: ['Hide formatting', 'Masquer la mise en forme', todoPt('Hide formatting')],
  showFormatting: ['Show formatting', 'Afficher la mise en forme', todoPt('Show formatting')],
  emoji: ['Emoji', 'Emoji', todoPt('Emoji')],
  gif: ['GIF', 'GIF', todoPt('GIF')],
  mentionSomeone: ['Mention someone', 'Mentionner une personne', todoPt('Mention someone')],
  mentionTask: ['Mention a task', 'Mentionner une tâche', todoPt('Mention a task')],
  mentionDoc: ['Mention a doc', 'Mentionner un document', todoPt('Mention a doc')],
  /** The heading over what `#` found. */
  matching: [
    (only: 'task' | 'doc' | null, q: string) => `${only === 'doc' ? 'Docs' : only === 'task' ? 'Tasks' : 'Tasks and docs'} matching “${q}”`,
    (only: 'task' | 'doc' | null, q: string) =>
      `${only === 'doc' ? 'Documents' : only === 'task' ? 'Tâches' : 'Tâches et documents'} correspondant à « ${q} »`,
    todoPt(
      (only: 'task' | 'doc' | null, q: string) =>
        `${only === 'doc' ? 'Docs' : only === 'task' ? 'Tasks' : 'Tasks and docs'} matching “${q}”`,
    ),
  ],
  typeTitleWord: ['Type a word from the title', 'Saisissez un mot du titre', todoPt('Type a word from the title')],
  /** The example is a handle from the list — `MYP-61` — or, with none, "a code". */
  typeTitleOrCode: [
    (code: string | null) => `Type a title, a number or ${code ?? 'a code'}`,
    (code: string | null) => `Saisissez un titre, un numéro ou ${code ?? 'un code'}`,
    todoPt((code: string | null) => `Type a title, a number or ${code ?? 'a code'}`),
  ],
  noDocs: [
    'No matching docs in projects you share',
    'Aucun document correspondant dans les projets que vous partagez',
    todoPt('No matching docs in projects you share'),
  ],
  noTasks: [
    'No matching tasks in projects you share',
    'Aucune tâche correspondante dans les projets que vous partagez',
    todoPt('No matching tasks in projects you share'),
  ],
  noTasksOrDocs: [
    'No matching tasks or docs in projects you share',
    'Aucune tâche ni aucun document correspondant dans les projets que vous partagez',
    todoPt('No matching tasks or docs in projects you share'),
  ],
  /** The whole room as one name, in the list under `@` and in the message. */
  everyone: ['everyone', 'tous', todoPt('everyone')],
  everyoneHere: ['Everyone in this room', 'Tout le monde ici', todoPt('Everyone in this room')],
  searchKlipy: ['Search KLIPY', 'Rechercher sur KLIPY', todoPt('Search KLIPY')],
  gifsFailed: ['Couldn’t load GIFs. Try again.', 'Impossible de charger les GIF. Réessayez.', todoPt('Couldn’t load GIFs. Try again.')],
  noGifs: ['No GIFs found.', 'Aucun GIF trouvé.', todoPt('No GIFs found.')],
})
