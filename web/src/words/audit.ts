import { say, todoPt } from '../data/words.js'

/** The audit log — `ui/AuditLog.tsx`. */
export const AUDIT = say({
  what: ['Who did what in this workspace', 'Qui a fait quoi dans cet espace de travail', todoPt('Who did what in this workspace')],
  hint: [
    'Sign-ins, people, permissions, settings, deletions and integrations, including actions by connected tools.',
    'Connexions, personnes, autorisations, paramètres, suppressions et intégrations, y compris les actions des outils connectés.',
    todoPt('Sign-ins, people, permissions, settings, deletions and integrations, including actions by connected tools.'),
  ],
  open: ['Open', 'Ouvrir', todoPt('Open')],
  back: ['Workspace settings', 'Paramètres de l’espace de travail', todoPt('Workspace settings')],
  kind: ['Type', 'Type', todoPt('Type')],
  person: ['Person', 'Personne', todoPt('Person')],
  allKinds: ['All activity', 'Toute l’activité', todoPt('All activity')],
  everyone: ['Everyone', 'Tout le monde', todoPt('Everyone')],
  formerly: [(name: string) => `${name} (removed)`, (name: string) => `${name} (retiré)`, todoPt((name: string) => `${name} (removed)`)],
  types: [
    {
      sign_ins: 'Sign-ins',
      people: 'People',
      rights: 'Permissions',
      settings: 'Settings',
      deletions: 'Deletions',
      integrations: 'Integrations',
    } as Record<string, string>,
    {
      sign_ins: 'Connexions',
      people: 'Personnes',
      rights: 'Autorisations',
      settings: 'Paramètres',
      deletions: 'Suppressions',
      integrations: 'Intégrations',
    } as Record<string, string>,
    todoPt({
      sign_ins: 'Sign-ins',
      people: 'People',
      rights: 'Permissions',
      settings: 'Settings',
      deletions: 'Deletions',
      integrations: 'Integrations',
    } as Record<string, string>),
  ],
  nothing: ['Nothing here yet.', 'Rien pour l’instant.', todoPt('Nothing here yet.')],
  nothingNarrowed: ['Nothing matches.', 'Aucun résultat.', todoPt('Nothing matches.')],
  more: ['Show more', 'Afficher plus', todoPt('Show more')],
  ownerOnly: [
    'Only the owner can read the audit log.',
    'Seul le propriétaire peut consulter le journal d’audit.',
    todoPt('Only the owner can read the audit log.'),
  ],
  couldNotLoad: [
    'Couldn’t load the audit log. Try again.',
    'Impossible de charger le journal d’audit. Réessayez.',
    todoPt('Couldn’t load the audit log. Try again.'),
  ],
  viaAgent: ['via AI agent', 'via un agent IA', todoPt('via AI agent')],
  viaGithub: ['from GitHub', 'depuis GitHub', todoPt('from GitHub')],

  /* The lines that are new with this log; the security log's own are in `admin.ts`. */
  removed: [
    (who: string, them: string) => `${who} removed ${them} from the workspace`,
    (who: string, them: string) => `${who} a retiré ${them} de l’espace de travail`,
    todoPt((who: string, them: string) => `${who} removed ${them} from the workspace`),
  ],
  rightsChanged: [
    (who: string, them: string) => `${who} changed what ${them} can do in the workspace`,
    (who: string, them: string) => `${who} a modifié ce que ${them} peut faire dans l’espace de travail`,
    todoPt((who: string, them: string) => `${who} changed what ${them} can do in the workspace`),
  ],
  projectRights: [
    (who: string, them: string, project: string) => `${who} changed what ${them} can do on ${project}`,
    (who: string, them: string, project: string) => `${who} a modifié ce que ${them} peut faire sur ${project}`,
    todoPt((who: string, them: string, project: string) => `${who} changed what ${them} can do on ${project}`),
  ],
  addedTo: [
    (who: string, them: string, project: string) => `${who} added ${them} to ${project}`,
    (who: string, them: string, project: string) => `${who} a ajouté ${them} à ${project}`,
    todoPt((who: string, them: string, project: string) => `${who} added ${them} to ${project}`),
  ],
  removedFrom: [
    (who: string, them: string, project: string) => `${who} removed ${them} from ${project}`,
    (who: string, them: string, project: string) => `${who} a retiré ${them} de ${project}`,
    todoPt((who: string, them: string, project: string) => `${who} removed ${them} from ${project}`),
  ],
  left: [
    (who: string, project: string) => `${who} left ${project}`,
    (who: string, project: string) => `${who} a quitté ${project}`,
    todoPt((who: string, project: string) => `${who} left ${project}`),
  ],
  leftWorkspace: [
    (who: string) => `${who} left the workspace`,
    (who: string) => `${who} a quitté l’espace de travail`,
    todoPt((who: string) => `${who} left the workspace`),
  ],
  switched: [
    (who: string, what: string, to: string) => `${who} set ${what} to ${to}`,
    (who: string, what: string, to: string) => `${who} a réglé ${what} sur ${to}`,
    todoPt((who: string, what: string, to: string) => `${who} set ${what} to ${to}`),
  ],
  settingsChanged: [
    (who: string) => `${who} changed the workspace’s settings`,
    (who: string) => `${who} a modifié les paramètres de l’espace de travail`,
    todoPt((who: string) => `${who} changed the workspace’s settings`),
  ],
  binned: [
    (who: string, project: string) => `${who} deleted ${project}`,
    (who: string, project: string) => `${who} a supprimé ${project}`,
    todoPt((who: string, project: string) => `${who} deleted ${project}`),
  ],
  restored: [
    (who: string, project: string) => `${who} restored ${project}`,
    (who: string, project: string) => `${who} a restauré ${project}`,
    todoPt((who: string, project: string) => `${who} restored ${project}`),
  ],
  workspaceDeleted: [
    (who: string) => `${who} deleted the workspace`,
    (who: string) => `${who} a supprimé l’espace de travail`,
    todoPt((who: string) => `${who} deleted the workspace`),
  ],
  workspaceRestored: ['The workspace was restored', 'L’espace de travail a été restauré', todoPt('The workspace was restored')],
  connected: [
    (who: string, what: string) => `${who} connected ${what}`,
    (who: string, what: string) => `${who} a connecté ${what}`,
    todoPt((who: string, what: string) => `${who} connected ${what}`),
  ],
  disconnected: [
    (who: string, what: string) => `${who} disconnected ${what}`,
    (who: string, what: string) => `${who} a déconnecté ${what}`,
    todoPt((who: string, what: string) => `${who} disconnected ${what}`),
  ],
  /* Tuff's connector signed in as an agent. */
  linkedAs: [
    (who: string, client: string, agent: string) => `${who} connected ${client} as ${agent}`,
    (who: string, client: string, agent: string) => `${who} a connecté ${client} en tant que ${agent}`,
    todoPt((who: string, client: string, agent: string) => `${who} connected ${client} as ${agent}`),
  ],
  unlinkedFrom: [
    (who: string, client: string, agent: string) => `${who} disconnected ${client} from ${agent}`,
    (who: string, client: string, agent: string) => `${who} a déconnecté ${client} de ${agent}`,
    todoPt((who: string, client: string, agent: string) => `${who} disconnected ${client} from ${agent}`),
  ],
  /* Work brought across from another product. */
  importStarted: [
    (who: string, from: string) => `${who} started an import from ${from}`,
    (who: string, from: string) => `${who} a lancé une importation depuis ${from}`,
    todoPt((who: string, from: string) => `${who} started an import from ${from}`),
  ],
  importStopped: [
    (who: string, from: string) => `${who} stopped an import from ${from}`,
    (who: string, from: string) => `${who} a arrêté une importation depuis ${from}`,
    todoPt((who: string, from: string) => `${who} stopped an import from ${from}`),
  ],
  importEnded: [
    (from: string) => `An import from ${from} finished`,
    (from: string) => `Une importation depuis ${from} est terminée`,
    todoPt((from: string) => `An import from ${from} finished`),
  ],
  importFailed: [
    (from: string) => `An import from ${from} stopped`,
    (from: string) => `Une importation depuis ${from} s’est arrêtée`,
    todoPt((from: string) => `An import from ${from} stopped`),
  ],
  webhookAdded: [
    (who: string, host: string) => `${who} added a webhook to ${host}`,
    (who: string, host: string) => `${who} a ajouté un webhook vers ${host}`,
    todoPt((who: string, host: string) => `${who} added a webhook to ${host}`),
  ],
  webhookRemoved: [
    (who: string, host: string) => `${who} removed a webhook to ${host}`,
    (who: string, host: string) => `${who} a supprimé un webhook vers ${host}`,
    todoPt((who: string, host: string) => `${who} removed a webhook to ${host}`),
  ],
  aWebhook: ['a webhook', 'un webhook', todoPt('a webhook')],
  /* Turned off or on, or its events changed. */
  webhookOff: [
    (who: string, host: string) => `${who} turned off a webhook to ${host}`,
    (who: string, host: string) => `${who} a désactivé un webhook vers ${host}`,
    todoPt((who: string, host: string) => `${who} turned off a webhook to ${host}`),
  ],
  /* What happened to a webhook's Authorization header — never the header. */
  webhookKeySet: [
    (who: string, host: string) => `${who} set the Authorization header of a webhook to ${host}`,
    (who: string, host: string) => `${who} a défini l’en-tête Authorization d’un webhook vers ${host}`,
    todoPt((who: string, host: string) => `${who} set the Authorization header of a webhook to ${host}`),
  ],
  webhookKeyChanged: [
    (who: string, host: string) => `${who} replaced the Authorization header of a webhook to ${host}`,
    (who: string, host: string) => `${who} a remplacé l’en-tête Authorization d’un webhook vers ${host}`,
    todoPt((who: string, host: string) => `${who} replaced the Authorization header of a webhook to ${host}`),
  ],
  webhookKeyRemoved: [
    (who: string, host: string) => `${who} removed the Authorization header of a webhook to ${host}`,
    (who: string, host: string) => `${who} a retiré l’en-tête Authorization d’un webhook vers ${host}`,
    todoPt((who: string, host: string) => `${who} removed the Authorization header of a webhook to ${host}`),
  ],
  agentReach: [
    (who: string, what: string) => `${who} changed how ${what} is reached`,
    (who: string, what: string) => `${who} a changé la façon de joindre ${what}`,
    todoPt((who: string, what: string) => `${who} changed how ${what} is reached`),
  ],
  webhookChanged: [
    (who: string, host: string) => `${who} changed a webhook to ${host}`,
    (who: string, host: string) => `${who} a modifié un webhook vers ${host}`,
    todoPt((who: string, host: string) => `${who} changed a webhook to ${host}`),
  ],
  anAgent: ['an agent', 'un agent', todoPt('an agent')],
  someone: ['someone', 'quelqu’un', todoPt('someone')],
  aProject: ['a project', 'un projet', todoPt('a project')],
})
