import { one, say } from '../data/words.js'

/** A task's own screen — `ui/TaskDetail.tsx`. A task is feminine. */
export const TASK_DETAIL = say({
  agentWorking: [
    (who: string) => `${who} is working on it`,
    (who: string) => `${who} y travaille`,
    (who: string) => `${who} está trabalhando nisso`,
  ],
  /* An agent given it while it was still being written waits for it to be
     quiet. */
  agentStarts: [
    (who: string) => `${who} starts soon`,
    (who: string) => `${who} commence bientôt`,
    (who: string) => `${who} começa em breve`,
  ],
  agentStartsWhy: [
    (who: string) => `${who} starts once the task hasn’t changed for a minute.`,
    (who: string) => `${who} commence quand la tâche n’a pas changé depuis une minute.`,
    (who: string) => `${who} começa quando a tarefa ficar um minuto sem mudanças.`,
  ],
  backToTasks: ['Back to Tasks', 'Retour aux tâches', 'Voltar para Tarefas'],
  notFound: [
    'Can’t find this task. It may have been deleted, or it’s in a project you’re not a member of.',
    'Tâche introuvable. Elle a peut-être été supprimée, ou elle se trouve dans un projet dont vous n’êtes pas membre.',
    'Não foi possível encontrar esta tarefa. Talvez tenha sido excluída ou esteja em um projeto do qual você não é membro.',
  ],
  couldNotCopy: ['Couldn’t copy. Try again.', 'Impossible de copier. Réessayez.', 'Não foi possível copiar. Tente novamente.'],
  more: ['More', 'Plus', 'Mais'],
  /* The task as a prompt for an agent. */
  viewAsPrompt: ['View as prompt', 'Voir en prompt', 'Ver como prompt'],
  promptTitle: [
    (handle: string) => `${handle} as a prompt`,
    (handle: string) => `${handle} en prompt`,
    (handle: string) => `${handle} como prompt`,
  ],
  promptCopy: ['Copy', 'Copier', 'Copiar'],
  promptCopied: ['Copied', 'Copié', 'Copiado'],
  promptFailed: [
    'Couldn’t load the prompt. Close this and try again.',
    'Impossible de charger le prompt. Fermez et réessayez.',
    'Não foi possível carregar o prompt. Feche e tente novamente.',
  ],
  copyLink: ['Copy link', 'Copier le lien', 'Copiar link'],
  linkCopied: ['Link copied', 'Lien copié', 'Link copiado'],
  exportPdf: ['Export PDF', 'Exporter en PDF', 'Exportar PDF'],
  /* A copy in a project. */
  copyToProject: ['Copy to project…', 'Copier vers un projet…', 'Copiar para um projeto…'],
  copyTitle: [
    (handle: string) => `Copy ${handle} to a project`,
    (handle: string) => `Copier ${handle} vers un projet`,
    (handle: string) => `Copiar ${handle} para um projeto`,
  ],
  copyThisProject: ['This project', 'Ce projet', 'Este projeto'],
  copyNowhere: [
    'There’s no project you can add tasks to.',
    'Aucun projet où vous pouvez ajouter des tâches.',
    'Não há nenhum projeto em que você possa adicionar tarefas.',
  ],
  copyPick: [
    'Choose a project to see what the copy will be.',
    'Choisissez un projet pour voir ce que sera la copie.',
    'Escolha um projeto para ver como a cópia vai ficar.',
  ],
  copyHere: [
    'A copy with its own number, beside the original.',
    'Une copie avec son propre numéro, à côté de l’originale.',
    'Uma cópia com número próprio, ao lado da original.',
  ],
  copyThere: [
    (p: string) => `A copy in ${p}, with its own number. The original stays where it is.`,
    (p: string) => `Une copie dans ${p}, avec son propre numéro. L’originale reste où elle est.`,
    (p: string) => `Uma cópia em ${p}, com número próprio. A original fica onde está.`,
  ],
  copyList: [(l: string) => `Goes to ${l}.`, (l: string) => `Elle ira dans ${l}.`, (l: string) => `Vai para ${l}.`],
  copyParts: [
    (n: number) => (n === 1 ? '1 subtask is copied, done or not as it is.' : `${n} subtasks are copied, done or not as they are.`),
    (n: number) =>
      n === 1
        ? '1 sous-tâche est copiée, terminée ou non comme elle l’est.'
        : `${n} sous-tâches sont copiées, terminées ou non comme elles le sont.`,
    (n: number) =>
      n === 1 ? '1 subtarefa é copiada, concluída ou não, como está.' : `${n} subtarefas são copiadas, concluídas ou não, como estão.`,
  ],
  copyFiles: [
    (n: number) => (n === 1 ? '1 file in the description is copied.' : `${n} files in the description are copied.`),
    (n: number) => (n === 1 ? '1 fichier de la description est copié.' : `${n} fichiers de la description sont copiés.`),
    (n: number) => (n === 1 ? '1 arquivo da descrição é copiado.' : `${n} arquivos da descrição são copiados.`),
  ],
  copyLabels: [
    (names: string) => `Labels left off: ${names}.`,
    (names: string) => `Étiquettes non reprises : ${names}.`,
    (names: string) => `Etiquetas que ficam de fora: ${names}.`,
  ],
  copyUnassigned: [
    (names: string, p: string) => `Not assigned to ${names}. They aren’t on ${p}.`,
    (names: string, p: string) => `Non attribuée à ${names}. Ils ne sont pas membres de ${p}.`,
    (names: string, p: string) => `Não atribuída a ${names}, por não estar em ${p}.`,
  ],
  copyNotCarried: [
    'Comments, history, time and the sprint stay with the original.',
    'Les commentaires, l’historique, le temps et le sprint restent avec l’originale.',
    'Comentários, histórico, tempo e sprint ficam com a original.',
  ],
  copyGithubTo: [
    (p: string) => `It becomes an issue in ${p}’s GitHub repository.`,
    (p: string) => `Elle deviendra un ticket dans le dépôt GitHub de ${p}.`,
    (p: string) => `Ela vira uma issue no repositório do GitHub de ${p}.`,
  ],
  copy: ['Copy', 'Copier', 'Copiar'],
  copying: ['Copying…', 'Copie…', 'Copiando…'],
  couldntCopy: [
    'Couldn’t copy the task. Try again.',
    'Impossible de copier la tâche. Réessayez.',
    'Não foi possível copiar a tarefa. Tente novamente.',
  ],
  /* The facts at the head of the PDF. */
  done: ['Done', 'Terminée', 'Concluída'],
  assignedTo: [(who: string) => `Assigned to ${who}`, (who: string) => `Attribuée à ${who}`, (who: string) => `Atribuída a ${who}`],
  dueOn: [(day: string) => `Due ${day}`, (day: string) => `Échéance le ${day}`, (day: string) => `Prazo em ${day}`],
  noList: ['No list', 'Aucune liste', 'Nenhuma lista'],
  noOne: ['No one', 'Personne', 'Ninguém'],
  nLabels: [
    (n: number) => (n === 1 ? `${n} label` : `${n} labels`),
    (n: number) => (one(n) ? `${n} étiquette` : `${n} étiquettes`),
    (n: number) => (one(n) ? `${n} etiqueta` : `${n} etiquetas`),
  ],
  /* No priority — a priority is feminine. */
  noPriority: ['None', 'Aucune', 'Nenhuma'],
  dueDateOf: [(title: string) => `Due date of ${title}`, (title: string) => `Échéance de ${title}`, (title: string) => `Prazo de ${title}`],
  startDateOf: [
    (title: string) => `Start date of ${title}`,
    (title: string) => `Date de début de ${title}`,
    (title: string) => `Data de início de ${title}`,
  ],
  noHistory: ['No history yet', 'Aucun historique pour l’instant', 'Nenhum histórico ainda'],
  seeMoreInActivity: ['See more in Activity', 'Voir plus dans Activité', 'Ver mais em Atividade'],
  /* No time logged — a time is masculine. */
  noTime: ['None', 'Aucun', 'Nenhum'],
  removeHours: [(hours: string) => `Remove ${hours}`, (hours: string) => `Retirer ${hours}`, (hours: string) => `Remover ${hours}`],
  dayOfTheTime: ['Date the time was spent', 'Date du temps passé', 'Data em que o tempo foi gasto'],
  /* Changing your own entry. */
  changeHours: [(hours: string) => `Change ${hours}`, (hours: string) => `Modifier ${hours}`, (hours: string) => `Alterar ${hours}`],
  addNote: ['Add a note', 'Ajouter une note', 'Adicionar uma nota'],
  noteOfTheTime: ['Note', 'Note', 'Nota'],
  /* What AI tools reported spending on it. */
  aiUsage: ['AI usage', 'Utilisation de l’IA', 'Uso de IA'],
  tokens: [(n: string) => `${n} tokens`, (n: string) => `${n} jetons`, (n: string) => `${n} tokens`],
  removeSpend: [(what: string) => `Remove ${what}`, (what: string) => `Retirer ${what}`, (what: string) => `Remover ${what}`],
  /* What the pickers on the new sub-task's form name it after: "Priority
     of the new sub-task", "Priorité de la nouvelle sous-tâche". */
  theNewSubTask: ['the new sub-task', 'la nouvelle sous-tâche', 'a nova subtarefa'],
  triageHead: ['In Triage', 'En triage', 'Na triagem'],
  triageWaits: ['Nobody has accepted this yet.', 'Personne ne l’a encore acceptée.', 'Ninguém aceitou ainda.'],
  triageMarkAs: ['Mark as duplicate', 'Marquer comme doublon', 'Marcar como duplicada'],
  triageAccept: ['Accept', 'Accepter', 'Aceitar'],
  triageDeclined: ['Declined in Triage.', 'Refusée au triage.', 'Recusada na triagem.'],
  triageDeclinedBecause: [
    (why: string) => `Declined in Triage: ${why}`,
    (why: string) => `Refusée au triage : ${why}`,
    (why: string) => `Recusada na triagem: ${why}`,
  ],
  triageCanceled: ['Canceled', 'Annulé', 'Cancelada'],
  triageNotSaid: [
    'Moved, but the comment couldn’t be added.',
    'Déplacée, mais le commentaire n’a pas pu être ajouté.',
    'Movida, mas não foi possível adicionar o comentário.',
  ],
  triageDecline: ['Decline', 'Refuser', 'Recusar'],
  triageDuplicate: ['Duplicate', 'Doublon', 'Duplicada'],
  triageWhy: ['Why (optional)', 'Pourquoi (facultatif)', 'Por quê (opcional)'],
  triageWhichOne: ['Choose the task it repeats', 'Choisissez la tâche qu’elle répète', 'Escolha a tarefa que ela repete'],
  triageFind: ['Find the task it repeats', 'Trouver la tâche qu’elle répète', 'Encontrar a tarefa que ela repete'],
  triageDuplicateOf: [(of: string) => `Duplicate of ${of}.`, (of: string) => `Doublon de ${of}.`, (of: string) => `Duplicada de ${of}.`],
  /* What it waits on and what waits on it. */
  blockedBy: ['Blocked by', 'Bloquée par', 'Bloqueada por'],
  blocks: ['Blocks', 'Bloque', 'Bloqueia'],
  addBlocker: ['Add a blocker', 'Ajouter une tâche bloquante', 'Adicionar um bloqueio'],
  findBlocker: ['Find the task it waits on', 'Trouver la tâche attendue', 'Encontrar a tarefa que ela aguarda'],
  removeBlocker: [(handle: string) => `Remove ${handle}`, (handle: string) => `Retirer ${handle}`, (handle: string) => `Remover ${handle}`],
  blockerLoop: [
    'That would make a loop: it already waits on this task.',
    'Cela créerait une boucle : elle attend déjà cette tâche.',
    'Isso criaria um ciclo: ela já aguarda esta tarefa.',
  ],
  blockerFailed: ['Couldn’t add it. Try again.', 'Impossible de l’ajouter. Réessayez.', 'Não foi possível adicionar. Tente novamente.'],
  noTaskFound: ['No task found.', 'Aucune tâche trouvée.', 'Nenhuma tarefa encontrada.'],
  triageFoldedIn: [
    (it: string) => `${it} was a duplicate of this and was closed.`,
    (it: string) => `${it} était un doublon de cette tâche et a été fermée.`,
    (it: string) => `${it} era uma duplicata desta e foi fechada.`,
  ],
})
