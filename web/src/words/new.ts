import { one, say } from '../data/words.js'

/** The windows a task, a project and an announcement are made in — `ui/New.tsx`. */
export const NEW = say({
  projectName: ['Project name', 'Nom du projet', 'Nome do projeto'],
  waitingForUpload: ['Waiting for the upload to finish…', 'En attente de la fin de l’import…', 'Aguardando o fim do upload…'],
  toCreate: ['⌘↵ to create', '⌘↵ pour créer', '⌘↵ para criar'],
  /** What the pickers call the task: "Assignee of the new task". */
  theNewTask: ['the new task', 'la nouvelle tâche', 'a nova tarefa'],
  taskTitle: ['Task title', 'Titre de la tâche', 'Título da tarefa'],
  noList: ['No list', 'Sans liste', 'Sem lista'],
  noOne: ['No one', 'Personne', 'Ninguém'],
  labels: [
    (n: number) => (n === 1 ? `${n} label` : `${n} labels`),
    (n: number) => (one(n) ? `${n} étiquette` : `${n} étiquettes`),
    (n: number) => (one(n) ? `${n} etiqueta` : `${n} etiquetas`),
  ],
  dueOfNewTask: ['Due date of the new task', 'Échéance de la nouvelle tâche', 'Prazo da nova tarefa'],
  startOfNewTask: ['Start date of the new task', 'Date de début de la nouvelle tâche', 'Data de início da nova tarefa'],
  postTitle: ['Announcement title', 'Titre de l’annonce', 'Título do comunicado'],
  writePost: ['Write your announcement…', 'Rédigez votre annonce…', 'Escreva seu comunicado…'],
  /* The announcement's two ways out. Basecamp's
     "Post this message" and "Save as a draft", said short. */
  post: ['Post', 'Publier', 'Publicar'],
  saveDraft: ['Save draft', 'Enregistrer le brouillon', 'Salvar rascunho'],
  toPost: ['⌘↵ to post', '⌘↵ pour publier', '⌘↵ para publicar'],
  /* The switch beside Create that keeps the window open for the next
     task — Linear's words for it. */
  createMore: ['Create more', 'Créer d’autres', 'Criar outras'],
  taskCreated: ['Task created', 'Tâche créée', 'Tarefa criada'],
  openIt: ['Open', 'Ouvrir', 'Abrir'],
})
