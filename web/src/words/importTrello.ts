import { LOCALE, one, say } from '../data/words.js'

const count = (n: number) => n.toLocaleString(LOCALE)

/** Bringing a Trello board across from its JSON export — `ui/import/Trello.tsx`. */
export const IMPORT_TRELLO = say({
  title: ['Trello board export', 'Export d’un tableau Trello', 'Exportação de quadro do Trello'],
  where: [
    'In Trello, open the board’s menu → Share → Export as JSON, then choose the file here. It’s read in this browser.',
    'Dans Trello, ouvrez le menu du tableau → Partager → Exporter en JSON, puis choisissez le fichier ici. Il est lu dans ce navigateur.',
    'No Trello, abra o menu do quadro → Compartilhar → Exportar como JSON e escolha o arquivo aqui. Ele é lido neste navegador.',
  ],
  choose: ['Choose file', 'Choisir le fichier', 'Escolher arquivo'],
  reading: ['Reading…', 'Lecture…', 'Lendo…'],
  notBoard: [
    'That isn’t a Trello board export.',
    'Ce n’est pas un export de tableau Trello.',
    'Isso não é uma exportação de quadro do Trello.',
  ],
  tooBig: ['That file is over 200 MB.', 'Ce fichier dépasse 200 Mo.', 'Esse arquivo tem mais de 200 MB.'],
  tooMany: [
    'That board has more than 20,000 cards.',
    'Ce tableau compte plus de 20 000 cartes.',
    'Esse quadro tem mais de 20.000 cartões.',
  ],
  board: [
    (cards: number, comments: number) =>
      `${count(cards)} ${cards === 1 ? 'card' : 'cards'}, ${count(comments)} ${comments === 1 ? 'comment' : 'comments'}`,
    (cards: number, comments: number) =>
      `${count(cards)} ${one(cards) ? 'carte' : 'cartes'}, ${count(comments)} ${one(comments) ? 'commentaire' : 'commentaires'}`,
    (cards: number, comments: number) =>
      `${count(cards)} ${one(cards) ? 'cartão' : 'cartões'}, ${count(comments)} ${one(comments) ? 'comentário' : 'comentários'}`,
  ],
  archived: ['Bring archived cards', 'Importer les cartes archivées', 'Trazer cartões arquivados'],
  archivedHint: [
    (n: number) => `${count(n)} archived ${n === 1 ? 'card goes' : 'cards go'} into a list named Archived.`,
    (n: number) => `${count(n)} ${one(n) ? 'carte archivée va' : 'cartes archivées vont'} dans une liste nommée Archived.`,
    (n: number) => `${count(n)} ${one(n) ? 'cartão arquivado vai' : 'cartões arquivados vão'} para uma lista chamada Archived.`,
  ],
  loses: [
    'Uploaded files are named with a link to the card. Comments older than Trello’s last 1,000 actions stay in Trello.',
    'Les fichiers téléversés sont nommés avec un lien vers la carte. Les commentaires antérieurs aux 1 000 dernières actions restent dans Trello.',
    'Os arquivos enviados recebem o nome com um link para o cartão. Comentários anteriores às últimas 1.000 ações do Trello ficam no Trello.',
  ],
  hint: [
    'The board becomes a project, with its lists, cards and their numbers, labels, dates, checklists and comments.',
    'Le tableau devient un projet, avec ses listes, ses cartes et leurs numéros, étiquettes, dates, checklists et commentaires.',
    'O quadro vira um projeto, com suas listas, cartões e respectivos números, etiquetas, datas, checklists e comentários.',
  ],
  sending: [
    (n: number, of: number) => `Importing… ${count(n)} of ${count(of)}`,
    (n: number, of: number) => `Importation… ${count(n)} sur ${count(of)}`,
    (n: number, of: number) => `Importando… ${count(n)} de ${count(of)}`,
  ],
  keepOpen: [
    'Keep this page open until it finishes.',
    'Gardez cette page ouverte jusqu’à la fin.',
    'Mantenha esta página aberta até terminar.',
  ],
})
