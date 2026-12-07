import { one, say, todoPt } from '../data/words.js'

/** A project's settings — `ui/ProjectSettings.tsx`. */
export const PROJECT_SETTINGS = say({
  endBeforeStart: [
    'The end date can’t be before the start date.',
    'La date de fin ne peut pas précéder la date de début.',
    todoPt('The end date can’t be before the start date.'),
  ],
  nameOf: [(name: string) => `Name of ${name}`, (name: string) => `Nom de ${name}`, todoPt((name: string) => `Name of ${name}`)],
  startOf: [(name: string) => `Start of ${name}`, (name: string) => `Début de ${name}`, todoPt((name: string) => `Start of ${name}`)],
  endOf: [(name: string) => `End of ${name}`, (name: string) => `Fin de ${name}`, todoPt((name: string) => `End of ${name}`)],
  tasks: [
    (n: number) => (n === 1 ? '1 task' : `${n} tasks`),
    (n: number) => `${n} ${one(n) ? 'tâche' : 'tâches'}`,
    todoPt((n: number) => (n === 1 ? '1 task' : `${n} tasks`)),
  ],
  removeKeepTasks: ['Remove, keep tasks', 'Retirer, garder les tâches', todoPt('Remove, keep tasks')],
  couldNotAddSprint: [
    'Couldn’t add the sprint. Try again.',
    'Impossible d’ajouter le sprint. Réessayez.',
    todoPt('Couldn’t add the sprint. Try again.'),
  ],
  sprintName: ['Sprint name', 'Nom du sprint', todoPt('Sprint name')],
  starts: ['Starts', 'Début', todoPt('Starts')],
  sprintStarts: ['Sprint starts', 'Début du sprint', todoPt('Sprint starts')],
  ends: ['Ends', 'Fin', todoPt('Ends')],
  sprintEnds: ['Sprint ends', 'Fin du sprint', todoPt('Sprint ends')],

  changeIcon: ['Change icon', 'Changer l’icône', todoPt('Change icon')],
  change: ['Change', 'Changer', todoPt('Change')],
  uploadPicture: ['Upload picture', 'Importer une image', todoPt('Upload picture')],
  couldNotUpload: ['Couldn’t upload. Try again.', 'Impossible d’importer. Réessayez.', todoPt('Couldn’t upload. Try again.')],
  default: ['Default', 'Par défaut', todoPt('Default')],

  toolsHint: [
    'Turn off any tools this project doesn’t need. All five are on by default.',
    'Désactivez les outils dont ce projet n’a pas besoin. Les cinq sont activés par défaut.',
    todoPt('Turn off any tools this project doesn’t need. All five are on by default.'),
  ],
  listsHint: [
    'The stages a task moves through. A task moved into the list with the Finished icon is marked done.',
    'Les étapes par lesquelles passe une tâche. Une tâche déplacée dans la liste à l’icône Terminée est marquée comme terminée.',
    todoPt('The stages a task moves through. A task moved into the list with the Finished icon is marked done.'),
  ],
  /* The agent that takes a list's new tasks. */
  listAgentOf: [
    (list: string) => `Agent that takes tasks in ${list}`,
    (list: string) => `Agent qui prend les tâches de ${list}`,
    todoPt((list: string) => `Agent that takes tasks in ${list}`),
  ],
  /* A task moved here is given to it whoever has it — the agent of the list
     it left coming off — so lists in a row are a pipeline. */
  listAgentSaid: [
    (name: string) => `Tasks that come here go to ${name}. The agent of the list a task leaves comes off it.`,
    (name: string) => `Les tâches qui arrivent ici sont attribuées à ${name}. L’agent de la liste que la tâche quitte en est retiré.`,
    todoPt((name: string) => `Tasks that come here go to ${name}. The agent of the list a task leaves comes off it.`),
  ],
  listAgentGone: [
    (name: string) => `${name} isn’t on this project anymore, so new tasks here aren’t assigned to anyone.`,
    (name: string) => `${name} ne fait plus partie de ce projet : les nouvelles tâches de cette liste ne sont attribuées à personne.`,
    todoPt((name: string) => `${name} isn’t on this project anymore, so new tasks here aren’t assigned to anyone.`),
  ],
  /* Its agent may only read: a step it cannot take. */
  listAgentReadOnly: [
    (name: string) => `${name} can only read, so tasks that come here aren’t assigned to it.`,
    (name: string) => `${name} peut seulement lire : les tâches qui arrivent ici ne lui sont pas attribuées.`,
    todoPt((name: string) => `${name} can only read, so tasks that come here aren’t assigned to it.`),
  ],
  theAgent: ['The agent', 'L’agent', todoPt('The agent')],
  labelsHint: [
    'What kind of work a task is. Each project has its own labels, and new projects start with Bug, Feature and Improvement.',
    'Le type de travail d’une tâche. Chaque projet a ses propres étiquettes, et un nouveau projet commence avec Bug, Fonctionnalité et Amélioration.',
    todoPt('What kind of work a task is. Each project has its own labels, and new projects start with Bug, Feature and Improvement.'),
  ],
  sprintsHint: [
    'A sprint is a named date range you can add tasks to. Sprints don’t start or end on their own: tasks stay in a sprint after its dates pass, until someone moves them.',
    'Un sprint est une période nommée à laquelle vous pouvez ajouter des tâches. Un sprint ne commence ni ne se termine tout seul : les tâches y restent une fois ses dates passées, jusqu’à ce que quelqu’un les déplace.',
    todoPt(
      'A sprint is a named date range you can add tasks to. Sprints don’t start or end on their own: tasks stay in a sprint after its dates pass, until someone moves them.',
    ),
  ],
  peopleHint: [
    'Add people who are already in the workspace; someone new needs an invitation first. Choose what each person can do in this project.',
    'Ajoutez des personnes déjà présentes dans l’espace de travail ; une nouvelle personne doit d’abord être invitée. Choisissez ce que chacun peut faire dans ce projet.',
    todoPt(
      'Add people who are already in the workspace; someone new needs an invitation first. Choose what each person can do in this project.',
    ),
  ],
  addPeople: ['Add people', 'Ajouter des personnes', todoPt('Add people')],
  everyoneIsHere: [
    'Everyone in the workspace is here.',
    'Tout l’espace de travail est déjà là.',
    todoPt('Everyone in the workspace is here.'),
  ],
  inviteSomeoneNew: ['Invite someone new', 'Inviter une nouvelle personne', todoPt('Invite someone new')],
  hoursHint: [
    'Time logged on this project’s tasks, by person. To log time, open a task.',
    'Le temps saisi sur les tâches de ce projet, par personne. Pour saisir du temps, ouvrez une tâche.',
    todoPt('Time logged on this project’s tasks, by person. To log time, open a task.'),
  ],
  aiUsage: ['AI usage', 'Utilisation de l’IA', todoPt('AI usage')],
  aiUsageHint: [
    'Tokens and cost that AI tools reported on this project’s tasks, by person and tool.',
    'Les jetons et le coût signalés par les outils d’IA sur les tâches de ce projet, par personne et par outil.',
    todoPt('Tokens and cost that AI tools reported on this project’s tasks, by person and tool.'),
  ],
  aiTotal: ['Total', 'Total', todoPt('Total')],
  aiBudget: ['AI budget', 'Budget IA', todoPt('AI budget')],
  aiBudgetHint: [
    'A monthly limit on what AI tools spend on this project. You and the owner are told at 80% and at the limit. At the limit, agents don’t start new runs until the budget is raised or the month ends.',
    'Une limite mensuelle des dépenses d’IA sur ce projet. Vous et le propriétaire êtes prévenus à 80 % et à la limite. À la limite, les agents ne lancent plus d’exécutions jusqu’à ce que le budget soit augmenté ou que le mois se termine.',
    todoPt(
      'A monthly limit on what AI tools spend on this project. You and the owner are told at 80% and at the limit. At the limit, agents don’t start new runs until the budget is raised or the month ends.',
    ),
  ],
  aiNoBudget: ['No budget', 'Aucun budget', todoPt('No budget')],
  aiSetBudget: ['Set a budget', 'Définir un budget', todoPt('Set a budget')],
  aiTokensField: ['Tokens a month', 'Jetons par mois', todoPt('Tokens a month')],
  aiDollarsField: ['Dollars a month', 'Dollars par mois', todoPt('Dollars a month')],
  aiSave: ['Save', 'Enregistrer', todoPt('Save')],
  aiTurnOff: ['Remove budget', 'Supprimer le budget', todoPt('Remove budget')],
  aiCouldNotSave: [
    'Couldn’t save the budget. Try again.',
    'Impossible d’enregistrer le budget. Réessayez.',
    todoPt('Couldn’t save the budget. Try again.'),
  ],
  aiGiveOne: ['Enter tokens, dollars or both.', 'Saisissez des jetons, des dollars ou les deux.', todoPt('Enter tokens, dollars or both.')],
  aiThisMonth: [
    (month: string) => `${month} so far`,
    (month: string) => `${month} jusqu’ici`,
    todoPt((month: string) => `${month} so far`),
  ],
  aiOf: [
    (spent: string, limit: string) => `${spent} of ${limit}`,
    (spent: string, limit: string) => `${spent} sur ${limit}`,
    todoPt((spent: string, limit: string) => `${spent} of ${limit}`),
  ],
  aiReached: [
    'Used up. Agents on this project won’t start new runs until the budget is raised or the month ends.',
    'Épuisé. Les agents de ce projet ne lancent plus d’exécutions jusqu’à ce que le budget soit augmenté ou que le mois se termine.',
    todoPt('Used up. Agents on this project won’t start new runs until the budget is raised or the month ends.'),
  ],
  aiByWho: ['By who', 'Par personne', todoPt('By who')],
  aiByTool: ['By tool', 'Par outil', todoPt('By tool')],
  aiConnectedBy: [
    (name: string) => `connected by ${name}`,
    (name: string) => `connecté par ${name}`,
    todoPt((name: string) => `connected by ${name}`),
  ],
  aiNothingYet: ['Nothing spent this month.', 'Rien de dépensé ce mois-ci.', todoPt('Nothing spent this month.')],
  tokens: [(n: string) => `${n} tokens`, (n: string) => `${n} jetons`, todoPt((n: string) => `${n} tokens`)],
  templateHint: [
    'Makes a new project with the same tools, lists, labels and tasks. Due dates aren’t copied, and no task is marked done.',
    'Crée un nouveau projet avec les mêmes outils, listes, étiquettes et tâches. Les échéances ne sont pas copiées, et aucune tâche n’est marquée comme terminée.',
    todoPt('Makes a new project with the same tools, lists, labels and tasks. Due dates aren’t copied, and no task is marked done.'),
  ],
  importHead: ['Import tasks', 'Importer des tâches', todoPt('Import tasks')],
  importFromCsv: ['From a CSV file', 'Depuis un fichier CSV', todoPt('From a CSV file')],
  importHint: [
    'Export from Jira, Asana, Linear or any spreadsheet as CSV. You’ll choose which column is which before anything is added.',
    'Exportez depuis Jira, Asana, Linear ou un tableur au format CSV. Vous choisirez à quoi correspond chaque colonne avant tout ajout.',
    todoPt('Export from Jira, Asana, Linear or any spreadsheet as CSV. You’ll choose which column is which before anything is added.'),
  ],
  chooseFile: ['Choose file', 'Choisir un fichier', todoPt('Choose file')],
  importEmpty: [
    'That file has no rows to import.',
    'Ce fichier ne contient aucune ligne à importer.',
    todoPt('That file has no rows to import.'),
  ],
  importRows: [
    (n: number) => `${n} ${n === 1 ? 'row' : 'rows'} found`,
    (n: number) => `${n} ${n === 1 ? 'ligne trouvée' : 'lignes trouvées'}`,
    todoPt((n: number) => `${n} ${n === 1 ? 'row' : 'rows'} found`),
  ],
  importN: [
    (n: number) => `Import ${n} ${n === 1 ? 'task' : 'tasks'}`,
    (n: number) => `Importer ${n} ${n === 1 ? 'tâche' : 'tâches'}`,
    todoPt((n: number) => `Import ${n} ${n === 1 ? 'task' : 'tasks'}`),
  ],
  importing: [(n: number) => `Importing… ${n}`, (n: number) => `Importation… ${n}`, todoPt((n: number) => `Importing… ${n}`)],
  importDone: [
    (n: number) => `${n} ${n === 1 ? 'task' : 'tasks'} imported.`,
    (n: number) => `${n} ${n === 1 ? 'tâche importée' : 'tâches importées'}.`,
    todoPt((n: number) => `${n} ${n === 1 ? 'task' : 'tasks'} imported.`),
  ],
  importStopped: [(n: number) => `Stopped after ${n}.`, (n: number) => `Arrêté après ${n}.`, todoPt((n: number) => `Stopped after ${n}.`)],
  statusesHint: ['Where each status in the file goes', 'Où va chaque statut du fichier', todoPt('Where each status in the file goes')],
  colTitle: ['Title', 'Titre', todoPt('Title')],
  colBody: ['Description', 'Description', todoPt('Description')],
  colStatus: ['Status', 'Statut', todoPt('Status')],
  colAssignee: ['Assignee', 'Responsable', todoPt('Assignee')],
  colDue: ['Due date', 'Échéance', todoPt('Due date')],
  colPriority: ['Priority', 'Priorité', todoPt('Priority')],
  colLabels: ['Labels', 'Étiquettes', todoPt('Labels')],
  colKey: ['Old key', 'Ancienne clé', todoPt('Old key')],
  colNone: ['—', '—', todoPt('—')],
  triageHead: ['Triage', 'Triage', todoPt('Triage')],
  triageOn: ['Triage new tasks', 'Trier les nouvelles tâches', todoPt('Triage new tasks')],
  triageHint: [
    'Tasks from GitHub, chat and agents wait in a Triage list until someone accepts, declines or marks them as duplicates.',
    'Les tâches venues de GitHub, du chat et des agents attendent dans une liste Triage qu’on les accepte, les refuse ou les marque comme doublons.',
    todoPt('Tasks from GitHub, chat and agents wait in a Triage list until someone accepts, declines or marks them as duplicates.'),
  ],
  /* Several people on a task, or one. */
  severalHead: ['Assignees', 'Responsables', todoPt('Assignees')],
  /* The project's week. */
  weekHead: ['Calendar', 'Calendrier', todoPt('Calendar')],
  weekStarts: ['Week starts on', 'La semaine commence le', todoPt('Week starts on')],
  weekend: ['Weekend', 'Week-end', todoPt('Weekend')],
  weekendHint: [
    'Days shown as days off in calendars and on the timeline.',
    'Jours affichés comme non travaillés dans les calendriers et la chronologie.',
    todoPt('Days shown as days off in calendars and on the timeline.'),
  ],
  severalOn: ['Several people on a task', 'Plusieurs personnes sur une tâche', todoPt('Several people on a task')],
  severalHint: [
    'Lets you assign a task to more than one person.',
    'Permet d’attribuer une tâche à plusieurs personnes.',
    todoPt('Lets you assign a task to more than one person.'),
  ],
  makeACopy: ['Make a copy', 'Faire une copie', todoPt('Make a copy')],
  copy: ['Copy', 'Copier', todoPt('Copy')],
  copyOf: [(name: string) => `${name} copy`, (name: string) => `${name} (copie)`, todoPt((name: string) => `${name} copy`)],
  copyMade: [
    (name: string) => `${name} is ready — find it in the sidebar.`,
    (name: string) => `${name} est prêt — retrouvez-le dans la barre latérale.`,
    todoPt((name: string) => `${name} is ready — find it in the sidebar.`),
  ],
  archived: ['Archived', 'Archivé', todoPt('Archived')],
  archive: ['Archive', 'Archiver', todoPt('Archive')],
  archivedHint: [
    'Hidden from the sidebar and project lists. Restore it to keep working in it.',
    'Masqué dans la barre latérale et les listes de projets. Restaurez-le pour continuer à y travailler.',
    todoPt('Hidden from the sidebar and project lists. Restore it to keep working in it.'),
  ],
  archiveHint: [
    'Hides it from the sidebar and project lists, and keeps everything in it. Find it under Projects → Archived.',
    'Le masque dans la barre latérale et les listes de projets, et conserve tout son contenu. Retrouvez-le dans Projets → Archivés.',
    todoPt('Hides it from the sidebar and project lists, and keeps everything in it. Find it under Projects → Archived.'),
  ],
  moveToBin: ['Move to bin', 'Mettre à la corbeille', todoPt('Move to bin')],
  binHint: [
    'Removes it from everywhere. You can restore it from Projects → Bin for 30 days, then it’s permanently deleted.',
    'Le retire de partout. Vous pouvez le restaurer depuis Projets → Corbeille pendant 30 jours, puis il est supprimé définitivement.',
    todoPt('Removes it from everywhere. You can restore it from Projects → Bin for 30 days, then it’s permanently deleted.'),
  ],

  everything: ['Everything', 'Tout', todoPt('Everything')],
  readOnly: ['Read only', 'Lecture seule', todoPt('Read only')],
  /* A role as the server spells it, said as a person would. */
  role: [
    (role: string) => role,
    (role: string) =>
      (({ owner: 'propriétaire', admin: 'administrateur', member: 'membre', guest: 'invité', client: 'client' }) as Record<string, string>)[
        role
      ] ?? role,
    todoPt((role: string) => role),
  ],
  noLongerAMember: ['no longer a member', 'n’est plus membre', todoPt('no longer a member')],

  changeColour: ['Change colour', 'Changer la couleur', todoPt('Change colour')],
  changeColourFor: [
    (name: string) => `Change colour for ${name}`,
    (name: string) => `Changer la couleur de ${name}`,
    todoPt((name: string) => `Change colour for ${name}`),
  ],
  removeFrom: [
    (n: number) => `Remove from ${n === 1 ? '1 task' : `${n} tasks`}`,
    (n: number) => `Retirer de ${n} ${one(n) ? 'tâche' : 'tâches'}`,
    todoPt((n: number) => `Remove from ${n === 1 ? '1 task' : `${n} tasks`}`),
  ],
  labelExists: [
    'A label with this name already exists.',
    'Une étiquette porte déjà ce nom.',
    todoPt('A label with this name already exists.'),
  ],
  colourOf: [(name: string) => `Colour of ${name}`, (name: string) => `Couleur de ${name}`, todoPt((name: string) => `Colour of ${name}`)],
  move: [(name: string) => `Move ${name}`, (name: string) => `Déplacer ${name}`, todoPt((name: string) => `Move ${name}`)],
  dragToReorder: [
    'Drag to reorder, or use the arrow keys',
    'Faites glisser pour réorganiser, ou utilisez les flèches',
    todoPt('Drag to reorder, or use the arrow keys'),
  ],
  changeIconFor: [
    (name: string) => `Change icon for ${name}`,
    (name: string) => `Changer l’icône de ${name}`,
    todoPt((name: string) => `Change icon for ${name}`),
  ],
  removeNamed: [(name: string) => `Remove ${name}`, (name: string) => `Retirer ${name}`, todoPt((name: string) => `Remove ${name}`)],
  whereTheyGo: [
    (n: number) => (n === 1 ? 'This list has 1 task. Choose where it goes.' : `This list has ${n} tasks. Choose where they go.`),
    (n: number) =>
      one(n)
        ? `Cette liste contient ${n} tâche. Choisissez où la déplacer.`
        : `Cette liste contient ${n} tâches. Choisissez où les déplacer.`,
    todoPt((n: number) => (n === 1 ? 'This list has 1 task. Choose where it goes.' : `This list has ${n} tasks. Choose where they go.`)),
  ],
  moveTasksTo: ['Move tasks to', 'Déplacer les tâches vers', todoPt('Move tasks to')],
  noList: ['No list', 'Sans liste', todoPt('No list')],
})
