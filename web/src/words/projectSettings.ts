import { one, say } from '../data/words.js'

/** A project's settings — `ui/ProjectSettings.tsx`. */
export const PROJECT_SETTINGS = say({
  endBeforeStart: [
    'The end date can’t be before the start date.',
    'La date de fin ne peut pas précéder la date de début.',
    'A data de término não pode ser anterior à data de início.',
    '结束日期不能早于开始日期。',
  ],
  nameOf: [
    (name: string) => `Name of ${name}`,
    (name: string) => `Nom de ${name}`,
    (name: string) => `Nome de ${name}`,
    (name: string) => `${name} 的名称`,
  ],
  startOf: [
    (name: string) => `Start of ${name}`,
    (name: string) => `Début de ${name}`,
    (name: string) => `Início de ${name}`,
    (name: string) => `${name} 的开始`,
  ],
  endOf: [
    (name: string) => `End of ${name}`,
    (name: string) => `Fin de ${name}`,
    (name: string) => `Fim de ${name}`,
    (name: string) => `${name} 的结束`,
  ],
  tasks: [
    (n: number) => (n === 1 ? '1 task' : `${n} tasks`),
    (n: number) => `${n} ${one(n) ? 'tâche' : 'tâches'}`,
    (n: number) => `${n} ${one(n) ? 'tarefa' : 'tarefas'}`,
    (n: number) => `${n} 个任务`,
  ],
  removeKeepTasks: ['Remove, keep tasks', 'Retirer, garder les tâches', 'Remover e manter as tarefas', '移除，保留任务'],
  couldNotAddSprint: [
    'Couldn’t add the sprint. Try again.',
    'Impossible d’ajouter le sprint. Réessayez.',
    'Não foi possível adicionar o sprint. Tente novamente.',
    '无法添加迭代，请重试。',
  ],
  sprintName: ['Sprint name', 'Nom du sprint', 'Nome do sprint', '迭代名称'],
  starts: ['Starts', 'Début', 'Início', '开始'],
  sprintStarts: ['Sprint starts', 'Début du sprint', 'Início do sprint', '迭代开始'],
  ends: ['Ends', 'Fin', 'Fim', '结束'],
  sprintEnds: ['Sprint ends', 'Fin du sprint', 'Fim do sprint', '迭代结束'],

  changeIcon: ['Change icon', 'Changer l’icône', 'Alterar ícone', '更改图标'],
  change: ['Change', 'Changer', 'Alterar', '更改'],
  uploadPicture: ['Upload picture', 'Importer une image', 'Fazer upload de imagem', '上传图片'],
  couldNotUpload: [
    'Couldn’t upload. Try again.',
    'Impossible d’importer. Réessayez.',
    'Não foi possível fazer o upload. Tente novamente.',
    '上传失败，请重试。',
  ],
  default: ['Default', 'Par défaut', 'Padrão', '默认'],

  toolsHint: [
    'Turn off any tools this project doesn’t need. All five are on by default.',
    'Désactivez les outils dont ce projet n’a pas besoin. Les cinq sont activés par défaut.',
    'Desative as ferramentas de que este projeto não precisa. As cinco vêm ativadas por padrão.',
    '关闭此项目不需要的工具。默认五项全部开启。',
  ],
  /* Incoming webhooks that create tasks. */
  hooksHint: [
    'Create a task each time Sentry, Vercel, GitHub Actions or another tool reports a failure.',
    'Créez une tâche chaque fois que Sentry, Vercel, GitHub Actions ou un autre outil signale un échec.',
    'Crie uma tarefa sempre que o Sentry, a Vercel, o GitHub Actions ou outra ferramenta relatar uma falha.',
  ],
  listsHint: [
    'The stages a task moves through. A task moved into the list with the Finished icon is marked done.',
    'Les étapes par lesquelles passe une tâche. Une tâche déplacée dans la liste à l’icône Terminée est marquée comme terminée.',
    'As etapas pelas quais uma tarefa passa. Uma tarefa movida para a lista com o ícone Concluída é marcada como concluída.',
    '任务经历的阶段。移动到「已完成」图标列表中的任务会被标记为完成。',
  ],
  /* The agent that takes a list's new tasks. */
  listAgentOf: [
    (list: string) => `Agent that takes tasks in ${list}`,
    (list: string) => `Agent qui prend les tâches de ${list}`,
    (list: string) => `Agente que assume as tarefas de ${list}`,
    (list: string) => `负责 ${list} 新任务的代理`,
  ],
  /* A task moved here is given to it whoever has it — the agent of the list
     it left coming off — so lists in a row are a pipeline. */
  listAgentSaid: [
    (name: string) => `Tasks that come here go to ${name}. The agent of the list a task leaves comes off it.`,
    (name: string) => `Les tâches qui arrivent ici sont attribuées à ${name}. L’agent de la liste que la tâche quitte en est retiré.`,
    (name: string) => `As tarefas que chegam aqui vão para ${name}. O agente da lista que a tarefa deixa é retirado dela.`,
    (name: string) => `此列表中没有负责人的新任务将交给 ${name}。`,
  ],
  listAgentGone: [
    (name: string) => `${name} isn’t on this project anymore, so new tasks here aren’t assigned to anyone.`,
    (name: string) => `${name} ne fait plus partie de ce projet : les nouvelles tâches de cette liste ne sont attribuées à personne.`,
    (name: string) => `${name} não está mais neste projeto, então as novas tarefas daqui não são atribuídas a ninguém.`,
    (name: string) => `${name} 已不在该项目中，因此此列表的新任务不会指派给任何人。`,
  ],
  /* Its agent may only read: a step it cannot take. */
  listAgentReadOnly: [
    (name: string) => `${name} can only read, so tasks that come here aren’t assigned to it.`,
    (name: string) => `${name} peut seulement lire : les tâches qui arrivent ici ne lui sont pas attribuées.`,
    (name: string) => `${name} só pode ler, então as tarefas que chegam aqui não são atribuídas a ele.`,
  ],
  theAgent: ['The agent', 'L’agent', 'O agente', '该代理'],
  labelsHint: [
    'What kind of work a task is. Each project has its own labels, and new projects start with Bug, Feature and Improvement.',
    'Le type de travail d’une tâche. Chaque projet a ses propres étiquettes, et un nouveau projet commence avec Bug, Fonctionnalité et Amélioration.',
    'Que tipo de trabalho é uma tarefa. Cada projeto tem as próprias etiquetas, e os novos projetos começam com Bug, Recurso e Melhoria.',
    '任务的类型。每个项目有自己的标签，新项目默认带有「缺陷」「功能」和「改进」。',
  ],
  sprintsHint: [
    'A sprint is a named date range you can add tasks to. Sprints don’t start or end on their own: tasks stay in a sprint after its dates pass, until someone moves them.',
    'Un sprint est une période nommée à laquelle vous pouvez ajouter des tâches. Un sprint ne commence ni ne se termine tout seul : les tâches y restent une fois ses dates passées, jusqu’à ce que quelqu’un les déplace.',
    'Um sprint é um período com nome ao qual você pode adicionar tarefas. Os sprints não começam nem terminam sozinhos: as tarefas continuam no sprint depois que as datas passam, até alguém movê-las.',
    '迭代是一个有名称的日期范围，可以往里面加任务。迭代不会自动开始或结束：日期过后任务仍留在迭代中，直到有人移动它们。',
  ],
  peopleHint: [
    'Add people who are already in the workspace; someone new needs an invitation first. Choose what each person can do in this project.',
    'Ajoutez des personnes déjà présentes dans l’espace de travail ; une nouvelle personne doit d’abord être invitée. Choisissez ce que chacun peut faire dans ce projet.',
    'Adicione pessoas que já estão no espaço de trabalho; alguém novo precisa ser convidado primeiro. Escolha o que cada pessoa pode fazer neste projeto.',
    '添加已在工作区中的成员；新成员需要先收到邀请。为每个人选择其在此项目中的权限。',
  ],
  addPeople: ['Add people', 'Ajouter des personnes', 'Adicionar pessoas', '添加成员'],
  everyoneIsHere: [
    'Everyone in the workspace is here.',
    'Tout l’espace de travail est déjà là.',
    'Todos do espaço de trabalho já estão aqui.',
    '工作区中的所有成员都已加入。',
  ],
  inviteSomeoneNew: ['Invite someone new', 'Inviter une nouvelle personne', 'Convidar alguém novo', '邀请新成员'],
  hoursHint: [
    'Time logged on this project’s tasks, by person. To log time, open a task.',
    'Le temps saisi sur les tâches de ce projet, par personne. Pour saisir du temps, ouvrez une tâche.',
    'Tempo registrado nas tarefas deste projeto, por pessoa. Para registrar tempo, abra uma tarefa.',
    '此项目任务上的工时，按人统计。要记录工时，请打开一个任务。',
  ],
  aiUsage: ['AI usage', 'Utilisation de l’IA', 'Uso de IA', 'AI 用量'],
  aiUsageHint: [
    'Tokens and cost that AI tools reported on this project’s tasks, by person and tool.',
    'Les jetons et le coût signalés par les outils d’IA sur les tâches de ce projet, par personne et par outil.',
    'Tokens e custo informados pelas ferramentas de IA nas tarefas deste projeto, por pessoa e por ferramenta.',
    'AI 工具在此项目任务上报告的令牌数与费用，按人和工具统计。',
  ],
  aiTotal: ['Total', 'Total', 'Total', '总计'],
  aiBudget: ['AI budget', 'Budget IA', 'Orçamento de IA'],
  aiBudgetHint: [
    'A monthly limit on what AI tools spend on this project. You and the owner are told at 80% and at the limit. At the limit, agents don’t start new runs until the budget is raised or the month ends.',
    'Une limite mensuelle des dépenses d’IA sur ce projet. Vous et le propriétaire êtes prévenus à 80 % et à la limite. À la limite, les agents ne lancent plus d’exécutions jusqu’à ce que le budget soit augmenté ou que le mois se termine.',
    'Um limite mensal para o que as ferramentas de IA gastam neste projeto. Você e o proprietário são avisados em 80% e no limite. No limite, os agentes não iniciam novas execuções até o orçamento aumentar ou o mês acabar.',
  ],
  aiNoBudget: ['No budget', 'Aucun budget', 'Sem orçamento'],
  aiSetBudget: ['Set a budget', 'Définir un budget', 'Definir um orçamento'],
  aiTokensField: ['Tokens a month', 'Jetons par mois', 'Tokens por mês'],
  aiDollarsField: ['Dollars a month', 'Dollars par mois', 'Dólares por mês'],
  aiSave: ['Save', 'Enregistrer', 'Salvar'],
  aiTurnOff: ['Remove budget', 'Supprimer le budget', 'Remover orçamento'],
  aiCouldNotSave: [
    'Couldn’t save the budget. Try again.',
    'Impossible d’enregistrer le budget. Réessayez.',
    'Não foi possível salvar o orçamento. Tente novamente.',
  ],
  aiGiveOne: ['Enter tokens, dollars or both.', 'Saisissez des jetons, des dollars ou les deux.', 'Informe tokens, dólares ou os dois.'],
  aiThisMonth: [(month: string) => `${month} so far`, (month: string) => `${month} jusqu’ici`, (month: string) => `${month} até agora`],
  aiOf: [
    (spent: string, limit: string) => `${spent} of ${limit}`,
    (spent: string, limit: string) => `${spent} sur ${limit}`,
    (spent: string, limit: string) => `${spent} de ${limit}`,
  ],
  aiReached: [
    'Used up. Agents on this project won’t start new runs until the budget is raised or the month ends.',
    'Épuisé. Les agents de ce projet ne lancent plus d’exécutions jusqu’à ce que le budget soit augmenté ou que le mois se termine.',
    'Esgotado. Os agentes deste projeto não vão iniciar novas execuções até o orçamento aumentar ou o mês acabar.',
  ],
  aiByWho: ['By who', 'Par personne', 'Por pessoa'],
  aiByTool: ['By tool', 'Par outil', 'Por ferramenta'],
  aiConnectedBy: [
    (name: string) => `connected by ${name}`,
    (name: string) => `connecté par ${name}`,
    (name: string) => `conectado por ${name}`,
  ],
  aiNothingYet: ['Nothing spent this month.', 'Rien de dépensé ce mois-ci.', 'Nada gasto este mês.'],
  tokens: [(n: string) => `${n} tokens`, (n: string) => `${n} jetons`, (n: string) => `${n} tokens`, (n: string) => `${n} 个令牌`],
  templateHint: [
    'Makes a new project with the same tools, lists, labels and tasks. Due dates aren’t copied, and no task is marked done.',
    'Crée un nouveau projet avec les mêmes outils, listes, étiquettes et tâches. Les échéances ne sont pas copiées, et aucune tâche n’est marquée comme terminée.',
    'Cria um novo projeto com as mesmas ferramentas, listas, etiquetas e tarefas. Os prazos não são copiados, e nenhuma tarefa é marcada como concluída.',
    '用相同的工具、列表、标签和任务创建新项目。截止日期不会复制，也没有任务会被标记为已完成。',
  ],
  importHead: ['Import tasks', 'Importer des tâches', 'Importar tarefas', '导入任务'],
  importFromCsv: ['From a CSV file', 'Depuis un fichier CSV', 'De um arquivo CSV', '从 CSV 文件导入'],
  importHint: [
    'Export from Jira, Asana, Linear or any spreadsheet as CSV. You’ll choose which column is which before anything is added.',
    'Exportez depuis Jira, Asana, Linear ou un tableur au format CSV. Vous choisirez à quoi correspond chaque colonne avant tout ajout.',
    'Exporte do Jira, Asana, Linear ou de qualquer planilha em CSV. Você escolhe o que é cada coluna antes de qualquer coisa ser adicionada.',
    '从 Jira、Asana、Linear 或任何表格导出为 CSV。添加前你可以选择每一列对应的字段。',
  ],
  chooseFile: ['Choose file', 'Choisir un fichier', 'Escolher arquivo', '选择文件'],
  importEmpty: [
    'That file has no rows to import.',
    'Ce fichier ne contient aucune ligne à importer.',
    'Esse arquivo não tem linhas para importar.',
    '该文件没有可导入的行。',
  ],
  importRows: [
    (n: number) => `${n} ${n === 1 ? 'row' : 'rows'} found`,
    (n: number) => `${n} ${n === 1 ? 'ligne trouvée' : 'lignes trouvées'}`,
    (n: number) => `${n} ${n === 1 ? 'linha encontrada' : 'linhas encontradas'}`,
    (n: number) => `找到 ${n} 行`,
  ],
  importN: [
    (n: number) => `Import ${n} ${n === 1 ? 'task' : 'tasks'}`,
    (n: number) => `Importer ${n} ${n === 1 ? 'tâche' : 'tâches'}`,
    (n: number) => `Importar ${n} ${n === 1 ? 'tarefa' : 'tarefas'}`,
    (n: number) => `导入 ${n} 个任务`,
  ],
  importing: [
    (n: number) => `Importing… ${n}`,
    (n: number) => `Importation… ${n}`,
    (n: number) => `Importando… ${n}`,
    (n: number) => `正在导入… ${n}`,
  ],
  importDone: [
    (n: number) => `${n} ${n === 1 ? 'task' : 'tasks'} imported.`,
    (n: number) => `${n} ${n === 1 ? 'tâche importée' : 'tâches importées'}.`,
    (n: number) => `${n} ${n === 1 ? 'tarefa importada' : 'tarefas importadas'}.`,
    (n: number) => `已导入 ${n} 个任务。`,
  ],
  importStopped: [
    (n: number) => `Stopped after ${n}.`,
    (n: number) => `Arrêté après ${n}.`,
    (n: number) => `Interrompido depois de ${n}.`,
    (n: number) => `在第 ${n} 行后停止。`,
  ],
  statusesHint: [
    'Where each status in the file goes',
    'Où va chaque statut du fichier',
    'Para onde vai cada status do arquivo',
    '文件中每个状态对应的去向',
  ],
  colTitle: ['Title', 'Titre', 'Título', '标题'],
  colBody: ['Description', 'Description', 'Descrição', '描述'],
  colStatus: ['Status', 'Statut', 'Status', '状态'],
  colAssignee: ['Assignee', 'Responsable', 'Responsável', '负责人'],
  colDue: ['Due date', 'Échéance', 'Prazo', '截止日期'],
  colPriority: ['Priority', 'Priorité', 'Prioridade', '优先级'],
  colLabels: ['Labels', 'Étiquettes', 'Etiquetas', '标签'],
  colKey: ['Old key', 'Ancienne clé', 'Chave antiga', '旧编号'],
  colNone: ['—', '—', '—', '—'],
  triageHead: ['Triage', 'Triage', 'Triagem', '分诊'],
  triageOn: ['Triage new tasks', 'Trier les nouvelles tâches', 'Fazer triagem das novas tarefas', '分诊新任务'],
  triageHint: [
    'Tasks from GitHub, chat and agents wait in a Triage list until someone accepts, declines or marks them as duplicates.',
    'Les tâches venues de GitHub, du chat et des agents attendent dans une liste Triage qu’on les accepte, les refuse ou les marque comme doublons.',
    'Tarefas vindas do GitHub, do chat e de agentes aguardam em uma lista Triage até alguém aceitá-las, recusá-las ou marcá-las como duplicadas.',
    '来自 GitHub、聊天和代理的任务会在「分诊」列表中等待，直到有人接受、拒绝或标为重复。',
  ],
  /* Several people on a task, or one. */
  severalHead: ['Assignees', 'Responsables', 'Responsáveis', '负责人'],
  /* The project's week. */
  weekHead: ['Calendar', 'Calendrier', 'Calendário', '日历'],
  weekStarts: ['Week starts on', 'La semaine commence le', 'A semana começa em', '一周开始于'],
  weekend: ['Weekend', 'Week-end', 'Fim de semana', '周末'],
  weekendHint: [
    'Days shown as days off in calendars and on the timeline.',
    'Jours affichés comme non travaillés dans les calendriers et la chronologie.',
    'Dias mostrados como folga nos calendários e na linha do tempo.',
    '在日历和时间线中显示为休息日的日期。',
  ],
  severalOn: ['Several people on a task', 'Plusieurs personnes sur une tâche', 'Várias pessoas em uma tarefa', '一个任务可有多名负责人'],
  severalHint: [
    'Lets you assign a task to more than one person.',
    'Permet d’attribuer une tâche à plusieurs personnes.',
    'Permite atribuir uma tarefa a mais de uma pessoa.',
    '允许将一个任务指派给多人。',
  ],
  makeACopy: ['Make a copy', 'Faire une copie', 'Fazer uma cópia', '创建副本'],
  copy: ['Copy', 'Copier', 'Copiar', '复制'],
  copyOf: [
    (name: string) => `${name} copy`,
    (name: string) => `${name} (copie)`,
    (name: string) => `${name} (cópia)`,
    (name: string) => `${name} 副本`,
  ],
  copyMade: [
    (name: string) => `${name} is ready — find it in the sidebar.`,
    (name: string) => `${name} est prêt — retrouvez-le dans la barre latérale.`,
    (name: string) => `${name} está pronto — encontre-o na barra lateral.`,
    (name: string) => `${name} 已就绪——可在侧边栏中找到。`,
  ],
  archived: ['Archived', 'Archivé', 'Arquivado', '已归档'],
  archive: ['Archive', 'Archiver', 'Arquivar', '归档'],
  archivedHint: [
    'Hidden from the sidebar and project lists. Restore it to keep working in it.',
    'Masqué dans la barre latérale et les listes de projets. Restaurez-le pour continuer à y travailler.',
    'Oculto da barra lateral e das listas de projetos. Restaure-o para continuar trabalhando nele.',
    '从侧边栏和项目列表中隐藏。恢复后可继续在其中工作。',
  ],
  archiveHint: [
    'Hides it from the sidebar and project lists, and keeps everything in it. Find it under Projects → Archived.',
    'Le masque dans la barre latérale et les listes de projets, et conserve tout son contenu. Retrouvez-le dans Projets → Archivés.',
    'Oculta o projeto da barra lateral e das listas de projetos, e mantém tudo o que há nele. Encontre-o em Projetos → Arquivados.',
    '将其从侧边栏和项目列表中隐藏，并保留其中所有内容。可在「项目 → 已归档」中找到。',
  ],
  moveToBin: ['Move to bin', 'Mettre à la corbeille', 'Mover para a lixeira', '移到回收站'],
  binHint: [
    'Removes it from everywhere. You can restore it from Projects → Bin for 30 days, then it’s permanently deleted.',
    'Le retire de partout. Vous pouvez le restaurer depuis Projets → Corbeille pendant 30 jours, puis il est supprimé définitivement.',
    'Remove o projeto de todos os lugares. Você pode restaurá-lo em Projetos → Lixeira por 30 dias; depois disso, ele é excluído permanentemente.',
    '从所有位置移除。可在 30 天内从「项目 → 回收站」恢复，之后将永久删除。',
  ],

  everything: ['Everything', 'Tout', 'Tudo', '全部'],
  readOnly: ['Read only', 'Lecture seule', 'Somente leitura', '只读'],
  /* A role as the server spells it, said as a person would. */
  role: [
    (role: string) => role,
    (role: string) =>
      (({ owner: 'propriétaire', admin: 'administrateur', member: 'membre', guest: 'invité', client: 'client' }) as Record<string, string>)[
        role
      ] ?? role,
    (role: string) =>
      (
        ({ owner: 'proprietário', admin: 'administrador', member: 'membro', guest: 'convidado', client: 'cliente' }) as Record<
          string,
          string
        >
      )[role] ?? role,
    (role: string) =>
      (({ owner: '所有者', admin: '管理员', member: '成员', guest: '访客', client: '客户' }) as Record<string, string>)[role] ?? role,
  ],
  noLongerAMember: ['no longer a member', 'n’est plus membre', 'não é mais membro', '已不是成员'],

  changeColour: ['Change colour', 'Changer la couleur', 'Alterar cor', '更改颜色'],
  changeColourFor: [
    (name: string) => `Change colour for ${name}`,
    (name: string) => `Changer la couleur de ${name}`,
    (name: string) => `Alterar a cor de ${name}`,
    (name: string) => `更改 ${name} 的颜色`,
  ],
  removeFrom: [
    (n: number) => `Remove from ${n === 1 ? '1 task' : `${n} tasks`}`,
    (n: number) => `Retirer de ${n} ${one(n) ? 'tâche' : 'tâches'}`,
    (n: number) => `Remover de ${n} ${one(n) ? 'tarefa' : 'tarefas'}`,
    (n: number) => `从 ${n} 个任务中移除`,
  ],
  labelExists: [
    'A label with this name already exists.',
    'Une étiquette porte déjà ce nom.',
    'Já existe uma etiqueta com esse nome.',
    '已有同名标签。',
  ],
  colourOf: [
    (name: string) => `Colour of ${name}`,
    (name: string) => `Couleur de ${name}`,
    (name: string) => `Cor de ${name}`,
    (name: string) => `${name} 的颜色`,
  ],
  move: [
    (name: string) => `Move ${name}`,
    (name: string) => `Déplacer ${name}`,
    (name: string) => `Mover ${name}`,
    (name: string) => `移动 ${name}`,
  ],
  dragToReorder: [
    'Drag to reorder, or use the arrow keys',
    'Faites glisser pour réorganiser, ou utilisez les flèches',
    'Arraste para reordenar ou use as setas do teclado',
    '拖动以重新排序，或使用方向键',
  ],
  changeIconFor: [
    (name: string) => `Change icon for ${name}`,
    (name: string) => `Changer l’icône de ${name}`,
    (name: string) => `Alterar o ícone de ${name}`,
    (name: string) => `更改 ${name} 的图标`,
  ],
  removeNamed: [
    (name: string) => `Remove ${name}`,
    (name: string) => `Retirer ${name}`,
    (name: string) => `Remover ${name}`,
    (name: string) => `移除 ${name}`,
  ],
  whereTheyGo: [
    (n: number) => (n === 1 ? 'This list has 1 task. Choose where it goes.' : `This list has ${n} tasks. Choose where they go.`),
    (n: number) =>
      one(n)
        ? `Cette liste contient ${n} tâche. Choisissez où la déplacer.`
        : `Cette liste contient ${n} tâches. Choisissez où les déplacer.`,
    (n: number) =>
      one(n) ? `Esta lista tem ${n} tarefa. Escolha para onde ela vai.` : `Esta lista tem ${n} tarefas. Escolha para onde elas vão.`,
    (n: number) => `此列表有 ${n} 个任务。请选择将它们移往何处。`,
  ],
  moveTasksTo: ['Move tasks to', 'Déplacer les tâches vers', 'Mover tarefas para', '将任务移至'],
  noList: ['No list', 'Sans liste', 'Sem lista', '无列表'],
})
