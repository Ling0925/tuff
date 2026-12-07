import { LOCALE, one, say, todoPt } from '../data/words.js'

const count = (n: number) => n.toLocaleString(LOCALE)

/** Bringing a Trello board across from its JSON export — `ui/import/Trello.tsx`. */
export const IMPORT_TRELLO = say({
  title: ['Trello board export', 'Export d’un tableau Trello', todoPt('Trello board export')],
  where: [
    'In Trello, open the board’s menu → Share → Export as JSON, then choose the file here. It’s read in this browser.',
    'Dans Trello, ouvrez le menu du tableau → Partager → Exporter en JSON, puis choisissez le fichier ici. Il est lu dans ce navigateur.',
    todoPt('In Trello, open the board’s menu → Share → Export as JSON, then choose the file here. It’s read in this browser.'),
  ],
  choose: ['Choose file', 'Choisir le fichier', todoPt('Choose file')],
  reading: ['Reading…', 'Lecture…', todoPt('Reading…')],
  notBoard: ['That isn’t a Trello board export.', 'Ce n’est pas un export de tableau Trello.', todoPt('That isn’t a Trello board export.')],
  tooBig: ['That file is over 200 MB.', 'Ce fichier dépasse 200 Mo.', todoPt('That file is over 200 MB.')],
  tooMany: [
    'That board has more than 20,000 cards.',
    'Ce tableau compte plus de 20 000 cartes.',
    todoPt('That board has more than 20,000 cards.'),
  ],
  board: [
    (cards: number, comments: number) =>
      `${count(cards)} ${cards === 1 ? 'card' : 'cards'}, ${count(comments)} ${comments === 1 ? 'comment' : 'comments'}`,
    (cards: number, comments: number) =>
      `${count(cards)} ${one(cards) ? 'carte' : 'cartes'}, ${count(comments)} ${one(comments) ? 'commentaire' : 'commentaires'}`,
    todoPt(
      (cards: number, comments: number) =>
        `${count(cards)} ${cards === 1 ? 'card' : 'cards'}, ${count(comments)} ${comments === 1 ? 'comment' : 'comments'}`,
    ),
  ],
  archived: ['Bring archived cards', 'Importer les cartes archivées', todoPt('Bring archived cards')],
  archivedHint: [
    (n: number) => `${count(n)} archived ${n === 1 ? 'card goes' : 'cards go'} into a list named Archived.`,
    (n: number) => `${count(n)} ${one(n) ? 'carte archivée va' : 'cartes archivées vont'} dans une liste nommée Archived.`,
    todoPt((n: number) => `${count(n)} archived ${n === 1 ? 'card goes' : 'cards go'} into a list named Archived.`),
  ],
  loses: [
    'Uploaded files are named with a link to the card. Comments older than Trello’s last 1,000 actions stay in Trello.',
    'Les fichiers téléversés sont nommés avec un lien vers la carte. Les commentaires antérieurs aux 1 000 dernières actions restent dans Trello.',
    todoPt('Uploaded files are named with a link to the card. Comments older than Trello’s last 1,000 actions stay in Trello.'),
  ],
  hint: [
    'The board becomes a project, with its lists, cards and their numbers, labels, dates, checklists and comments.',
    'Le tableau devient un projet, avec ses listes, ses cartes et leurs numéros, étiquettes, dates, checklists et commentaires.',
    todoPt('The board becomes a project, with its lists, cards and their numbers, labels, dates, checklists and comments.'),
  ],
  sending: [
    (n: number, of: number) => `Importing… ${count(n)} of ${count(of)}`,
    (n: number, of: number) => `Importation… ${count(n)} sur ${count(of)}`,
    todoPt((n: number, of: number) => `Importing… ${count(n)} of ${count(of)}`),
  ],
  keepOpen: [
    'Keep this page open until it finishes.',
    'Gardez cette page ouverte jusqu’à la fin.',
    todoPt('Keep this page open until it finishes.'),
  ],
})
