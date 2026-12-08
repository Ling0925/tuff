import { one, say } from '../data/words.js'

/** A project's settings — `ui/ProjectSettings.tsx`. */
export const PROJECT_SETTINGS = say({
  endBeforeStart: [
    'The end date can’t be before the start date.',
    'La date de fin ne peut pas précéder la date de début.',
    'A data de término não pode ser anterior à data de início.',
  ],
  nameOf: [(name: string) => `Name of ${name}`, (name: string) => `Nom de ${name}`, (name: string) => `Nome de ${name}`],
  startOf: [(name: string) => `Start of ${name}`, (name: string) => `Début de ${name}`, (name: string) => `Início de ${name}`],
  endOf: [(name: string) => `End of ${name}`, (name: string) => `Fin de ${name}`, (name: string) => `Fim de ${name}`],
  tasks: [
    (n: number) => (n === 1 ? '1 task' : `${n} tasks`),
    (n: number) => `${n} ${one(n) ? 'tâche' : 'tâches'}`,
    (n: number) => `${n} ${one(n) ? 'tarefa' : 'tarefas'}`,
  ],
  removeKeepTasks: ['Remove, keep tasks', 'Retirer, garder les tâches', 'Remover e manter as tarefas'],
  couldNotAddSprint: [
    'Couldn’t add the sprint. Try again.',
    'Impossible d’ajouter le sprint. Réessayez.',
    'Não foi possível adicionar o sprint. Tente novamente.',
  ],
  sprintName: ['Sprint name', 'Nom du sprint', 'Nome do sprint'],
  starts: ['Starts', 'Début', 'Início'],
  sprintStarts: ['Sprint starts', 'Début du sprint', 'Início do sprint'],
  ends: ['Ends', 'Fin', 'Fim'],
  sprintEnds: ['Sprint ends', 'Fin du sprint', 'Fim do sprint'],

  changeIcon: ['Change icon', 'Changer l’icône', 'Alterar ícone'],
  change: ['Change', 'Changer', 'Alterar'],
  uploadPicture: ['Upload picture', 'Importer une image', 'Fazer upload de imagem'],
  couldNotUpload: ['Couldn’t upload. Try again.', 'Impossible d’importer. Réessayez.', 'Não foi possível fazer o upload. Tente novamente.'],
  default: ['Default', 'Par défaut', 'Padrão'],

  toolsHint: [
    'Turn off any tools this project doesn’t need. All five are on by default.',
    'Désactivez les outils dont ce projet n’a pas besoin. Les cinq sont activés par défaut.',
    'Desative as ferramentas de que este projeto não precisa. As cinco vêm ativadas por padrão.',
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
  ],
  /* The agent that takes a list's new tasks. */
  listAgentOf: [
    (list: string) => `Agent that takes tasks in ${list}`,
    (list: string) => `Agent qui prend les tâches de ${list}`,
    (list: string) => `Agente que assume as tarefas de ${list}`,
  ],
  /* A task moved here is given to it whoever has it — the agent of the list
     it left coming off — so lists in a row are a pipeline. */
  listAgentSaid: [
    (name: string) => `Tasks that come here go to ${name}. The agent of the list a task leaves comes off it.`,
    (name: string) => `Les tâches qui arrivent ici sont attribuées à ${name}. L’agent de la liste que la tâche quitte en est retiré.`,
    (name: string) => `As tarefas que chegam aqui vão para ${name}. O agente da lista que a tarefa deixa é retirado dela.`,
  ],
  listAgentGone: [
    (name: string) => `${name} isn’t on this project anymore, so new tasks here aren’t assigned to anyone.`,
    (name: string) => `${name} ne fait plus partie de ce projet : les nouvelles tâches de cette liste ne sont attribuées à personne.`,
    (name: string) => `${name} não está mais neste projeto, então as novas tarefas daqui não são atribuídas a ninguém.`,
  ],
  /* Its agent may only read: a step it cannot take. */
  listAgentReadOnly: [
    (name: string) => `${name} can only read, so tasks that come here aren’t assigned to it.`,
    (name: string) => `${name} peut seulement lire : les tâches qui arrivent ici ne lui sont pas attribuées.`,
    (name: string) => `${name} só pode ler, então as tarefas que chegam aqui não são atribuídas a ele.`,
  ],
  theAgent: ['The agent', 'L’agent', 'O agente'],
  labelsHint: [
    'What kind of work a task is. Each project has its own labels, and new projects start with Bug, Feature and Improvement.',
    'Le type de travail d’une tâche. Chaque projet a ses propres étiquettes, et un nouveau projet commence avec Bug, Fonctionnalité et Amélioration.',
    'Que tipo de trabalho é uma tarefa. Cada projeto tem as próprias etiquetas, e os novos projetos começam com Bug, Recurso e Melhoria.',
  ],
  sprintsHint: [
    'A sprint is a named date range you can add tasks to. Sprints don’t start or end on their own: tasks stay in a sprint after its dates pass, until someone moves them.',
    'Un sprint est une période nommée à laquelle vous pouvez ajouter des tâches. Un sprint ne commence ni ne se termine tout seul : les tâches y restent une fois ses dates passées, jusqu’à ce que quelqu’un les déplace.',
    'Um sprint é um período com nome ao qual você pode adicionar tarefas. Os sprints não começam nem terminam sozinhos: as tarefas continuam no sprint depois que as datas passam, até alguém movê-las.',
  ],
  peopleHint: [
    'Add people who are already in the workspace; someone new needs an invitation first. Choose what each person can do in this project.',
    'Ajoutez des personnes déjà présentes dans l’espace de travail ; une nouvelle personne doit d’abord être invitée. Choisissez ce que chacun peut faire dans ce projet.',
    'Adicione pessoas que já estão no espaço de trabalho; alguém novo precisa ser convidado primeiro. Escolha o que cada pessoa pode fazer neste projeto.',
  ],
  addPeople: ['Add people', 'Ajouter des personnes', 'Adicionar pessoas'],
  everyoneIsHere: [
    'Everyone in the workspace is here.',
    'Tout l’espace de travail est déjà là.',
    'Todos do espaço de trabalho já estão aqui.',
  ],
  inviteSomeoneNew: ['Invite someone new', 'Inviter une nouvelle personne', 'Convidar alguém novo'],
  hoursHint: [
    'Time logged on this project’s tasks, by person. To log time, open a task.',
    'Le temps saisi sur les tâches de ce projet, par personne. Pour saisir du temps, ouvrez une tâche.',
    'Tempo registrado nas tarefas deste projeto, por pessoa. Para registrar tempo, abra uma tarefa.',
  ],
  aiUsage: ['AI usage', 'Utilisation de l’IA', 'Uso de IA'],
  aiUsageHint: [
    'Tokens and cost that AI tools reported on this project’s tasks, by person and tool.',
    'Les jetons et le coût signalés par les outils d’IA sur les tâches de ce projet, par personne et par outil.',
    'Tokens e custo informados pelas ferramentas de IA nas tarefas deste projeto, por pessoa e por ferramenta.',
  ],
  aiTotal: ['Total', 'Total', 'Total'],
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
  tokens: [(n: string) => `${n} tokens`, (n: string) => `${n} jetons`, (n: string) => `${n} tokens`],
  templateHint: [
    'Makes a new project with the same tools, lists, labels and tasks. Due dates aren’t copied, and no task is marked done.',
    'Crée un nouveau projet avec les mêmes outils, listes, étiquettes et tâches. Les échéances ne sont pas copiées, et aucune tâche n’est marquée comme terminée.',
    'Cria um novo projeto com as mesmas ferramentas, listas, etiquetas e tarefas. Os prazos não são copiados, e nenhuma tarefa é marcada como concluída.',
  ],
  importHead: ['Import tasks', 'Importer des tâches', 'Importar tarefas'],
  importFromCsv: ['From a CSV file', 'Depuis un fichier CSV', 'De um arquivo CSV'],
  importHint: [
    'Export from Jira, Asana, Linear or any spreadsheet as CSV. You’ll choose which column is which before anything is added.',
    'Exportez depuis Jira, Asana, Linear ou un tableur au format CSV. Vous choisirez à quoi correspond chaque colonne avant tout ajout.',
    'Exporte do Jira, Asana, Linear ou de qualquer planilha em CSV. Você escolhe o que é cada coluna antes de qualquer coisa ser adicionada.',
  ],
  chooseFile: ['Choose file', 'Choisir un fichier', 'Escolher arquivo'],
  importEmpty: [
    'That file has no rows to import.',
    'Ce fichier ne contient aucune ligne à importer.',
    'Esse arquivo não tem linhas para importar.',
  ],
  importRows: [
    (n: number) => `${n} ${n === 1 ? 'row' : 'rows'} found`,
    (n: number) => `${n} ${n === 1 ? 'ligne trouvée' : 'lignes trouvées'}`,
    (n: number) => `${n} ${n === 1 ? 'linha encontrada' : 'linhas encontradas'}`,
  ],
  importN: [
    (n: number) => `Import ${n} ${n === 1 ? 'task' : 'tasks'}`,
    (n: number) => `Importer ${n} ${n === 1 ? 'tâche' : 'tâches'}`,
    (n: number) => `Importar ${n} ${n === 1 ? 'tarefa' : 'tarefas'}`,
  ],
  importing: [(n: number) => `Importing… ${n}`, (n: number) => `Importation… ${n}`, (n: number) => `Importando… ${n}`],
  importDone: [
    (n: number) => `${n} ${n === 1 ? 'task' : 'tasks'} imported.`,
    (n: number) => `${n} ${n === 1 ? 'tâche importée' : 'tâches importées'}.`,
    (n: number) => `${n} ${n === 1 ? 'tarefa importada' : 'tarefas importadas'}.`,
  ],
  importStopped: [(n: number) => `Stopped after ${n}.`, (n: number) => `Arrêté après ${n}.`, (n: number) => `Interrompido depois de ${n}.`],
  statusesHint: ['Where each status in the file goes', 'Où va chaque statut du fichier', 'Para onde vai cada status do arquivo'],
  colTitle: ['Title', 'Titre', 'Título'],
  colBody: ['Description', 'Description', 'Descrição'],
  colStatus: ['Status', 'Statut', 'Status'],
  colAssignee: ['Assignee', 'Responsable', 'Responsável'],
  colDue: ['Due date', 'Échéance', 'Prazo'],
  colPriority: ['Priority', 'Priorité', 'Prioridade'],
  colLabels: ['Labels', 'Étiquettes', 'Etiquetas'],
  colKey: ['Old key', 'Ancienne clé', 'Chave antiga'],
  colNone: ['—', '—', '—'],
  triageHead: ['Triage', 'Triage', 'Triagem'],
  triageOn: ['Triage new tasks', 'Trier les nouvelles tâches', 'Fazer triagem das novas tarefas'],
  triageHint: [
    'Tasks from GitHub, chat and agents wait in a Triage list until someone accepts, declines or marks them as duplicates.',
    'Les tâches venues de GitHub, du chat et des agents attendent dans une liste Triage qu’on les accepte, les refuse ou les marque comme doublons.',
    'Tarefas vindas do GitHub, do chat e de agentes aguardam em uma lista Triage até alguém aceitá-las, recusá-las ou marcá-las como duplicadas.',
  ],
  /* Several people on a task, or one. */
  severalHead: ['Assignees', 'Responsables', 'Responsáveis'],
  /* The project's week. */
  weekHead: ['Calendar', 'Calendrier', 'Calendário'],
  weekStarts: ['Week starts on', 'La semaine commence le', 'A semana começa em'],
  weekend: ['Weekend', 'Week-end', 'Fim de semana'],
  weekendHint: [
    'Days shown as days off in calendars and on the timeline.',
    'Jours affichés comme non travaillés dans les calendriers et la chronologie.',
    'Dias mostrados como folga nos calendários e na linha do tempo.',
  ],
  severalOn: ['Several people on a task', 'Plusieurs personnes sur une tâche', 'Várias pessoas em uma tarefa'],
  severalHint: [
    'Lets you assign a task to more than one person.',
    'Permet d’attribuer une tâche à plusieurs personnes.',
    'Permite atribuir uma tarefa a mais de uma pessoa.',
  ],
  makeACopy: ['Make a copy', 'Faire une copie', 'Fazer uma cópia'],
  copy: ['Copy', 'Copier', 'Copiar'],
  copyOf: [(name: string) => `${name} copy`, (name: string) => `${name} (copie)`, (name: string) => `${name} (cópia)`],
  copyMade: [
    (name: string) => `${name} is ready — find it in the sidebar.`,
    (name: string) => `${name} est prêt — retrouvez-le dans la barre latérale.`,
    (name: string) => `${name} está pronto — encontre-o na barra lateral.`,
  ],
  archived: ['Archived', 'Archivé', 'Arquivado'],
  archive: ['Archive', 'Archiver', 'Arquivar'],
  archivedHint: [
    'Hidden from the sidebar and project lists. Restore it to keep working in it.',
    'Masqué dans la barre latérale et les listes de projets. Restaurez-le pour continuer à y travailler.',
    'Oculto da barra lateral e das listas de projetos. Restaure-o para continuar trabalhando nele.',
  ],
  archiveHint: [
    'Hides it from the sidebar and project lists, and keeps everything in it. Find it under Projects → Archived.',
    'Le masque dans la barre latérale et les listes de projets, et conserve tout son contenu. Retrouvez-le dans Projets → Archivés.',
    'Oculta o projeto da barra lateral e das listas de projetos, e mantém tudo o que há nele. Encontre-o em Projetos → Arquivados.',
  ],
  moveToBin: ['Move to bin', 'Mettre à la corbeille', 'Mover para a lixeira'],
  binHint: [
    'Removes it from everywhere. You can restore it from Projects → Bin for 30 days, then it’s permanently deleted.',
    'Le retire de partout. Vous pouvez le restaurer depuis Projets → Corbeille pendant 30 jours, puis il est supprimé définitivement.',
    'Remove o projeto de todos os lugares. Você pode restaurá-lo em Projetos → Lixeira por 30 dias; depois disso, ele é excluído permanentemente.',
  ],

  everything: ['Everything', 'Tout', 'Tudo'],
  readOnly: ['Read only', 'Lecture seule', 'Somente leitura'],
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
  ],
  noLongerAMember: ['no longer a member', 'n’est plus membre', 'não é mais membro'],

  changeColour: ['Change colour', 'Changer la couleur', 'Alterar cor'],
  changeColourFor: [
    (name: string) => `Change colour for ${name}`,
    (name: string) => `Changer la couleur de ${name}`,
    (name: string) => `Alterar a cor de ${name}`,
  ],
  removeFrom: [
    (n: number) => `Remove from ${n === 1 ? '1 task' : `${n} tasks`}`,
    (n: number) => `Retirer de ${n} ${one(n) ? 'tâche' : 'tâches'}`,
    (n: number) => `Remover de ${n} ${one(n) ? 'tarefa' : 'tarefas'}`,
  ],
  labelExists: ['A label with this name already exists.', 'Une étiquette porte déjà ce nom.', 'Já existe uma etiqueta com esse nome.'],
  colourOf: [(name: string) => `Colour of ${name}`, (name: string) => `Couleur de ${name}`, (name: string) => `Cor de ${name}`],
  move: [(name: string) => `Move ${name}`, (name: string) => `Déplacer ${name}`, (name: string) => `Mover ${name}`],
  dragToReorder: [
    'Drag to reorder, or use the arrow keys',
    'Faites glisser pour réorganiser, ou utilisez les flèches',
    'Arraste para reordenar ou use as setas do teclado',
  ],
  changeIconFor: [
    (name: string) => `Change icon for ${name}`,
    (name: string) => `Changer l’icône de ${name}`,
    (name: string) => `Alterar o ícone de ${name}`,
  ],
  removeNamed: [(name: string) => `Remove ${name}`, (name: string) => `Retirer ${name}`, (name: string) => `Remover ${name}`],
  whereTheyGo: [
    (n: number) => (n === 1 ? 'This list has 1 task. Choose where it goes.' : `This list has ${n} tasks. Choose where they go.`),
    (n: number) =>
      one(n)
        ? `Cette liste contient ${n} tâche. Choisissez où la déplacer.`
        : `Cette liste contient ${n} tâches. Choisissez où les déplacer.`,
    (n: number) =>
      one(n) ? `Esta lista tem ${n} tarefa. Escolha para onde ela vai.` : `Esta lista tem ${n} tarefas. Escolha para onde elas vão.`,
  ],
  moveTasksTo: ['Move tasks to', 'Déplacer les tâches vers', 'Mover tarefas para'],
  noList: ['No list', 'Sans liste', 'Sem lista'],
})
