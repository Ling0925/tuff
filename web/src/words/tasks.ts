import { one, say } from '../data/words.js'

/** A project's tasks, the list and the board — `ui/Tasks.tsx`. */
export const TASKS = say({
  /* What each order is called, said on a column while a card is held over
     it: "Sorted by due date". */
  sortDue: ['due date', 'date d’échéance', 'prazo'],
  sortRecent: ['last updated', 'dernière modification', 'última atualização'],
  sortPriority: ['priority', 'priorité', 'prioridade'],
  sortTitle: ['title', 'titre', 'título'],
  sortCycle: ['sprint', 'sprint', 'sprint'],
  sortCreated: ['created date', 'date de création', 'data de criação'],
  sortStart: ['start date', 'date de début', 'data de início'],
  sortStatus: ['status', 'statut', 'status'],

  /* The card. */
  age: [(n: number) => `${n}d`, (n: number) => `${n} j`, (n: number) => `${n} d`],
  sprintFor: [(title: string) => `Sprint for ${title}`, (title: string) => `Sprint de ${title}`, (title: string) => `Sprint de ${title}`],
  created: [(date: string) => `Created ${date}`, (date: string) => `Créée le ${date}`, (date: string) => `Criada em ${date}`],
  updated: [(date: string) => `Updated ${date}`, (date: string) => `Modifiée le ${date}`, (date: string) => `Atualizada em ${date}`],

  /* The way back after a delete. */
  deletedOne: [
    (title: string) => `Deleted ${title}`,
    (title: string) => `Tâche supprimée : ${title}`,
    (title: string) => `Tarefa excluída: ${title}`,
  ],
  deletedMany: [
    (n: number) => `Deleted ${n === 1 ? '1 task' : `${n} tasks`}`,
    (n: number) => (one(n) ? `${n} tâche supprimée` : `${n} tâches supprimées`),
    (n: number) => (one(n) ? `${n} tarefa excluída` : `${n} tarefas excluídas`),
  ],

  /* The bar that says what is taken. */
  selected: [
    (n: number) => `${n} selected`,
    (n: number) => (one(n) ? `${n} sélectionnée` : `${n} sélectionnées`),
    (n: number) => (one(n) ? `${n} selecionada` : `${n} selecionadas`),
  ],
  /** What a menu over the selection is about: "Assignee of 3 tasks". */
  nTasks: [
    (n: number) => (n === 1 ? `${n} task` : `${n} tasks`),
    (n: number) => (one(n) ? `${n} tâche` : `${n} tâches`),
    (n: number) => (one(n) ? `${n} tarefa` : `${n} tarefas`),
  ],

  /* The bands a list is grouped into, when the band has nothing to be named by. */
  noAssignee: ['No assignee', 'Sans responsable', 'Sem responsável'],
  noLabels: ['No labels', 'Sans étiquette', 'Sem etiquetas'],
  noPriority: ['No priority', 'Sans priorité', 'Sem prioridade'],
  noDueDate: ['No due date', 'Sans échéance', 'Sem prazo'],
  dueByToday: ['Due today or earlier', 'Échéance aujourd’hui ou avant', 'Prazo hoje ou antes'],
  dueLater: ['Due later', 'Échéance plus tard', 'Prazo depois'],
  noList: ['No list', 'Sans liste', 'Sem lista'],

  /* The bar over the work. */
  board: ['Board', 'Tableau', 'Quadro'],
  /* What a board's columns are, in its View menu: the lists, or the members.
     Members, as the project's own people are
     called on its Settings and in Linear's and Asana's grouping. */
  columns: ['Columns', 'Colonnes', 'Colunas'],
  columnsLists: ['Status', 'Statut', 'Status'],
  columnsMembers: ['Members', 'Membres', 'Membros'],
  columnsLabels: ['Labels', 'Étiquettes', 'Etiquetas'],
  /* The ring before a card's title on the board of members, for whoever
     cannot see it: the list the task is in. */
  statusIs: [(list: string) => `Status: ${list}`, (list: string) => `Statut : ${list}`, (list: string) => `Status: ${list}`],

  /* A column in the people view. */
  notOnProject: ['Not on this project', 'Hors du projet', 'Fora deste projeto'],
  doneCount: [
    (n: number) => `${n} done`,
    (n: number) => (one(n) ? `${n} terminée` : `${n} terminées`),
    (n: number) => (one(n) ? `${n} concluída` : `${n} concluídas`),
  ],
  openCount: [
    (n: number) => (n === 1 ? '1 open task' : `${n} open tasks`),
    (n: number) => (one(n) ? `${n} tâche en cours` : `${n} tâches en cours`),
    (n: number) => (one(n) ? `${n} tarefa aberta` : `${n} tarefas abertas`),
  ],

  /* A column on the board. */
  expand: [(name: string) => `Expand ${name}`, (name: string) => `Développer la colonne ${name}`, (name: string) => `Expandir ${name}`],
  collapse: [(name: string) => `Collapse ${name}`, (name: string) => `Réduire la colonne ${name}`, (name: string) => `Recolher ${name}`],
  /* The face beside a list an agent takes. */
  takesHere: [
    (name: string) => `${name} takes tasks here`,
    (name: string) => `${name} prend les tâches de cette liste`,
    (name: string) => `${name} assume as tarefas daqui`,
  ],

  noTasks: ['No tasks yet', 'Aucune tâche pour l’instant', 'Nenhuma tarefa ainda'],
  noTasksBody: [
    'Create a task for anything someone needs to do.',
    'Créez une tâche pour tout ce que quelqu’un doit faire.',
    'Crie uma tarefa para qualquer coisa que alguém precise fazer.',
  ],

  /* The View panel. */
  allLists: ['All lists', 'Toutes les listes', 'Todas as listas'],
  grouping: ['Grouping', 'Regroupement', 'Agrupamento'],
  label: ['Label', 'Étiquette', 'Etiqueta'],
  dueDate: ['Due date', 'Échéance', 'Prazo'],
  startDate: ['Start date', 'Date de début', 'Data de início'],
  ordering: ['Ordering', 'Tri', 'Ordenação'],
  manual: ['Manual', 'Manuel', 'Manual'],
  /* The project's lists, in their order. */
  status: ['Status', 'Statut', 'Status'],
  title: ['Title', 'Titre', 'Título'],
  lastUpdated: ['Last updated', 'Dernière modification', 'Última atualização'],
  /* When it was made, newest first. */
  createdOrder: ['Created', 'Date de création', 'Criação'],
  direction: ['Direction', 'Ordre', 'Direção'],
  firstToLast: ['First to last', 'Croissant', 'Crescente'],
  lastToFirst: ['Last to first', 'Décroissant', 'Decrescente'],
  /* Whether a parent's sub-tasks are drawn under it, for the whole list —
     ClickUp's words for the same choice. */
  subTasks: ['Sub-tasks', 'Sous-tâches', 'Subtarefas'],
  expandAll: ['Expand all', 'Tout développer', 'Expandir tudo'],
  collapseAll: ['Collapse all', 'Tout réduire', 'Recolher tudo'],
  /* The arrow at the left of a parent's row, for whoever cannot see it. */
  subTasksOf: [
    (title: string) => `Sub-tasks of ${title}`,
    (title: string) => `Sous-tâches de ${title}`,
    (title: string) => `Subtarefas de ${title}`,
  ],
  showOnRow: ['Show on each row', 'Afficher sur chaque ligne', 'Mostrar em cada linha'],
  showOnCard: ['Show on each card', 'Afficher sur chaque carte', 'Mostrar em cada cartão'],
  number: ['Number', 'Numéro', 'Número'],
  taskNumber: ['Task number', 'Numéro de tâche', 'Número da tarefa'],
  dates: ['Dates', 'Dates', 'Datas'],
  ageSwitch: ['Age', 'Ancienneté', 'Idade'],
  /* The task's first picture at the head of its card. */
  images: ['Images', 'Images', 'Imagens'],
  /* The start of the task's description under its title. */
  description: ['Description', 'Description', 'Descrição'],
  /* A line under the title while an agent's runner works on the task. */
  agentAtWork: ['Agent at work', 'Agent au travail', 'Agente trabalhando'],

  /* Whose work, in the View panel. */
  assignedTo: ['Assigned to', 'Attribuées à', 'Atribuídas a'],
  everyone: ['Everyone', 'Tout le monde', 'Todos'],
  mine: ['Mine', 'Les miennes', 'Minhas'],
  noOne: ['No one', 'Personne', 'Ninguém'],
  noOneByThatName: ['No one by that name.', 'Personne ne porte ce nom.', 'Ninguém com esse nome.'],
  /* A row's and a card's mark while what it waits on is open.
     Asana's "En attente de". */
  waitingOn: [
    (handle: string) => `Waiting on ${handle}`,
    (handle: string) => `En attente de ${handle}`,
    (handle: string) => `Aguardando ${handle}`,
  ],
  waitingOnMore: [
    (handle: string, more: number) => `Waiting on ${handle} +${more}`,
    (handle: string, more: number) => `En attente de ${handle} +${more}`,
    (handle: string, more: number) => `Aguardando ${handle} +${more}`,
  ],

  /* A list dropped on the tasks or pasted into a new task's title.
     Asana's "Create 5 tasks?". */
  dropAList: ['Drop a list to make tasks', 'Déposez une liste pour créer des tâches', 'Solte uma lista para criar tarefas'],
  makeTasksAsk: [
    (n: number) => (n === 1 ? 'Make 1 task?' : `Make ${n} tasks?`),
    (n: number) => (one(n) ? `Créer ${n} tâche ?` : `Créer ${n} tâches ?`),
    (n: number) => (one(n) ? `Criar ${n} tarefa?` : `Criar ${n} tarefas?`),
  ],
  makeTasks: [
    (n: number) => (n === 1 ? 'Make 1 task' : `Make ${n} tasks`),
    (n: number) => (one(n) ? `Créer ${n} tâche` : `Créer ${n} tâches`),
    (n: number) => (one(n) ? `Criar ${n} tarefa` : `Criar ${n} tarefas`),
  ],
  listSays: [
    (tasks: number, parts: number, list: string) =>
      `${tasks === 1 ? '1 task' : `${tasks} tasks`}${parts ? ` and ${parts === 1 ? '1 subtask' : `${parts} subtasks`}` : ''}, in ${list}.`,
    (tasks: number, parts: number, list: string) =>
      `${one(tasks) ? `${tasks} tâche` : `${tasks} tâches`}${parts ? ` et ${one(parts) ? `${parts} sous-tâche` : `${parts} sous-tâches`}` : ''}, dans ${list}.`,
    (tasks: number, parts: number, list: string) =>
      `${one(tasks) ? `${tasks} tarefa` : `${tasks} tarefas`}${parts ? ` e ${one(parts) ? `${parts} subtarefa` : `${parts} subtarefas`}` : ''}, em ${list}.`,
  ],
  tickedGo: [
    (list: string) => `Ticked items go in ${list}.`,
    (list: string) => `Les éléments cochés vont dans ${list}.`,
    (list: string) => `Os itens marcados vão para ${list}.`,
  ],
  listTooLong: [
    (n: number, most: number) => `This list has ${n} items. Up to ${most} can be made at once.`,
    (n: number, most: number) => `Cette liste contient ${n} éléments. ${most} au maximum en une fois.`,
    (n: number, most: number) => `Esta lista tem ${n} itens. É possível criar até ${most} de uma vez.`,
  ],
  listTooLarge: [
    'This file is too large to read as a list.',
    'Ce fichier est trop volumineux pour être lu comme une liste.',
    'Este arquivo é grande demais para ser lido como lista.',
  ],
  listEmpty: ['There are no items in this file.', 'Ce fichier ne contient aucun élément.', 'Não há itens neste arquivo.'],
  fromAList: ['Tasks from a list', 'Tâches à partir d’une liste', 'Tarefas a partir de uma lista'],
  makingTasks: [
    (made: number, n: number) => `Making ${made} of ${n}…`,
    (made: number, n: number) => `Création ${made} sur ${n}…`,
    (made: number, n: number) => `Criando ${made} de ${n}…`,
  ],
  listStopped: [
    (made: number, n: number) => `Stopped after ${made} of ${n}. The rest were not made.`,
    (made: number, n: number) => `Arrêté après ${made} sur ${n}. Le reste n’a pas été créé.`,
    (made: number, n: number) => `Interrompido depois de ${made} de ${n}. O restante não foi criado.`,
  ],
  pasteAsOne: ['Paste as one task', 'Coller comme une seule tâche', 'Colar como uma tarefa'],
  cancel: ['Cancel', 'Annuler', 'Cancelar'],
})
