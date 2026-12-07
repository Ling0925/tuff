import { one, say, todoPt } from '../data/words.js'

/** The windows a task, a project and an announcement are made in — `ui/New.tsx`. */
export const NEW = say({
  projectName: ['Project name', 'Nom du projet', todoPt('Project name')],
  waitingForUpload: ['Waiting for the upload to finish…', 'En attente de la fin de l’import…', todoPt('Waiting for the upload to finish…')],
  toCreate: ['⌘↵ to create', '⌘↵ pour créer', todoPt('⌘↵ to create')],
  /** What the pickers call the task: "Assignee of the new task". */
  theNewTask: ['the new task', 'la nouvelle tâche', todoPt('the new task')],
  taskTitle: ['Task title', 'Titre de la tâche', todoPt('Task title')],
  noList: ['No list', 'Sans liste', todoPt('No list')],
  noOne: ['No one', 'Personne', todoPt('No one')],
  labels: [
    (n: number) => (n === 1 ? `${n} label` : `${n} labels`),
    (n: number) => (one(n) ? `${n} étiquette` : `${n} étiquettes`),
    todoPt((n: number) => (n === 1 ? `${n} label` : `${n} labels`)),
  ],
  dueOfNewTask: ['Due date of the new task', 'Échéance de la nouvelle tâche', todoPt('Due date of the new task')],
  startOfNewTask: ['Start date of the new task', 'Date de début de la nouvelle tâche', todoPt('Start date of the new task')],
  postTitle: ['Announcement title', 'Titre de l’annonce', todoPt('Announcement title')],
  writePost: ['Write your announcement…', 'Rédigez votre annonce…', todoPt('Write your announcement…')],
  /* The announcement's two ways out. Basecamp's
     "Post this message" and "Save as a draft", said short. */
  post: ['Post', 'Publier', todoPt('Post')],
  saveDraft: ['Save draft', 'Enregistrer le brouillon', todoPt('Save draft')],
  toPost: ['⌘↵ to post', '⌘↵ pour publier', todoPt('⌘↵ to post')],
  /* The switch beside Create that keeps the window open for the next
     task — Linear's words for it. */
  createMore: ['Create more', 'Créer d’autres', todoPt('Create more')],
  taskCreated: ['Task created', 'Tâche créée', todoPt('Task created')],
  openIt: ['Open', 'Ouvrir', todoPt('Open')],
})
