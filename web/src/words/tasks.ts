import { one, say, todoPt } from '../data/words.js'

/** A project's tasks, the list and the board — `ui/Tasks.tsx`. */
export const TASKS = say({
  /* What each order is called, said on a column while a card is held over
     it: "Sorted by due date". */
  sortDue: ['due date', 'date d’échéance', todoPt('due date')],
  sortRecent: ['last updated', 'dernière modification', todoPt('last updated')],
  sortPriority: ['priority', 'priorité', todoPt('priority')],
  sortTitle: ['title', 'titre', todoPt('title')],
  sortCycle: ['sprint', 'sprint', todoPt('sprint')],
  sortCreated: ['created date', 'date de création', todoPt('created date')],
  sortStart: ['start date', 'date de début', todoPt('start date')],

  /* The card. */
  age: [(n: number) => `${n}d`, (n: number) => `${n} j`, todoPt((n: number) => `${n}d`)],
  sprintFor: [
    (title: string) => `Sprint for ${title}`,
    (title: string) => `Sprint de ${title}`,
    todoPt((title: string) => `Sprint for ${title}`),
  ],
  created: [(date: string) => `Created ${date}`, (date: string) => `Créée le ${date}`, todoPt((date: string) => `Created ${date}`)],
  updated: [(date: string) => `Updated ${date}`, (date: string) => `Modifiée le ${date}`, todoPt((date: string) => `Updated ${date}`)],

  /* The way back after a delete. */
  deletedOne: [
    (title: string) => `Deleted ${title}`,
    (title: string) => `Tâche supprimée : ${title}`,
    todoPt((title: string) => `Deleted ${title}`),
  ],
  deletedMany: [
    (n: number) => `Deleted ${n === 1 ? '1 task' : `${n} tasks`}`,
    (n: number) => (one(n) ? `${n} tâche supprimée` : `${n} tâches supprimées`),
    todoPt((n: number) => `Deleted ${n === 1 ? '1 task' : `${n} tasks`}`),
  ],

  /* The bar that says what is taken. */
  selected: [
    (n: number) => `${n} selected`,
    (n: number) => (one(n) ? `${n} sélectionnée` : `${n} sélectionnées`),
    todoPt((n: number) => `${n} selected`),
  ],
  /** What a menu over the selection is about: "Assignee of 3 tasks". */
  nTasks: [
    (n: number) => (n === 1 ? `${n} task` : `${n} tasks`),
    (n: number) => (one(n) ? `${n} tâche` : `${n} tâches`),
    todoPt((n: number) => (n === 1 ? `${n} task` : `${n} tasks`)),
  ],

  /* The bands a list is grouped into, when the band has nothing to be named by. */
  noAssignee: ['No assignee', 'Sans responsable', todoPt('No assignee')],
  noLabels: ['No labels', 'Sans étiquette', todoPt('No labels')],
  noPriority: ['No priority', 'Sans priorité', todoPt('No priority')],
  noDueDate: ['No due date', 'Sans échéance', todoPt('No due date')],
  dueByToday: ['Due today or earlier', 'Échéance aujourd’hui ou avant', todoPt('Due today or earlier')],
  dueLater: ['Due later', 'Échéance plus tard', todoPt('Due later')],
  noList: ['No list', 'Sans liste', todoPt('No list')],

  /* The bar over the work. */
  board: ['Board', 'Tableau', todoPt('Board')],
  /* What a board's columns are, in its View menu: the lists, or the members.
     Members, as the project's own people are
     called on its Settings and in Linear's and Asana's grouping. */
  columns: ['Columns', 'Colonnes', todoPt('Columns')],
  columnsLists: ['Status', 'Statut', todoPt('Status')],
  columnsMembers: ['Members', 'Membres', todoPt('Members')],
  columnsLabels: ['Labels', 'Étiquettes', todoPt('Labels')],
  /* The ring before a card's title on the board of members, for whoever
     cannot see it: the list the task is in. */
  statusIs: [(list: string) => `Status: ${list}`, (list: string) => `Statut : ${list}`, todoPt((list: string) => `Status: ${list}`)],

  /* A column in the people view. */
  notOnProject: ['Not on this project', 'Hors du projet', todoPt('Not on this project')],
  doneCount: [(n: number) => `${n} done`, (n: number) => (one(n) ? `${n} terminée` : `${n} terminées`), todoPt((n: number) => `${n} done`)],
  openCount: [
    (n: number) => (n === 1 ? '1 open task' : `${n} open tasks`),
    (n: number) => (one(n) ? `${n} tâche en cours` : `${n} tâches en cours`),
    todoPt((n: number) => (n === 1 ? '1 open task' : `${n} open tasks`)),
  ],

  /* A column on the board. */
  expand: [
    (name: string) => `Expand ${name}`,
    (name: string) => `Développer la colonne ${name}`,
    todoPt((name: string) => `Expand ${name}`),
  ],
  collapse: [
    (name: string) => `Collapse ${name}`,
    (name: string) => `Réduire la colonne ${name}`,
    todoPt((name: string) => `Collapse ${name}`),
  ],
  /* The face beside a list an agent takes. */
  takesHere: [
    (name: string) => `${name} takes tasks here`,
    (name: string) => `${name} prend les tâches de cette liste`,
    todoPt((name: string) => `${name} takes tasks here`),
  ],

  noTasks: ['No tasks yet', 'Aucune tâche pour l’instant', todoPt('No tasks yet')],
  noTasksBody: [
    'Create a task for anything someone needs to do.',
    'Créez une tâche pour tout ce que quelqu’un doit faire.',
    todoPt('Create a task for anything someone needs to do.'),
  ],

  /* The View panel. */
  allLists: ['All lists', 'Toutes les listes', todoPt('All lists')],
  grouping: ['Grouping', 'Regroupement', todoPt('Grouping')],
  label: ['Label', 'Étiquette', todoPt('Label')],
  dueDate: ['Due date', 'Échéance', todoPt('Due date')],
  startDate: ['Start date', 'Date de début', todoPt('Start date')],
  ordering: ['Ordering', 'Tri', todoPt('Ordering')],
  manual: ['Manual', 'Manuel', todoPt('Manual')],
  title: ['Title', 'Titre', todoPt('Title')],
  lastUpdated: ['Last updated', 'Dernière modification', todoPt('Last updated')],
  /* When it was made, newest first. */
  createdOrder: ['Created', 'Date de création', todoPt('Created')],
  direction: ['Direction', 'Ordre', todoPt('Direction')],
  firstToLast: ['First to last', 'Croissant', todoPt('First to last')],
  lastToFirst: ['Last to first', 'Décroissant', todoPt('Last to first')],
  showOnRow: ['Show on each row', 'Afficher sur chaque ligne', todoPt('Show on each row')],
  showOnCard: ['Show on each card', 'Afficher sur chaque carte', todoPt('Show on each card')],
  number: ['Number', 'Numéro', todoPt('Number')],
  taskNumber: ['Task number', 'Numéro de tâche', todoPt('Task number')],
  dates: ['Dates', 'Dates', todoPt('Dates')],
  ageSwitch: ['Age', 'Ancienneté', todoPt('Age')],
  /* The task's first picture at the head of its card. */
  images: ['Images', 'Images', todoPt('Images')],
  /* The start of the task's description under its title. */
  description: ['Description', 'Description', todoPt('Description')],
  /* A line under the title while an agent's runner works on the task. */
  agentAtWork: ['Agent at work', 'Agent au travail', todoPt('Agent at work')],

  /* Whose work, in the View panel. */
  assignedTo: ['Assigned to', 'Attribuées à', todoPt('Assigned to')],
  everyone: ['Everyone', 'Tout le monde', todoPt('Everyone')],
  mine: ['Mine', 'Les miennes', todoPt('Mine')],
  noOne: ['No one', 'Personne', todoPt('No one')],
  noOneByThatName: ['No one by that name.', 'Personne ne porte ce nom.', todoPt('No one by that name.')],
  /* A row's and a card's mark while what it waits on is open.
     Asana's "En attente de". */
  waitingOn: [
    (handle: string) => `Waiting on ${handle}`,
    (handle: string) => `En attente de ${handle}`,
    todoPt((handle: string) => `Waiting on ${handle}`),
  ],
  waitingOnMore: [
    (handle: string, more: number) => `Waiting on ${handle} +${more}`,
    (handle: string, more: number) => `En attente de ${handle} +${more}`,
    todoPt((handle: string, more: number) => `Waiting on ${handle} +${more}`),
  ],

  /* A list dropped on the tasks or pasted into a new task's title.
     Asana's "Create 5 tasks?". */
  dropAList: ['Drop a list to make tasks', 'Déposez une liste pour créer des tâches', todoPt('Drop a list to make tasks')],
  makeTasksAsk: [
    (n: number) => (n === 1 ? 'Make 1 task?' : `Make ${n} tasks?`),
    (n: number) => (one(n) ? `Créer ${n} tâche ?` : `Créer ${n} tâches ?`),
    todoPt((n: number) => (n === 1 ? 'Make 1 task?' : `Make ${n} tasks?`)),
  ],
  makeTasks: [
    (n: number) => (n === 1 ? 'Make 1 task' : `Make ${n} tasks`),
    (n: number) => (one(n) ? `Créer ${n} tâche` : `Créer ${n} tâches`),
    todoPt((n: number) => (n === 1 ? 'Make 1 task' : `Make ${n} tasks`)),
  ],
  listSays: [
    (tasks: number, parts: number, list: string) =>
      `${tasks === 1 ? '1 task' : `${tasks} tasks`}${parts ? ` and ${parts === 1 ? '1 subtask' : `${parts} subtasks`}` : ''}, in ${list}.`,
    (tasks: number, parts: number, list: string) =>
      `${one(tasks) ? `${tasks} tâche` : `${tasks} tâches`}${parts ? ` et ${one(parts) ? `${parts} sous-tâche` : `${parts} sous-tâches`}` : ''}, dans ${list}.`,
    todoPt(
      (tasks: number, parts: number, list: string) =>
        `${tasks === 1 ? '1 task' : `${tasks} tasks`}${parts ? ` and ${parts === 1 ? '1 subtask' : `${parts} subtasks`}` : ''}, in ${list}.`,
    ),
  ],
  tickedGo: [
    (list: string) => `Ticked items go in ${list}.`,
    (list: string) => `Les éléments cochés vont dans ${list}.`,
    todoPt((list: string) => `Ticked items go in ${list}.`),
  ],
  listTooLong: [
    (n: number, most: number) => `This list has ${n} items. Up to ${most} can be made at once.`,
    (n: number, most: number) => `Cette liste contient ${n} éléments. ${most} au maximum en une fois.`,
    todoPt((n: number, most: number) => `This list has ${n} items. Up to ${most} can be made at once.`),
  ],
  listTooLarge: [
    'This file is too large to read as a list.',
    'Ce fichier est trop volumineux pour être lu comme une liste.',
    todoPt('This file is too large to read as a list.'),
  ],
  listEmpty: ['There are no items in this file.', 'Ce fichier ne contient aucun élément.', todoPt('There are no items in this file.')],
  fromAList: ['Tasks from a list', 'Tâches à partir d’une liste', todoPt('Tasks from a list')],
  makingTasks: [
    (made: number, n: number) => `Making ${made} of ${n}…`,
    (made: number, n: number) => `Création ${made} sur ${n}…`,
    todoPt((made: number, n: number) => `Making ${made} of ${n}…`),
  ],
  listStopped: [
    (made: number, n: number) => `Stopped after ${made} of ${n}. The rest were not made.`,
    (made: number, n: number) => `Arrêté après ${made} sur ${n}. Le reste n’a pas été créé.`,
    todoPt((made: number, n: number) => `Stopped after ${made} of ${n}. The rest were not made.`),
  ],
  pasteAsOne: ['Paste as one task', 'Coller comme une seule tâche', todoPt('Paste as one task')],
  cancel: ['Cancel', 'Annuler', todoPt('Cancel')],
})
