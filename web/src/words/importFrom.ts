import { LOCALE, one, say, todoPt } from '../data/words.js'

/* A count as the reader writes numbers: 1,204 here, 1 204 in French. */
const count = (n: number) => n.toLocaleString(LOCALE)
/* "a, b and c" — "a, b et c". */
const andList = (parts: string[], and: string) =>
  parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} ${and} ${parts.at(-1)}`

/** Bringing work across from Linear, Jira or Asana, in the workspace's settings — `ui/ImportFrom.tsx`. */
export const IMPORT_FROM = say({
  head: ['Import', 'Importer', todoPt('Import')],
  linearHint: [
    'Each team becomes a project, with its issues, numbers, statuses, labels, sprints and comments.',
    'Chaque équipe devient un projet, avec ses tickets, leurs numéros, statuts, étiquettes, sprints et commentaires.',
    todoPt('Each team becomes a project, with its issues, numbers, statuses, labels, sprints and comments.'),
  ],
  jiraHint: [
    'Each project comes with its issues and their numbers, statuses, epics, sub-tasks, sprints, comments and attachments.',
    'Chaque projet arrive avec ses tickets et leurs numéros, statuts, epics, sous-tâches, sprints, commentaires et pièces jointes.',
    todoPt('Each project comes with its issues and their numbers, statuses, epics, sub-tasks, sprints, comments and attachments.'),
  ],
  asanaHint: [
    'Each project comes with its sections, tasks, subtasks, tags, comments and attachments.',
    'Chaque projet arrive avec ses sections, tâches, sous-tâches, tags, commentaires et pièces jointes.',
    todoPt('Each project comes with its sections, tasks, subtasks, tags, comments and attachments.'),
  ],
  linearKey: ['Linear API key', 'Clé d’API Linear', todoPt('Linear API key')],
  linearWhere: [
    'Make one in Linear → Settings → Security & access. It’s used for this import only and deleted when it ends.',
    'Créez-en une dans Linear → Settings → Security & access. Elle ne sert qu’à cette importation et est supprimée à la fin.',
    todoPt('Make one in Linear → Settings → Security & access. It’s used for this import only and deleted when it ends.'),
  ],
  jiraKey: ['Jira site, email and API token', 'Site Jira, e-mail et jeton d’API', todoPt('Jira site, email and API token')],
  jiraWhere: [
    'Make a token at id.atlassian.com → Security → API tokens. It’s used for this import only and deleted when it ends.',
    'Créez un jeton sur id.atlassian.com → Security → API tokens. Il ne sert qu’à cette importation et est supprimé à la fin.',
    todoPt('Make a token at id.atlassian.com → Security → API tokens. It’s used for this import only and deleted when it ends.'),
  ],
  jiraSite: ['Jira site', 'Site Jira', todoPt('Jira site')],
  jiraEmail: ['Email', 'E-mail', todoPt('Email')],
  jiraToken: ['API token', 'Jeton d’API', todoPt('API token')],
  asanaKey: ['Asana personal access token', 'Jeton d’accès personnel Asana', todoPt('Asana personal access token')],
  asanaWhere: [
    'Make one in Asana → My settings → Apps → Developer apps. It’s used for this import only and deleted when it ends.',
    'Créez-en un dans Asana → My settings → Apps → Developer apps. Il ne sert qu’à cette importation et est supprimé à la fin.',
    todoPt('Make one in Asana → My settings → Apps → Developer apps. It’s used for this import only and deleted when it ends.'),
  ],
  /* The link beside the field, to the product's own page for its key — `ui/import/TokenPage.tsx`. */
  makeKey: ['Make a key', 'Créer une clé', todoPt('Make a key')],
  makeToken: ['Make a token', 'Créer un jeton', todoPt('Make a token')],
  howToKey: ['How to make a key', 'Comment créer une clé', todoPt('How to make a key')],
  findTeams: ['Find teams', 'Trouver les équipes', todoPt('Find teams')],
  findProjects: ['Find projects', 'Trouver les projets', todoPt('Find projects')],
  issues: [
    (n: number) => `${n} ${n === 1 ? 'issue' : 'issues'}`,
    (n: number) => `${n} ${n === 1 ? 'ticket' : 'tickets'}`,
    todoPt((n: number) => `${n} ${n === 1 ? 'issue' : 'issues'}`),
  ],
  tasks: [
    (n: number) => `${n} ${n === 1 ? 'task' : 'tasks'}`,
    (n: number) => `${n} ${n === 1 ? 'tâche' : 'tâches'}`,
    todoPt((n: number) => `${n} ${n === 1 ? 'task' : 'tasks'}`),
  ],
  start: ['Import', 'Importer', todoPt('Import')],
  running: ['Importing…', 'Importation…', todoPt('Importing…')],
  brought: [(n: number) => `${n} brought`, (n: number) => `${n} importés`, todoPt((n: number) => `${n} brought`)],
  done: ['Done', 'Terminé', todoPt('Done')],
  failed: ['Stopped', 'Arrêté', todoPt('Stopped')],
  stop: ['Stop import', 'Arrêter l’importation', todoPt('Stop import')],

  /* What every import shares. */
  source: ['Import from', 'Importer depuis', todoPt('Import from')],
  attachments: ['Bring attachments', 'Importer les pièces jointes', todoPt('Bring attachments')],
  attachmentsHint: [
    'Off is faster. Files are named instead.',
    'Plus rapide sans. Les fichiers sont seulement nommés.',
    todoPt('Off is faster. Files are named instead.'),
  ],
  goOn: ['Go on', 'Reprendre', todoPt('Go on')],
  goOnHint: [
    'Enter the key again to go on where it stopped.',
    'Saisissez à nouveau la clé pour reprendre là où elle s’est arrêtée.',
    todoPt('Enter the key again to go on where it stopped.'),
  ],
  paused: [
    'Paused — choose the same file to go on.',
    'En pause — choisissez le même fichier pour reprendre.',
    todoPt('Paused — choose the same file to go on.'),
  ],

  /* Who's who: the source's people and who they are here. */
  whosWho: ['Who’s who', 'Qui est qui', todoPt('Who’s who')],
  whosWhoHint: [
    'Choose who each person is here. Their tasks are assigned to them. Nobody is added to the workspace.',
    'Choisissez qui est chaque personne ici. Ses tâches lui sont attribuées. Personne n’est ajouté à l’espace de travail.',
    todoPt('Choose who each person is here. Their tasks are assigned to them. Nobody is added to the workspace.'),
  ],
  nobody: ['Nobody — keep the name', 'Personne — garder le nom', todoPt('Nobody — keep the name')],
  whoIs: [
    (name: string) => `Who ${name} is here`,
    (name: string) => `Qui est ${name} ici`,
    todoPt((name: string) => `Who ${name} is here`),
  ],

  /* The report under a finished import. */
  broughtAll: [
    (parts: string[]) => `Brought ${andList(parts, 'and')}.`,
    (parts: string[]) => `${andList(parts, 'et')} importés.`,
    todoPt((parts: string[]) => `Brought ${andList(parts, 'and')}.`),
  ],
  nTasks: [
    (n: number) => `${count(n)} ${n === 1 ? 'task' : 'tasks'}`,
    (n: number) => `${count(n)} ${one(n) ? 'tâche' : 'tâches'}`,
    todoPt((n: number) => `${count(n)} ${n === 1 ? 'task' : 'tasks'}`),
  ],
  nComments: [
    (n: number) => `${count(n)} ${n === 1 ? 'comment' : 'comments'}`,
    (n: number) => `${count(n)} ${one(n) ? 'commentaire' : 'commentaires'}`,
    todoPt((n: number) => `${count(n)} ${n === 1 ? 'comment' : 'comments'}`),
  ],
  nFiles: [
    (n: number) => `${count(n)} ${n === 1 ? 'file' : 'files'}`,
    (n: number) => `${count(n)} ${one(n) ? 'fichier' : 'fichiers'}`,
    todoPt((n: number) => `${count(n)} ${n === 1 ? 'file' : 'files'}`),
  ],
  nDocuments: [
    (n: number) => `${count(n)} ${n === 1 ? 'document' : 'documents'}`,
    (n: number) => `${count(n)} ${one(n) ? 'document' : 'documents'}`,
    todoPt((n: number) => `${count(n)} ${n === 1 ? 'document' : 'documents'}`),
  ],
  nFolders: [
    (n: number) => `${count(n)} ${n === 1 ? 'folder' : 'folders'}`,
    (n: number) => `${count(n)} ${one(n) ? 'dossier' : 'dossiers'}`,
    todoPt((n: number) => `${count(n)} ${n === 1 ? 'folder' : 'folders'}`),
  ],
  leftBehind: ['Left behind:', 'Non importé :', todoPt('Left behind:')],
  filesBig: [
    (n: number) => `${count(n)} ${n === 1 ? 'file' : 'files'} over 10 MB`,
    (n: number) => `${count(n)} ${one(n) ? 'fichier' : 'fichiers'} de plus de 10 Mo`,
    todoPt((n: number) => `${count(n)} ${n === 1 ? 'file' : 'files'} over 10 MB`),
  ],
  filesWithheld: [
    (n: number, from: string) => `${count(n)} ${n === 1 ? 'file' : 'files'} ${from} didn’t give`,
    (n: number, from: string) => `${count(n)} ${one(n) ? 'fichier' : 'fichiers'} que ${from} n’a pas fournis`,
    todoPt((n: number, from: string) => `${count(n)} ${n === 1 ? 'file' : 'files'} ${from} didn’t give`),
  ],
  filesNamed: [
    (n: number) => `${count(n)} ${n === 1 ? 'file' : 'files'} named, not brought`,
    (n: number) => `${count(n)} ${one(n) ? 'fichier nommé' : 'fichiers nommés'}, non importés`,
    todoPt((n: number) => `${count(n)} ${n === 1 ? 'file' : 'files'} named, not brought`),
  ],
  commentsCapped: [
    (n: number) => `${count(n)} ${n === 1 ? 'comment' : 'comments'} past what a task holds`,
    (n: number) => `${count(n)} ${one(n) ? 'commentaire' : 'commentaires'} au-delà de ce qu’une tâche contient`,
    todoPt((n: number) => `${count(n)} ${n === 1 ? 'comment' : 'comments'} past what a task holds`),
  ],
  commentsOlder: [
    (from: string) => `older comments ${from}’s export doesn’t hold`,
    (from: string) => `les commentaires plus anciens, absents de l’export de ${from}`,
    todoPt((from: string) => `older comments ${from}’s export doesn’t hold`),
  ],
  flattened: [
    (n: number) => `${count(n)} ${n === 1 ? 'page' : 'pages'} deeper than four folders, in the fourth`,
    (n: number) => `${count(n)} ${one(n) ? 'page' : 'pages'} à plus de quatre dossiers de profondeur, dans le quatrième`,
    todoPt((n: number) => `${count(n)} ${n === 1 ? 'page' : 'pages'} deeper than four folders, in the fourth`),
  ],
  named: [
    (n: number) => `${count(n)} ${n === 1 ? 'task' : 'tasks'} with people kept as names`,
    (n: number) => `${count(n)} ${one(n) ? 'tâche' : 'tâches'} où des personnes restent des noms`,
    todoPt((n: number) => `${count(n)} ${n === 1 ? 'task' : 'tasks'} with people kept as names`),
  ],
  numbersTaken: [
    (numbers: string) => `tasks whose numbers a task here already had (${numbers})`,
    (numbers: string) => `les tâches dont le numéro était déjà pris ici (${numbers})`,
    todoPt((numbers: string) => `tasks whose numbers a task here already had (${numbers})`),
  ],
  partsLeft: [
    (n: number) => `${count(n)} ${n === 1 ? 'subtask' : 'subtasks'} whose task didn’t come`,
    (n: number) => `${count(n)} ${one(n) ? 'sous-tâche dont la tâche n’est pas venue' : 'sous-tâches dont la tâche n’est pas venue'}`,
    todoPt((n: number) => `${count(n)} ${n === 1 ? 'subtask' : 'subtasks'} whose task didn’t come`),
  ],
  itemsPartial: [
    (n: number, from: string) => `${count(n)} ${n === 1 ? 'task' : 'tasks'} whose comments or files ${from} didn’t give`,
    (n: number, from: string) => `${count(n)} ${one(n) ? 'tâche' : 'tâches'} dont ${from} n’a pas fourni les commentaires ou les fichiers`,
    todoPt((n: number, from: string) => `${count(n)} ${n === 1 ? 'task' : 'tasks'} whose comments or files ${from} didn’t give`),
  ],
  someoneElses: ['Started by someone else', 'Lancée par quelqu’un d’autre', todoPt('Started by someone else')],
  goOnFile: ['Choose the same file to go on.', 'Choisissez le même fichier pour reprendre.', todoPt('Choose the same file to go on.')],
  several: [
    (from: string) => `Several people can be on one task, as in ${from}.`,
    (from: string) => `Plusieurs personnes peuvent être sur une même tâche, comme dans ${from}.`,
    todoPt((from: string) => `Several people can be on one task, as in ${from}.`),
  ],
})
