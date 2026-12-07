import { say, todoPt } from '../data/words.js'

/** What an activity event says — `data/said.ts`, for the feed and a task's history. */

/** The same words whatever the thing is called — English does not agree. */
const both = (s: string): readonly [string, string] => [s, s]

/**
 * What somebody did, by the action's own name, with what it was done to
 * coming straight after: "Sam commented on Fix the login", "Sam a commenté
 * Fix the login". Each French line is written so that the object can follow
 * the verb, which is where the screen puts it.
 */
export const DONE = say<Record<string, string>>({
  'project.create': ['created the project', 'a créé le projet', todoPt('created the project')],
  'project.copy': ['created the project as a copy', 'a créé le projet en tant que copie', todoPt('created the project as a copy')],
  'project.import': [
    'imported the project from another tool',
    'a importé le projet depuis un autre outil',
    todoPt('imported the project from another tool'),
  ],
  'cycle.create': ['added a sprint', 'a ajouté un sprint', todoPt('added a sprint')],
  'project.update': ['changed the project', 'a modifié le projet', todoPt('changed the project')],
  'project.icon': ['updated the project’s picture', 'a mis à jour l’image du projet', todoPt('updated the project’s picture')],
  'project.icon.remove': ['removed the project’s picture', 'a retiré l’image du projet', todoPt('removed the project’s picture')],
  'project.archive': ['archived the project', 'a archivé le projet', todoPt('archived the project')],
  'project.unarchive': ['unarchived the project', 'a désarchivé le projet', todoPt('unarchived the project')],
  'project.github': [
    'linked a GitHub repository to the project',
    'a lié un dépôt GitHub au projet',
    todoPt('linked a GitHub repository to the project'),
  ],
  'project.ai_budget': ['changed the project’s AI budget', 'a modifié le budget IA du projet', todoPt('changed the project’s AI budget')],
  'github.install': ['connected GitHub', 'a connecté GitHub', todoPt('connected GitHub')],
  'project.slack': ['chose the project’s Slack channel', 'a choisi le canal Slack du projet', todoPt('chose the project’s Slack channel')],
  'project.feedback.on': [
    'turned on the project’s feedback page',
    'a activé la page de retours du projet',
    todoPt('turned on the project’s feedback page'),
  ],
  'project.feedback.off': [
    'turned off the project’s feedback page',
    'a désactivé la page de retours du projet',
    todoPt('turned off the project’s feedback page'),
  ],
  'project.slack.stop': [
    'stopped posting the project to Slack',
    'a arrêté la publication du projet dans Slack',
    todoPt('stopped posting the project to Slack'),
  ],
  'slack.connect': ['connected Slack', 'a connecté Slack', todoPt('connected Slack')],
  'slack.disconnect': ['disconnected Slack', 'a déconnecté Slack', todoPt('disconnected Slack')],
  /* Work brought across from another product. */
  'import.start': ['started an import', 'a lancé une importation', todoPt('started an import')],
  'import.stop': ['stopped an import', 'a arrêté une importation', todoPt('stopped an import')],
  'import.end': ['finished an import', 'a terminé une importation', todoPt('finished an import')],
  'project.member.add': ['added someone to the project', 'a ajouté quelqu’un au projet', todoPt('added someone to the project')],
  'project.member.remove': ['removed someone from the project', 'a retiré quelqu’un du projet', todoPt('removed someone from the project')],
  'project.leave': ['left the project', 'a quitté le projet', todoPt('left the project')],
  'project.member.rights': [
    'changed someone’s permissions',
    'a modifié les autorisations de quelqu’un',
    todoPt('changed someone’s permissions'),
  ],
  'task.create': ['created', 'a créé', todoPt('created')],
  'task.update': ['changed', 'a modifié', todoPt('changed')],
  'task.delete': ['deleted', 'a supprimé', todoPt('deleted')],
  /* A copy, and the original it came from. */
  'task.copy': ['copied', 'a copié', todoPt('copied')],
  'task.copied': ['copied', 'a copié', todoPt('copied')],
  /* The next one of a series, made when the last was done. */
  'task.repeat': ['made the next one of', 'a créé la suivante de', todoPt('made the next one of')],
  'task.comment': ['commented on', 'a commenté', todoPt('commented on')],
  /* Approve & merge on the task. */
  'task.merge': ['merged a pull request of', 'a fusionné une pull request de', todoPt('merged a pull request of')],
  'task.comment.edit': ['edited a comment on', 'a modifié un commentaire sur', todoPt('edited a comment on')],
  'task.comment.delete': ['deleted a comment on', 'a supprimé un commentaire sur', todoPt('deleted a comment on')],
  /* Undo, after a delete. */
  'task.comment.restore': ['restored a comment on', 'a restauré un commentaire sur', todoPt('restored a comment on')],
  /* An event. */
  'event.create': ['added the event', 'a ajouté l’événement', todoPt('added the event')],
  'event.update': ['changed the event', 'a modifié l’événement', todoPt('changed the event')],
  'event.delete': ['deleted the event', 'a supprimé l’événement', todoPt('deleted the event')],
  'event.restore': ['restored the event', 'a restauré l’événement', todoPt('restored the event')],
  'post.create': ['announced', 'a publié', todoPt('announced')],
  'post.update': ['edited', 'a modifié', todoPt('edited')],
  'post.delete': ['deleted', 'a supprimé', todoPt('deleted')],
  'post.restore': ['restored', 'a restauré', todoPt('restored')],
  'post.comment': ['replied to', 'a répondu à', todoPt('replied to')],
  'post.comment.edit': ['edited a reply to', 'a modifié une réponse à', todoPt('edited a reply to')],
  'post.comment.delete': ['deleted a reply to', 'a supprimé une réponse à', todoPt('deleted a reply to')],
  'post.comment.restore': ['restored a reply to', 'a restauré une réponse à', todoPt('restored a reply to')],
  'file.create': ['wrote', 'a rédigé', todoPt('wrote')],
  'file.upload': ['uploaded', 'a importé', todoPt('uploaded')],
  'file.update': ['edited', 'a modifié', todoPt('edited')],
  'file.public': ['shared to the web', 'a rendu public', todoPt('shared to the web')],
  'file.private': ['stopped sharing to the web', 'a rendu privé', todoPt('stopped sharing to the web')],
  /* Saved as a template, and taken back. */
  'file.template': ['saved as a template', 'a enregistré comme modèle', todoPt('saved as a template')],
  'file.untemplate': ['stopped using as a template', 'a retiré des modèles', todoPt('stopped using as a template')],
  /* The project's instructions for agents. */
  'file.for_agents': ['marked for agents', 'a marqué pour les agents', todoPt('marked for agents')],
  'file.not_for_agents': ['stopped marking for agents', 'a retiré la mention pour les agents', todoPt('stopped marking for agents')],
  /* Published, and who it is for changed. */
  'file.publish': ['published', 'a publié', todoPt('published')],
  'file.access': ['changed who can see', 'a modifié qui peut voir', todoPt('changed who can see')],
  /* Who may change it. */
  'file.editors': ['changed who can edit', 'a modifié qui peut modifier', todoPt('changed who can edit')],
  'file.delete': ['deleted', 'a supprimé', todoPt('deleted')],
  /* Undo, after a delete. */
  'file.restore': ['restored', 'a restauré', todoPt('restored')],
  /* For good, from Recently Deleted. */
  'file.purge': ['deleted forever', 'a supprimé définitivement', todoPt('deleted forever')],
  'file.comment': ['commented on', 'a commenté', todoPt('commented on')],
  'file.comment.edit': ['edited a comment on', 'a modifié un commentaire sur', todoPt('edited a comment on')],
  'file.comment.delete': ['deleted a comment on', 'a supprimé un commentaire sur', todoPt('deleted a comment on')],
  'file.comment.restore': ['restored a comment on', 'a restauré un commentaire sur', todoPt('restored a comment on')],
  'conversation.create': ['created the channel', 'a créé le canal', todoPt('created the channel')],
  'conversation.delete': ['deleted the channel', 'a supprimé le canal', todoPt('deleted the channel')],
  'conversation.restore': ['restored the channel', 'a restauré le canal', todoPt('restored the channel')],
  'conversation.rename': ['renamed the channel', 'a renommé le canal', todoPt('renamed the channel')],
  'conversation.members': ['changed the members of', 'a modifié les membres de', todoPt('changed the members of')],
  'conversation.import': ['imported Slack history into', 'a importé l’historique Slack dans', todoPt('imported Slack history into')],
  'list.progress': ['updated a list’s progress', 'a mis à jour l’avancement d’une liste', todoPt('updated a list’s progress')],
  'list.delete': ['deleted a list', 'a supprimé une liste', todoPt('deleted a list')],
  /* Who takes a list's new tasks. */
  'list.agent': [
    'changed which agent takes a list’s new tasks',
    'a modifié l’agent qui prend les nouvelles tâches d’une liste',
    todoPt('changed which agent takes a list’s new tasks'),
  ],
  'task.import': [
    'imported tasks from a spreadsheet',
    'a importé des tâches depuis un tableur',
    todoPt('imported tasks from a spreadsheet'),
  ],
  /* Stop pressed on an agent's run. */
  'agent.run_stopped': ['stopped an agent working on', 'a arrêté un agent qui travaillait sur', todoPt('stopped an agent working on')],
  /* And on the work of an agent without a runner — the same words. */
  'agent.work_stopped': ['stopped an agent working on', 'a arrêté un agent qui travaillait sur', todoPt('stopped an agent working on')],
  /* Pause and Continue on a run. */
  'agent.run_paused': ['paused an agent working on', 'a mis en pause un agent qui travaillait sur', todoPt('paused an agent working on')],
  'agent.run_continued': ['let an agent continue on', 'a fait reprendre un agent sur', todoPt('let an agent continue on')],
  'time.log': ['logged time', 'a saisi du temps', todoPt('logged time')],
  'time.remove': ['removed logged time', 'a supprimé du temps saisi', todoPt('removed logged time')],
  'time.edit': ['changed logged time', 'a modifié du temps saisi', todoPt('changed logged time')],
  'people.role': ['changed someone’s role', 'a modifié le rôle de quelqu’un', todoPt('changed someone’s role')],
  'people.rights': ['changed what someone can create', 'a modifié ce que quelqu’un peut créer', todoPt('changed what someone can create')],
  'people.remove': ['removed someone', 'a retiré quelqu’un', todoPt('removed someone')],
  'people.leave': ['left the workspace', 'a quitté l’espace de travail', todoPt('left the workspace')],
  'conversation.leave': ['left the channel', 'a quitté le canal', todoPt('left the channel')],
})

/** The verb, where one action is several things — `task.update` above all. */
export const VERBS = say({
  moved: ['moved', 'a déplacé', todoPt('moved')],
  assigned: ['assigned', 'a attribué', todoPt('assigned')],
  /* "a retiré l’attribution de Fix the login à Sam": the task in the
     middle, where French has it. */
  unassigned: ['unassigned', 'a retiré l’attribution de', todoPt('unassigned')],
  setDue: ['set the due date on', 'a fixé l’échéance de', todoPt('set the due date on')],
  clearedDue: ['cleared the due date on', 'a retiré l’échéance de', todoPt('cleared the due date on')],
  /* The start, and both at once — a bar moved on the timeline. */
  setStart: ['set the start date on', 'a fixé la date de début de', todoPt('set the start date on')],
  clearedStart: ['cleared the start date on', 'a retiré la date de début de', todoPt('cleared the start date on')],
  setDates: ['changed the dates of', 'a modifié les dates de', todoPt('changed the dates of')],
  prioritised: ['prioritised', 'a défini la priorité de', todoPt('prioritised')],
  unprioritised: ['removed the priority from', 'a retiré la priorité de', todoPt('removed the priority from')],
  renamed: ['renamed', 'a renommé', todoPt('renamed')],
  finished: ['finished', 'a terminé', todoPt('finished')],
  reopened: ['reopened', 'a rouvert', todoPt('reopened')],
  scheduled: ['scheduled', 'a planifié', todoPt('scheduled')],
  wroteBody: ['edited the description of', 'a modifié la description de', todoPt('edited the description of')],
  reordered: ['reordered', 'a réordonné', todoPt('reordered')],
  setRepeat: ['set a repeat on', 'a défini la répétition de', todoPt('set a repeat on')],
  clearedRepeat: ['stopped repeating', 'a arrêté la répétition de', todoPt('stopped repeating')],
  labelled: ['labelled', 'a étiqueté', todoPt('labelled')],
  unlabelled: ['removed the labels from', 'a retiré les étiquettes de', todoPt('removed the labels from')],
  loggedTimeOn: ['logged time on', 'a saisi du temps sur', todoPt('logged time on')],
  removedTimeFrom: ['removed time from', 'a retiré du temps de', todoPt('removed time from')],
  changedTimeOn: ['changed time on', 'a modifié le temps sur', todoPt('changed time on')],
  changedEventLink: ['changed the link of the event', 'a modifié le lien de l’événement', todoPt('changed the link of the event')],
  movedEvent: ['moved the event', 'a déplacé l’événement', todoPt('moved the event')],
  renamedProject: ['renamed the project', 'a renommé le projet', todoPt('renamed the project')],
  changedTools: ['changed the project’s tools', 'a modifié les outils du projet', todoPt('changed the project’s tools')],
  reorderedTools: ['reordered the project’s tools', 'a réorganisé les outils du projet', todoPt('reordered the project’s tools')],
  wroteProjectBody: ['wrote the project description', 'a rédigé la description du projet', todoPt('wrote the project description')],
  clearedProjectBody: ['cleared the project description', 'a effacé la description du projet', todoPt('cleared the project description')],
  /* Several people on a task, or one. */
  severalOn: [
    'allowed several people on a task',
    'a autorisé plusieurs personnes sur une tâche',
    todoPt('allowed several people on a task'),
  ],
  severalOff: ['limited tasks to one assignee', 'a limité les tâches à un seul responsable', todoPt('limited tasks to one assignee')],
  /* The day the project's week starts on, or its weekend. */
  changedWeek: ['changed the project’s week', 'a modifié la semaine du projet', todoPt('changed the project’s week')],
  /* An earlier version put back. */
  restoredVersion: ['restored an earlier version of', 'a restauré une version antérieure de', todoPt('restored an earlier version of')],
  /* A folder made in Files. */
  madeFolder: ['made the folder', 'a créé le dossier', todoPt('made the folder')],
})

/**
 * The verb beside the thing itself, where nothing follows it. French puts
 * the pronoun before the verb and agrees with it — `l’a créée` for a task
 * or an announcement, `l’a créé` for a document — so each line is a pair:
 * what it says of a masculine thing, then of a feminine one.
 */
export const ALONE = say<Record<string, readonly [string, string]>>({
  'task.create': [both('created it'), ['l’a créé', 'l’a créée'], todoPt(both('created it'))],
  'task.update': [both('changed it'), ['l’a modifié', 'l’a modifiée'], todoPt(both('changed it'))],
  'task.delete': [both('deleted it'), ['l’a supprimé', 'l’a supprimée'], todoPt(both('deleted it'))],
  'task.copy': [both('made it as a copy'), ['l’a créé en copie', 'l’a créée en copie'], todoPt(both('made it as a copy'))],
  'task.copied': [both('copied it'), ['l’a copié', 'l’a copiée'], todoPt(both('copied it'))],
  'task.repeat': [
    both('made it as the next one'),
    ['l’a créé comme le suivant', 'l’a créée comme la suivante'],
    todoPt(both('made it as the next one')),
  ],
  setRepeat: [both('set it to repeat'), both('a défini la répétition'), todoPt(both('set it to repeat'))],
  clearedRepeat: [both('stopped it repeating'), both('a arrêté la répétition'), todoPt(both('stopped it repeating'))],
  'post.delete': [both('deleted it'), ['l’a supprimé', 'l’a supprimée'], todoPt(both('deleted it'))],
  'post.restore': [both('restored it'), ['l’a restauré', 'l’a restaurée'], todoPt(both('restored it'))],
  'file.delete': [both('deleted it'), ['l’a supprimé', 'l’a supprimée'], todoPt(both('deleted it'))],
  'file.restore': [both('restored it'), ['l’a restauré', 'l’a restaurée'], todoPt(both('restored it'))],
  'file.purge': [
    both('deleted it forever'),
    ['l’a supprimé définitivement', 'l’a supprimée définitivement'],
    todoPt(both('deleted it forever')),
  ],
  restoredVersion: [
    both('restored an earlier version'),
    both('a restauré une version antérieure'),
    todoPt(both('restored an earlier version')),
  ],
  madeFolder: [both('made it'), ['l’a créé', 'l’a créée'], todoPt(both('made it'))],
  moved: [both('moved it'), ['l’a déplacé', 'l’a déplacée'], todoPt(both('moved it'))],
  assigned: [both('assigned it'), ['l’a attribué', 'l’a attribuée'], todoPt(both('assigned it'))],
  unassigned: [both('unassigned it'), both('a retiré l’attribution'), todoPt(both('unassigned it'))],
  setDue: [both('set its due date'), both('a fixé l’échéance'), todoPt(both('set its due date'))],
  setStart: [both('set its start date'), both('a fixé la date de début'), todoPt(both('set its start date'))],
  clearedStart: [both('cleared its start date'), both('a retiré la date de début'), todoPt(both('cleared its start date'))],
  setDates: [both('changed its dates'), both('a modifié les dates'), todoPt(both('changed its dates'))],
  prioritised: [both('prioritised it'), both('a défini la priorité'), todoPt(both('prioritised it'))],
  renamed: [both('renamed it'), ['l’a renommé', 'l’a renommée'], todoPt(both('renamed it'))],
  finished: [both('finished it'), ['l’a terminé', 'l’a terminée'], todoPt(both('finished it'))],
  reopened: [both('reopened it'), ['l’a rouvert', 'l’a rouverte'], todoPt(both('reopened it'))],
  scheduled: [both('scheduled it'), ['l’a planifié', 'l’a planifiée'], todoPt(both('scheduled it'))],
  reordered: [both('reordered it'), ['l’a réordonné', 'l’a réordonnée'], todoPt(both('reordered it'))],
  labelled: [both('labelled it'), ['l’a étiqueté', 'l’a étiquetée'], todoPt(both('labelled it'))],
  'post.update': [both('edited it'), ['l’a modifié', 'l’a modifiée'], todoPt(both('edited it'))],
  'file.update': [both('edited it'), ['l’a modifié', 'l’a modifiée'], todoPt(both('edited it'))],
  'post.create': [both('announced it'), ['l’a publié', 'l’a publiée'], todoPt(both('announced it'))],
  'file.create': [both('wrote it'), ['l’a rédigé', 'l’a rédigée'], todoPt(both('wrote it'))],
  'file.upload': [both('uploaded it'), ['l’a importé', 'l’a importée'], todoPt(both('uploaded it'))],
  wroteBody: [both('edited its description'), both('a modifié la description'), todoPt(both('edited its description'))],
  'task.comment': [both('commented on it'), both('a ajouté un commentaire'), todoPt(both('commented on it'))],
  'task.merge': [both('merged its pull request'), both('a fusionné sa pull request'), todoPt(both('merged its pull request'))],
  'file.comment': [both('commented on it'), both('a ajouté un commentaire'), todoPt(both('commented on it'))],
  'task.comment.edit': [both('edited a comment on it'), both('a modifié un commentaire'), todoPt(both('edited a comment on it'))],
  'file.comment.edit': [both('edited a comment on it'), both('a modifié un commentaire'), todoPt(both('edited a comment on it'))],
  'task.comment.delete': [both('deleted a comment on it'), both('a supprimé un commentaire'), todoPt(both('deleted a comment on it'))],
  'file.comment.delete': [both('deleted a comment on it'), both('a supprimé un commentaire'), todoPt(both('deleted a comment on it'))],
  'task.comment.restore': [both('restored a comment on it'), both('a restauré un commentaire'), todoPt(both('restored a comment on it'))],
  'file.comment.restore': [both('restored a comment on it'), both('a restauré un commentaire'), todoPt(both('restored a comment on it'))],
  'post.comment': [both('replied to it'), both('a répondu'), todoPt(both('replied to it'))],
  'post.comment.edit': [both('edited a reply to it'), both('a modifié une réponse'), todoPt(both('edited a reply to it'))],
  'post.comment.delete': [both('deleted a reply to it'), both('a supprimé une réponse'), todoPt(both('deleted a reply to it'))],
  'post.comment.restore': [both('restored a reply to it'), both('a restauré une réponse'), todoPt(both('restored a reply to it'))],
  clearedDue: [both('cleared its due date'), both('a retiré l’échéance'), todoPt(both('cleared its due date'))],
  unprioritised: [both('removed its priority'), both('a retiré la priorité'), todoPt(both('removed its priority'))],
  unlabelled: [both('removed its labels'), both('a retiré les étiquettes'), todoPt(both('removed its labels'))],
  loggedTimeOn: [both('logged time on it'), both('a saisi du temps'), todoPt(both('logged time on it'))],
  removedTimeFrom: [both('removed time from it'), both('a retiré du temps'), todoPt(both('removed time from it'))],
  changedTimeOn: [both('changed time on it'), both('a modifié le temps'), todoPt(both('changed time on it'))],
})

/** What a person's role is called in a sentence, as the event kept it. */
const ROLE_FR: Record<string, string> = {
  owner: 'propriétaire',
  admin: 'administrateur',
  member: 'membre',
  guest: 'invité',
  client: 'client',
}

/** The rest of the sentence: what was changed, and to what. */
export const DETAIL = say({
  movedTo: [(to: string) => `to ${to}`, (to: string) => `vers ${to}`, todoPt((to: string) => `to ${to}`)],
  /* A copy names the other task by its handle, or the other project as
     "another project" to whoever is not on it. */
  copiedFrom: [(from: string) => `from ${from}`, (from: string) => `depuis ${from}`, todoPt((from: string) => `from ${from}`)],
  copiedTo: [(to: string) => `to ${to}`, (to: string) => `vers ${to}`, todoPt((to: string) => `to ${to}`)],
  /* A task put under another, or out from under it, by its handle. */
  under: [(parent: string) => `under ${parent}`, (parent: string) => `sous ${parent}`, todoPt((parent: string) => `under ${parent}`)],
  outOf: [(parent: string) => `out of ${parent}`, (parent: string) => `hors de ${parent}`, todoPt((parent: string) => `out of ${parent}`)],
  repeatedFrom: [(from: string) => `after ${from}`, (from: string) => `après ${from}`, todoPt((from: string) => `after ${from}`)],
  /* A pull request merged from a task, and the branch it went into. */
  pullInto: [
    (n: number, base: string) => `#${n} into ${base}`,
    (n: number, base: string) => `#${n} dans ${base}`,
    todoPt((n: number, base: string) => `#${n} into ${base}`),
  ],
  dueFor: [(day: string) => `due ${day}`, (day: string) => `échéance le ${day}`, todoPt((day: string) => `due ${day}`)],
  anotherProject: ['another project', 'un autre projet', todoPt('another project')],
  movedFromTo: [
    (to: string, from: string) => `to ${to}, from ${from}`,
    (to: string, from: string) => `de ${from} vers ${to}`,
    todoPt((to: string, from: string) => `to ${to}, from ${from}`),
  ],
  givenTo: [(who: string) => `to ${who}`, (who: string) => `à ${who}`, todoPt((who: string) => `to ${who}`)],
  takenOff: [(who: string) => `from ${who}`, (who: string) => `à ${who}`, todoPt((who: string) => `from ${who}`)],
  dueOn: [(day: string) => `to ${day}`, (day: string) => `au ${day}`, todoPt((day: string) => `to ${day}`)],
  priorityAs: [(p: string) => `as ${p}`, (p: string) => `sur ${p}`, todoPt((p: string) => `as ${p}`)],
  between: [
    (from: string, to: string) => `${from} – ${to}`,
    (from: string, to: string) => `du ${from} au ${to}`,
    todoPt((from: string, to: string) => `${from} – ${to}`),
  ],
  startsOn: [(from: string) => from, (from: string) => `à partir du ${from}`, todoPt((from: string) => from)],
  until: [(to: string) => `until ${to}`, (to: string) => `jusqu’au ${to}`, todoPt((to: string) => `until ${to}`)],
  taskWas: [(was: string) => `from “${was}”`, (was: string) => `(anciennement « ${was} »)`, todoPt((was: string) => `from “${was}”`)],
  /* Only ever about a task, which is feminine. */
  taskRenamed: ['renamed', 'renommée', todoPt('renamed')],
  renamedTo: [
    (to: string, was: string) => `to “${to}”, from “${was}”`,
    (to: string, was: string) => `« ${was} » en « ${to} »`,
    todoPt((to: string, was: string) => `to “${to}”, from “${was}”`),
  ],
  renamedToOnly: [(to: string) => `to “${to}”`, (to: string) => `en « ${to} »`, todoPt((to: string) => `to “${to}”`)],
  andDescription: ['and the description', 'et la description', todoPt('and the description')],
  andClearedDescription: ['and cleared the description', 'et a effacé la description', todoPt('and cleared the description')],
  labelledAs: [(names: string) => `as ${names}`, (names: string) => `avec ${names}`, todoPt((names: string) => `as ${names}`)],
  toolsTo: [(names: string) => `to ${names}`, (names: string) => `(${names})`, todoPt((names: string) => `to ${names}`)],
  spent: [(hours: string) => hours, (hours: string) => `(${hours})`, todoPt((hours: string) => hours)],
  /* A changed entry, what it was. */
  wasSpent: [(hours: string) => `was ${hours}`, (hours: string) => `au lieu de ${hours}`, todoPt((hours: string) => `was ${hours}`)],
  roleTo: [(role: string) => `to ${role}`, (role: string) => `en ${ROLE_FR[role] ?? role}`, todoPt((role: string) => `to ${role}`)],
})

/** When, and who did it. */
export const SAID = say({
  today: ['Today', 'Aujourd’hui', todoPt('Today')],
  yesterday: ['Yesterday', 'Hier', todoPt('Yesterday')],
  /** "Today at 11:30", "12 Oct at 14:05". */
  dayAt: [
    (day: string, clock: string) => `${day} at ${clock}`,
    (day: string, clock: string) => `${day} à ${clock}`,
    todoPt((day: string, clock: string) => `${day} at ${clock}`),
  ],
  /** Under a line of a task's history: "Today 11:30". */
  stamp: [
    (day: string, clock: string) => `${day} ${clock}`,
    (day: string, clock: string) => `${day} à ${clock}`,
    todoPt((day: string, clock: string) => `${day} ${clock}`),
  ],
  /** A person's own action, told from one an AI agent took for them with
      their token — Claude, ChatGPT, Cursor. Linear and Notion say "via"
      and the app's name; the name is not kept, so this says what kind. */
  viaAgent: ['via AI agent', 'via un agent IA', todoPt('via AI agent')],
  /** Beside an agent's own name, as Slack puts APP beside an app's: what it
      wrote is an agent's, and "via" anything would say it twice. */
  agent: ['Agent', 'Agent', todoPt('Agent')],
  /** A change GitHub caused, made as the person who linked the repository. */
  viaGithub: ['via GitHub', 'via GitHub', todoPt('via GitHub')],
  imported: ['imported', 'importé', todoPt('imported')],
})
