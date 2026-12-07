import { one, say, todoPt } from '../data/words.js'

/** A task's own screen — `ui/TaskDetail.tsx`. A task is feminine. */
export const TASK_DETAIL = say({
  agentWorking: [
    (who: string) => `${who} is working on it`,
    (who: string) => `${who} y travaille`,
    todoPt((who: string) => `${who} is working on it`),
  ],
  /* An agent given it while it was still being written waits for it to be
     quiet. */
  agentStarts: [
    (who: string) => `${who} starts soon`,
    (who: string) => `${who} commence bientôt`,
    todoPt((who: string) => `${who} starts soon`),
  ],
  agentStartsWhy: [
    (who: string) => `${who} starts once the task hasn’t changed for a minute.`,
    (who: string) => `${who} commence quand la tâche n’a pas changé depuis une minute.`,
    todoPt((who: string) => `${who} starts once the task hasn’t changed for a minute.`),
  ],
  backToTasks: ['Back to Tasks', 'Retour aux tâches', todoPt('Back to Tasks')],
  notFound: [
    'Can’t find this task. It may have been deleted, or it’s in a project you’re not a member of.',
    'Tâche introuvable. Elle a peut-être été supprimée, ou elle se trouve dans un projet dont vous n’êtes pas membre.',
    todoPt('Can’t find this task. It may have been deleted, or it’s in a project you’re not a member of.'),
  ],
  couldNotCopy: ['Couldn’t copy. Try again.', 'Impossible de copier. Réessayez.', todoPt('Couldn’t copy. Try again.')],
  more: ['More', 'Plus', todoPt('More')],
  /* The task as a prompt for an agent. */
  viewAsPrompt: ['View as prompt', 'Voir en prompt', todoPt('View as prompt')],
  promptTitle: [
    (handle: string) => `${handle} as a prompt`,
    (handle: string) => `${handle} en prompt`,
    todoPt((handle: string) => `${handle} as a prompt`),
  ],
  promptCopy: ['Copy', 'Copier', todoPt('Copy')],
  promptCopied: ['Copied', 'Copié', todoPt('Copied')],
  promptFailed: [
    'Couldn’t load the prompt. Close this and try again.',
    'Impossible de charger le prompt. Fermez et réessayez.',
    todoPt('Couldn’t load the prompt. Close this and try again.'),
  ],
  copyLink: ['Copy link', 'Copier le lien', todoPt('Copy link')],
  linkCopied: ['Link copied', 'Lien copié', todoPt('Link copied')],
  exportPdf: ['Export PDF', 'Exporter en PDF', todoPt('Export PDF')],
  /* A copy in a project. */
  copyToProject: ['Copy to project…', 'Copier vers un projet…', todoPt('Copy to project…')],
  copyTitle: [
    (handle: string) => `Copy ${handle} to a project`,
    (handle: string) => `Copier ${handle} vers un projet`,
    todoPt((handle: string) => `Copy ${handle} to a project`),
  ],
  copyThisProject: ['This project', 'Ce projet', todoPt('This project')],
  copyNowhere: [
    'There’s no project you can add tasks to.',
    'Aucun projet où vous pouvez ajouter des tâches.',
    todoPt('There’s no project you can add tasks to.'),
  ],
  copyPick: [
    'Choose a project to see what the copy will be.',
    'Choisissez un projet pour voir ce que sera la copie.',
    todoPt('Choose a project to see what the copy will be.'),
  ],
  copyHere: [
    'A copy with its own number, beside the original.',
    'Une copie avec son propre numéro, à côté de l’originale.',
    todoPt('A copy with its own number, beside the original.'),
  ],
  copyThere: [
    (p: string) => `A copy in ${p}, with its own number. The original stays where it is.`,
    (p: string) => `Une copie dans ${p}, avec son propre numéro. L’originale reste où elle est.`,
    todoPt((p: string) => `A copy in ${p}, with its own number. The original stays where it is.`),
  ],
  copyList: [(l: string) => `Goes to ${l}.`, (l: string) => `Elle ira dans ${l}.`, todoPt((l: string) => `Goes to ${l}.`)],
  copyParts: [
    (n: number) => (n === 1 ? '1 subtask is copied, done or not as it is.' : `${n} subtasks are copied, done or not as they are.`),
    (n: number) =>
      n === 1
        ? '1 sous-tâche est copiée, terminée ou non comme elle l’est.'
        : `${n} sous-tâches sont copiées, terminées ou non comme elles le sont.`,
    todoPt((n: number) => (n === 1 ? '1 subtask is copied, done or not as it is.' : `${n} subtasks are copied, done or not as they are.`)),
  ],
  copyFiles: [
    (n: number) => (n === 1 ? '1 file in the description is copied.' : `${n} files in the description are copied.`),
    (n: number) => (n === 1 ? '1 fichier de la description est copié.' : `${n} fichiers de la description sont copiés.`),
    todoPt((n: number) => (n === 1 ? '1 file in the description is copied.' : `${n} files in the description are copied.`)),
  ],
  copyLabels: [
    (names: string) => `Labels left off: ${names}.`,
    (names: string) => `Étiquettes non reprises : ${names}.`,
    todoPt((names: string) => `Labels left off: ${names}.`),
  ],
  copyUnassigned: [
    (names: string, p: string) => `Not assigned to ${names}. They aren’t on ${p}.`,
    (names: string, p: string) => `Non attribuée à ${names}. Ils ne sont pas membres de ${p}.`,
    todoPt((names: string, p: string) => `Not assigned to ${names}. They aren’t on ${p}.`),
  ],
  copyNotCarried: [
    'Comments, history, time and the sprint stay with the original.',
    'Les commentaires, l’historique, le temps et le sprint restent avec l’originale.',
    todoPt('Comments, history, time and the sprint stay with the original.'),
  ],
  copyGithubTo: [
    (p: string) => `It becomes an issue in ${p}’s GitHub repository.`,
    (p: string) => `Elle deviendra un ticket dans le dépôt GitHub de ${p}.`,
    todoPt((p: string) => `It becomes an issue in ${p}’s GitHub repository.`),
  ],
  copy: ['Copy', 'Copier', todoPt('Copy')],
  copying: ['Copying…', 'Copie…', todoPt('Copying…')],
  couldntCopy: [
    'Couldn’t copy the task. Try again.',
    'Impossible de copier la tâche. Réessayez.',
    todoPt('Couldn’t copy the task. Try again.'),
  ],
  /* The facts at the head of the PDF. */
  done: ['Done', 'Terminée', todoPt('Done')],
  assignedTo: [(who: string) => `Assigned to ${who}`, (who: string) => `Attribuée à ${who}`, todoPt((who: string) => `Assigned to ${who}`)],
  dueOn: [(day: string) => `Due ${day}`, (day: string) => `Échéance le ${day}`, todoPt((day: string) => `Due ${day}`)],
  noList: ['No list', 'Aucune liste', todoPt('No list')],
  noOne: ['No one', 'Personne', todoPt('No one')],
  nLabels: [
    (n: number) => (n === 1 ? `${n} label` : `${n} labels`),
    (n: number) => (one(n) ? `${n} étiquette` : `${n} étiquettes`),
    todoPt((n: number) => (n === 1 ? `${n} label` : `${n} labels`)),
  ],
  /* No priority — a priority is feminine. */
  noPriority: ['None', 'Aucune', todoPt('None')],
  dueDateOf: [
    (title: string) => `Due date of ${title}`,
    (title: string) => `Échéance de ${title}`,
    todoPt((title: string) => `Due date of ${title}`),
  ],
  startDateOf: [
    (title: string) => `Start date of ${title}`,
    (title: string) => `Date de début de ${title}`,
    todoPt((title: string) => `Start date of ${title}`),
  ],
  noHistory: ['No history yet', 'Aucun historique pour l’instant', todoPt('No history yet')],
  seeMoreInActivity: ['See more in Activity', 'Voir plus dans Activité', todoPt('See more in Activity')],
  /* No time logged — a time is masculine. */
  noTime: ['None', 'Aucun', todoPt('None')],
  removeHours: [(hours: string) => `Remove ${hours}`, (hours: string) => `Retirer ${hours}`, todoPt((hours: string) => `Remove ${hours}`)],
  dayOfTheTime: ['Date the time was spent', 'Date du temps passé', todoPt('Date the time was spent')],
  /* Changing your own entry. */
  changeHours: [(hours: string) => `Change ${hours}`, (hours: string) => `Modifier ${hours}`, todoPt((hours: string) => `Change ${hours}`)],
  addNote: ['Add a note', 'Ajouter une note', todoPt('Add a note')],
  noteOfTheTime: ['Note', 'Note', todoPt('Note')],
  /* What AI tools reported spending on it. */
  aiUsage: ['AI usage', 'Utilisation de l’IA', todoPt('AI usage')],
  tokens: [(n: string) => `${n} tokens`, (n: string) => `${n} jetons`, todoPt((n: string) => `${n} tokens`)],
  removeSpend: [(what: string) => `Remove ${what}`, (what: string) => `Retirer ${what}`, todoPt((what: string) => `Remove ${what}`)],
  /* What the pickers on the new sub-task's form name it after: "Priority
     of the new sub-task", "Priorité de la nouvelle sous-tâche". */
  theNewSubTask: ['the new sub-task', 'la nouvelle sous-tâche', todoPt('the new sub-task')],
  triageHead: ['In Triage', 'En triage', todoPt('In Triage')],
  triageWaits: ['Nobody has accepted this yet.', 'Personne ne l’a encore acceptée.', todoPt('Nobody has accepted this yet.')],
  triageMarkAs: ['Mark as duplicate', 'Marquer comme doublon', todoPt('Mark as duplicate')],
  triageAccept: ['Accept', 'Accepter', todoPt('Accept')],
  triageDeclined: ['Declined in Triage.', 'Refusée au triage.', todoPt('Declined in Triage.')],
  triageDeclinedBecause: [
    (why: string) => `Declined in Triage: ${why}`,
    (why: string) => `Refusée au triage : ${why}`,
    todoPt((why: string) => `Declined in Triage: ${why}`),
  ],
  triageCanceled: ['Canceled', 'Annulé', todoPt('Canceled')],
  triageNotSaid: [
    'Moved, but the comment couldn’t be added.',
    'Déplacée, mais le commentaire n’a pas pu être ajouté.',
    todoPt('Moved, but the comment couldn’t be added.'),
  ],
  triageDecline: ['Decline', 'Refuser', todoPt('Decline')],
  triageDuplicate: ['Duplicate', 'Doublon', todoPt('Duplicate')],
  triageWhy: ['Why (optional)', 'Pourquoi (facultatif)', todoPt('Why (optional)')],
  triageWhichOne: ['Choose the task it repeats', 'Choisissez la tâche qu’elle répète', todoPt('Choose the task it repeats')],
  triageFind: ['Find the task it repeats', 'Trouver la tâche qu’elle répète', todoPt('Find the task it repeats')],
  triageDuplicateOf: [
    (of: string) => `Duplicate of ${of}.`,
    (of: string) => `Doublon de ${of}.`,
    todoPt((of: string) => `Duplicate of ${of}.`),
  ],
  /* What it waits on and what waits on it. */
  blockedBy: ['Blocked by', 'Bloquée par', todoPt('Blocked by')],
  blocks: ['Blocks', 'Bloque', todoPt('Blocks')],
  addBlocker: ['Add a blocker', 'Ajouter une tâche bloquante', todoPt('Add a blocker')],
  findBlocker: ['Find the task it waits on', 'Trouver la tâche attendue', todoPt('Find the task it waits on')],
  removeBlocker: [
    (handle: string) => `Remove ${handle}`,
    (handle: string) => `Retirer ${handle}`,
    todoPt((handle: string) => `Remove ${handle}`),
  ],
  blockerLoop: [
    'That would make a loop: it already waits on this task.',
    'Cela créerait une boucle : elle attend déjà cette tâche.',
    todoPt('That would make a loop: it already waits on this task.'),
  ],
  blockerFailed: ['Couldn’t add it. Try again.', 'Impossible de l’ajouter. Réessayez.', todoPt('Couldn’t add it. Try again.')],
  noTaskFound: ['No task found.', 'Aucune tâche trouvée.', todoPt('No task found.')],
  triageFoldedIn: [
    (it: string) => `${it} was a duplicate of this and was closed.`,
    (it: string) => `${it} était un doublon de cette tâche et a été fermée.`,
    todoPt((it: string) => `${it} was a duplicate of this and was closed.`),
  ],
})
