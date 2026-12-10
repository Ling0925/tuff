import { one, say } from '../data/words.js'

/** The windows a task, a project and an announcement are made in — `ui/New.tsx`. */
export const NEW = say({
  projectName: ['Project name', 'Nom du projet', 'Nome do projeto', '项目名称'],
  waitingForUpload: [
    'Waiting for the upload to finish…',
    'En attente de la fin de l’import…',
    'Aguardando o fim do upload…',
    '正在等待上传完成…',
  ],
  toCreate: ['⌘↵ to create', '⌘↵ pour créer', '⌘↵ para criar', '⌘↵ 创建'],
  /** What the pickers call the task: "Assignee of the new task". */
  theNewTask: ['the new task', 'la nouvelle tâche', 'a nova tarefa', '新任务'],
  taskTitle: ['Task title', 'Titre de la tâche', 'Título da tarefa', '任务标题'],
  noList: ['No list', 'Sans liste', 'Sem lista', '无列表'],
  noOne: ['No one', 'Personne', 'Ninguém', '无人'],
  labels: [
    (n: number) => (n === 1 ? `${n} label` : `${n} labels`),
    (n: number) => (one(n) ? `${n} étiquette` : `${n} étiquettes`),
    (n: number) => (one(n) ? `${n} etiqueta` : `${n} etiquetas`),
    (n: number) => `${n} 个标签`,
  ],
  dueOfNewTask: ['Due date of the new task', 'Échéance de la nouvelle tâche', 'Prazo da nova tarefa', '新任务的截止日期'],
  startOfNewTask: ['Start date of the new task', 'Date de début de la nouvelle tâche', 'Data de início da nova tarefa', '新任务的开始日期'],
  postTitle: ['Announcement title', 'Titre de l’annonce', 'Título do comunicado', '公告标题'],
  writePost: ['Write your announcement…', 'Rédigez votre annonce…', 'Escreva seu comunicado…', '撰写你的公告…'],
  /* The announcement's two ways out. Basecamp's
     "Post this message" and "Save as a draft", said short. */
  post: ['Post', 'Publier', 'Publicar', '发布'],
  saveDraft: ['Save draft', 'Enregistrer le brouillon', 'Salvar rascunho', '保存草稿'],
  toPost: ['⌘↵ to post', '⌘↵ pour publier', '⌘↵ para publicar', '⌘↵ 发布'],
  /* The switch beside Create that keeps the window open for the next
     task — Linear's words for it. */
  createMore: ['Create more', 'Créer d’autres', 'Criar outras', '继续创建'],
  taskCreated: ['Task created', 'Tâche créée', 'Tarefa criada', '任务已创建'],
  openIt: ['Open', 'Ouvrir', 'Abrir', '打开'],
  /* The head's second half, which picks a template.
     "Template" and "modèle", as Asana and Notion say it. */
  startFrom: ['Start from a template', 'Partir d’un modèle', 'Começar de um modelo'],
  noTemplates: ['No templates yet', 'Aucun modèle pour l’instant', 'Nenhum modelo ainda'],
  noTemplatesHint: [
    'Save a task as a template from its ⋯ menu.',
    'Enregistrez une tâche comme modèle depuis son menu ⋯.',
    'Salve uma tarefa como modelo pelo menu ⋯ dela.',
  ],
  templateOptions: [(name: string) => `Options for ${name}`, (name: string) => `Options de ${name}`, (name: string) => `Opções de ${name}`],
  templateName: ['Template name', 'Nom du modèle', 'Nome do modelo'],
  rename: ['Rename', 'Renommer', 'Renomear'],
  deleteTemplate: ['Delete template', 'Supprimer le modèle', 'Excluir modelo'],
  /* Under the facts, when the template has subtasks: they are made with the task. */
  addsSubtasks: [
    (n: number) => (n === 1 ? 'Adds 1 subtask' : `Adds ${n} subtasks`),
    (n: number) => (one(n) ? `Ajoute ${n} sous-tâche` : `Ajoute ${n} sous-tâches`),
    (n: number) => (one(n) ? `Adiciona ${n} subtarefa` : `Adiciona ${n} subtarefas`),
  ],
})
