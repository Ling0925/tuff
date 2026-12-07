import { LOCALE, one, say } from '../data/words.js'

/* A count as the reader writes numbers: 1,204 here, 1 204 in French. */
const count = (n: number) => n.toLocaleString(LOCALE)
/* "a, b and c" — "a, b et c". */
const andList = (parts: string[], and: string) =>
  parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} ${and} ${parts.at(-1)}`

/** Bringing work across from Linear, Jira or Asana, in the workspace's settings — `ui/ImportFrom.tsx`. */
export const IMPORT_FROM = say({
  head: ['Import', 'Importer', 'Importar'],
  linearHint: [
    'Each team becomes a project, with its issues, numbers, statuses, labels, sprints and comments.',
    'Chaque équipe devient un projet, avec ses tickets, leurs numéros, statuts, étiquettes, sprints et commentaires.',
    'Cada equipe vira um projeto, com suas issues, números, status, etiquetas, sprints e comentários.',
  ],
  jiraHint: [
    'Each project comes with its issues and their numbers, statuses, epics, sub-tasks, sprints, comments and attachments.',
    'Chaque projet arrive avec ses tickets et leurs numéros, statuts, epics, sous-tâches, sprints, commentaires et pièces jointes.',
    'Cada projeto vem com suas issues e respectivos números, status, epics, subtarefas, sprints, comentários e anexos.',
  ],
  asanaHint: [
    'Each project comes with its sections, tasks, subtasks, tags, comments and attachments.',
    'Chaque projet arrive avec ses sections, tâches, sous-tâches, tags, commentaires et pièces jointes.',
    'Cada projeto vem com suas seções, tarefas, subtarefas, tags, comentários e anexos.',
  ],
  linearKey: ['Linear API key', 'Clé d’API Linear', 'Chave de API do Linear'],
  linearWhere: [
    'Make one in Linear → Settings → Security & access. It’s used for this import only and deleted when it ends.',
    'Créez-en une dans Linear → Settings → Security & access. Elle ne sert qu’à cette importation et est supprimée à la fin.',
    'Crie uma no Linear → Settings → Security & access. Ela é usada só nesta importação e excluída quando ela termina.',
  ],
  jiraKey: ['Jira site, email and API token', 'Site Jira, e-mail et jeton d’API', 'Site do Jira, e-mail e token de API'],
  jiraWhere: [
    'Make a token at id.atlassian.com → Security → API tokens. It’s used for this import only and deleted when it ends.',
    'Créez un jeton sur id.atlassian.com → Security → API tokens. Il ne sert qu’à cette importation et est supprimé à la fin.',
    'Crie um token em id.atlassian.com → Security → API tokens. Ele é usado só nesta importação e excluído quando ela termina.',
  ],
  jiraSite: ['Jira site', 'Site Jira', 'Site do Jira'],
  jiraEmail: ['Email', 'E-mail', 'E-mail'],
  jiraToken: ['API token', 'Jeton d’API', 'Token de API'],
  asanaKey: ['Asana personal access token', 'Jeton d’accès personnel Asana', 'Token de acesso pessoal do Asana'],
  asanaWhere: [
    'Make one in Asana → My settings → Apps → Developer apps. It’s used for this import only and deleted when it ends.',
    'Créez-en un dans Asana → My settings → Apps → Developer apps. Il ne sert qu’à cette importation et est supprimé à la fin.',
    'Crie um no Asana → My settings → Apps → Developer apps. Ele é usado só nesta importação e excluído quando ela termina.',
  ],
  /* The link beside the field, to the product's own page for its key — `ui/import/TokenPage.tsx`. */
  makeKey: ['Make a key', 'Créer une clé', 'Criar uma chave'],
  makeToken: ['Make a token', 'Créer un jeton', 'Criar um token'],
  howToKey: ['How to make a key', 'Comment créer une clé', 'Como criar uma chave'],
  findTeams: ['Find teams', 'Trouver les équipes', 'Encontrar equipes'],
  findProjects: ['Find projects', 'Trouver les projets', 'Encontrar projetos'],
  issues: [
    (n: number) => `${n} ${n === 1 ? 'issue' : 'issues'}`,
    (n: number) => `${n} ${n === 1 ? 'ticket' : 'tickets'}`,
    (n: number) => `${n} ${n === 1 ? 'issue' : 'issues'}`,
  ],
  tasks: [
    (n: number) => `${n} ${n === 1 ? 'task' : 'tasks'}`,
    (n: number) => `${n} ${n === 1 ? 'tâche' : 'tâches'}`,
    (n: number) => `${n} ${one(n) ? 'tarefa' : 'tarefas'}`,
  ],
  start: ['Import', 'Importer', 'Importar'],
  running: ['Importing…', 'Importation…', 'Importando…'],
  brought: [(n: number) => `${n} brought`, (n: number) => `${n} importés`, (n: number) => `${n} importados`],
  done: ['Done', 'Terminé', 'Concluído'],
  failed: ['Stopped', 'Arrêté', 'Interrompido'],
  stop: ['Stop import', 'Arrêter l’importation', 'Interromper importação'],

  /* What every import shares. */
  source: ['Import from', 'Importer depuis', 'Importar de'],
  attachments: ['Bring attachments', 'Importer les pièces jointes', 'Trazer anexos'],
  attachmentsHint: [
    'Off is faster. Files are named instead.',
    'Plus rapide sans. Les fichiers sont seulement nommés.',
    'Desativado é mais rápido. Os arquivos ficam só com o nome.',
  ],
  goOn: ['Go on', 'Reprendre', 'Continuar'],
  goOnHint: [
    'Enter the key again to go on where it stopped.',
    'Saisissez à nouveau la clé pour reprendre là où elle s’est arrêtée.',
    'Digite a chave de novo para continuar de onde parou.',
  ],
  paused: [
    'Paused — choose the same file to go on.',
    'En pause — choisissez le même fichier pour reprendre.',
    'Pausada — escolha o mesmo arquivo para continuar.',
  ],

  /* Who's who: the source's people and who they are here. */
  whosWho: ['Who’s who', 'Qui est qui', 'Quem é quem'],
  whosWhoHint: [
    'Choose who each person is here. Their tasks are assigned to them. Nobody is added to the workspace.',
    'Choisissez qui est chaque personne ici. Ses tâches lui sont attribuées. Personne n’est ajouté à l’espace de travail.',
    'Escolha quem cada pessoa é aqui. As tarefas dela são atribuídas a ela. Ninguém é adicionado ao espaço de trabalho.',
  ],
  nobody: ['Nobody — keep the name', 'Personne — garder le nom', 'Ninguém — manter o nome'],
  whoIs: [(name: string) => `Who ${name} is here`, (name: string) => `Qui est ${name} ici`, (name: string) => `Quem ${name} é aqui`],

  /* The report under a finished import. */
  broughtAll: [
    (parts: string[]) => `Brought ${andList(parts, 'and')}.`,
    (parts: string[]) => `${andList(parts, 'et')} importés.`,
    (parts: string[]) => `Importados: ${andList(parts, 'e')}.`,
  ],
  nTasks: [
    (n: number) => `${count(n)} ${n === 1 ? 'task' : 'tasks'}`,
    (n: number) => `${count(n)} ${one(n) ? 'tâche' : 'tâches'}`,
    (n: number) => `${count(n)} ${one(n) ? 'tarefa' : 'tarefas'}`,
  ],
  nComments: [
    (n: number) => `${count(n)} ${n === 1 ? 'comment' : 'comments'}`,
    (n: number) => `${count(n)} ${one(n) ? 'commentaire' : 'commentaires'}`,
    (n: number) => `${count(n)} ${one(n) ? 'comentário' : 'comentários'}`,
  ],
  nFiles: [
    (n: number) => `${count(n)} ${n === 1 ? 'file' : 'files'}`,
    (n: number) => `${count(n)} ${one(n) ? 'fichier' : 'fichiers'}`,
    (n: number) => `${count(n)} ${one(n) ? 'arquivo' : 'arquivos'}`,
  ],
  nDocuments: [
    (n: number) => `${count(n)} ${n === 1 ? 'document' : 'documents'}`,
    (n: number) => `${count(n)} ${one(n) ? 'document' : 'documents'}`,
    (n: number) => `${count(n)} ${one(n) ? 'documento' : 'documentos'}`,
  ],
  nFolders: [
    (n: number) => `${count(n)} ${n === 1 ? 'folder' : 'folders'}`,
    (n: number) => `${count(n)} ${one(n) ? 'dossier' : 'dossiers'}`,
    (n: number) => `${count(n)} ${one(n) ? 'pasta' : 'pastas'}`,
  ],
  leftBehind: ['Left behind:', 'Non importé :', 'Ficou de fora:'],
  filesBig: [
    (n: number) => `${count(n)} ${n === 1 ? 'file' : 'files'} over 10 MB`,
    (n: number) => `${count(n)} ${one(n) ? 'fichier' : 'fichiers'} de plus de 10 Mo`,
    (n: number) => `${count(n)} ${one(n) ? 'arquivo' : 'arquivos'} com mais de 10 MB`,
  ],
  filesWithheld: [
    (n: number, from: string) => `${count(n)} ${n === 1 ? 'file' : 'files'} ${from} didn’t give`,
    (n: number, from: string) => `${count(n)} ${one(n) ? 'fichier' : 'fichiers'} que ${from} n’a pas fournis`,
    (n: number, from: string) => `${count(n)} ${one(n) ? 'arquivo' : 'arquivos'} que o ${from} não forneceu`,
  ],
  filesNamed: [
    (n: number) => `${count(n)} ${n === 1 ? 'file' : 'files'} named, not brought`,
    (n: number) => `${count(n)} ${one(n) ? 'fichier nommé' : 'fichiers nommés'}, non importés`,
    (n: number) => `${count(n)} ${one(n) ? 'arquivo só com o nome, não importado' : 'arquivos só com o nome, não importados'}`,
  ],
  commentsCapped: [
    (n: number) => `${count(n)} ${n === 1 ? 'comment' : 'comments'} past what a task holds`,
    (n: number) => `${count(n)} ${one(n) ? 'commentaire' : 'commentaires'} au-delà de ce qu’une tâche contient`,
    (n: number) => `${count(n)} ${one(n) ? 'comentário' : 'comentários'} além do que uma tarefa comporta`,
  ],
  commentsOlder: [
    (from: string) => `older comments ${from}’s export doesn’t hold`,
    (from: string) => `les commentaires plus anciens, absents de l’export de ${from}`,
    (from: string) => `comentários mais antigos, que a exportação do ${from} não inclui`,
  ],
  flattened: [
    (n: number) => `${count(n)} ${n === 1 ? 'page' : 'pages'} deeper than four folders, in the fourth`,
    (n: number) => `${count(n)} ${one(n) ? 'page' : 'pages'} à plus de quatre dossiers de profondeur, dans le quatrième`,
    (n: number) => `${count(n)} ${one(n) ? 'página' : 'páginas'} com mais de quatro pastas de profundidade, na quarta`,
  ],
  named: [
    (n: number) => `${count(n)} ${n === 1 ? 'task' : 'tasks'} with people kept as names`,
    (n: number) => `${count(n)} ${one(n) ? 'tâche' : 'tâches'} où des personnes restent des noms`,
    (n: number) => `${count(n)} ${one(n) ? 'tarefa' : 'tarefas'} com pessoas mantidas como nomes`,
  ],
  numbersTaken: [
    (numbers: string) => `tasks whose numbers a task here already had (${numbers})`,
    (numbers: string) => `les tâches dont le numéro était déjà pris ici (${numbers})`,
    (numbers: string) => `tarefas cujo número já estava em uso aqui (${numbers})`,
  ],
  partsLeft: [
    (n: number) => `${count(n)} ${n === 1 ? 'subtask' : 'subtasks'} whose task didn’t come`,
    (n: number) => `${count(n)} ${one(n) ? 'sous-tâche dont la tâche n’est pas venue' : 'sous-tâches dont la tâche n’est pas venue'}`,
    (n: number) => `${count(n)} ${one(n) ? 'subtarefa cuja tarefa não veio' : 'subtarefas cuja tarefa não veio'}`,
  ],
  itemsPartial: [
    (n: number, from: string) => `${count(n)} ${n === 1 ? 'task' : 'tasks'} whose comments or files ${from} didn’t give`,
    (n: number, from: string) => `${count(n)} ${one(n) ? 'tâche' : 'tâches'} dont ${from} n’a pas fourni les commentaires ou les fichiers`,
    (n: number, from: string) => `${count(n)} ${one(n) ? 'tarefa' : 'tarefas'} cujos comentários ou arquivos o ${from} não forneceu`,
  ],
  someoneElses: ['Started by someone else', 'Lancée par quelqu’un d’autre', 'Iniciada por outra pessoa'],
  goOnFile: ['Choose the same file to go on.', 'Choisissez le même fichier pour reprendre.', 'Escolha o mesmo arquivo para continuar.'],
  several: [
    (from: string) => `Several people can be on one task, as in ${from}.`,
    (from: string) => `Plusieurs personnes peuvent être sur une même tâche, comme dans ${from}.`,
    (from: string) => `Várias pessoas podem estar em uma tarefa, como no ${from}.`,
  ],
})
