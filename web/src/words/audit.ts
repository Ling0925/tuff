import { say } from '../data/words.js'

/** The audit log — `ui/AuditLog.tsx`. */
export const AUDIT = say({
  what: ['Who did what in this workspace', 'Qui a fait quoi dans cet espace de travail', 'Quem fez o quê neste espaço de trabalho'],
  hint: [
    'Sign-ins, people, permissions, settings, deletions and integrations, including actions by connected tools.',
    'Connexions, personnes, autorisations, paramètres, suppressions et intégrations, y compris les actions des outils connectés.',
    'Acessos, pessoas, permissões, configurações, exclusões e integrações, incluindo ações de ferramentas conectadas.',
  ],
  open: ['Open', 'Ouvrir', 'Abrir'],
  back: ['Workspace settings', 'Paramètres de l’espace de travail', 'Configurações do espaço de trabalho'],
  kind: ['Type', 'Type', 'Tipo'],
  person: ['Person', 'Personne', 'Pessoa'],
  allKinds: ['All activity', 'Toute l’activité', 'Toda a atividade'],
  everyone: ['Everyone', 'Tout le monde', 'Todos'],
  formerly: [(name: string) => `${name} (removed)`, (name: string) => `${name} (retiré)`, (name: string) => `${name} (removido)`],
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
    {
      sign_ins: 'Acessos',
      people: 'Pessoas',
      rights: 'Permissões',
      settings: 'Configurações',
      deletions: 'Exclusões',
      integrations: 'Integrações',
    } as Record<string, string>,
  ],
  nothing: ['Nothing here yet.', 'Rien pour l’instant.', 'Nada aqui ainda.'],
  nothingNarrowed: ['Nothing matches.', 'Aucun résultat.', 'Nenhum resultado.'],
  more: ['Show more', 'Afficher plus', 'Mostrar mais'],
  ownerOnly: [
    'Only the owner can read the audit log.',
    'Seul le propriétaire peut consulter le journal d’audit.',
    'Só o proprietário pode ler o registro de auditoria.',
  ],
  couldNotLoad: [
    'Couldn’t load the audit log. Try again.',
    'Impossible de charger le journal d’audit. Réessayez.',
    'Não foi possível carregar o registro de auditoria. Tente novamente.',
  ],
  viaAgent: ['via AI agent', 'via un agent IA', 'via agente de IA'],
  viaGithub: ['from GitHub', 'depuis GitHub', 'pelo GitHub'],

  /* The lines that are new with this log; the security log's own are in `admin.ts`. */
  removed: [
    (who: string, them: string) => `${who} removed ${them} from the workspace`,
    (who: string, them: string) => `${who} a retiré ${them} de l’espace de travail`,
    (who: string, them: string) => `${who} removeu ${them} do espaço de trabalho`,
  ],
  rightsChanged: [
    (who: string, them: string) => `${who} changed what ${them} can do in the workspace`,
    (who: string, them: string) => `${who} a modifié ce que ${them} peut faire dans l’espace de travail`,
    (who: string, them: string) => `${who} alterou o que ${them} pode fazer no espaço de trabalho`,
  ],
  projectRights: [
    (who: string, them: string, project: string) => `${who} changed what ${them} can do on ${project}`,
    (who: string, them: string, project: string) => `${who} a modifié ce que ${them} peut faire sur ${project}`,
    (who: string, them: string, project: string) => `${who} alterou o que ${them} pode fazer em ${project}`,
  ],
  addedTo: [
    (who: string, them: string, project: string) => `${who} added ${them} to ${project}`,
    (who: string, them: string, project: string) => `${who} a ajouté ${them} à ${project}`,
    (who: string, them: string, project: string) => `${who} adicionou ${them} a ${project}`,
  ],
  removedFrom: [
    (who: string, them: string, project: string) => `${who} removed ${them} from ${project}`,
    (who: string, them: string, project: string) => `${who} a retiré ${them} de ${project}`,
    (who: string, them: string, project: string) => `${who} removeu ${them} de ${project}`,
  ],
  left: [
    (who: string, project: string) => `${who} left ${project}`,
    (who: string, project: string) => `${who} a quitté ${project}`,
    (who: string, project: string) => `${who} saiu de ${project}`,
  ],
  leftWorkspace: [
    (who: string) => `${who} left the workspace`,
    (who: string) => `${who} a quitté l’espace de travail`,
    (who: string) => `${who} saiu do espaço de trabalho`,
  ],
  switched: [
    (who: string, what: string, to: string) => `${who} set ${what} to ${to}`,
    (who: string, what: string, to: string) => `${who} a réglé ${what} sur ${to}`,
    (who: string, what: string, to: string) => `${who} definiu ${what} como ${to}`,
  ],
  settingsChanged: [
    (who: string) => `${who} changed the workspace’s settings`,
    (who: string) => `${who} a modifié les paramètres de l’espace de travail`,
    (who: string) => `${who} alterou as configurações do espaço de trabalho`,
  ],
  binned: [
    (who: string, project: string) => `${who} deleted ${project}`,
    (who: string, project: string) => `${who} a supprimé ${project}`,
    (who: string, project: string) => `${who} excluiu ${project}`,
  ],
  restored: [
    (who: string, project: string) => `${who} restored ${project}`,
    (who: string, project: string) => `${who} a restauré ${project}`,
    (who: string, project: string) => `${who} restaurou ${project}`,
  ],
  workspaceDeleted: [
    (who: string) => `${who} deleted the workspace`,
    (who: string) => `${who} a supprimé l’espace de travail`,
    (who: string) => `${who} excluiu o espaço de trabalho`,
  ],
  workspaceRestored: ['The workspace was restored', 'L’espace de travail a été restauré', 'O espaço de trabalho foi restaurado'],
  connected: [
    (who: string, what: string) => `${who} connected ${what}`,
    (who: string, what: string) => `${who} a connecté ${what}`,
    (who: string, what: string) => `${who} conectou ${what}`,
  ],
  disconnected: [
    (who: string, what: string) => `${who} disconnected ${what}`,
    (who: string, what: string) => `${who} a déconnecté ${what}`,
    (who: string, what: string) => `${who} desconectou ${what}`,
  ],
  /* Tuff's connector signed in as an agent. */
  linkedAs: [
    (who: string, client: string, agent: string) => `${who} connected ${client} as ${agent}`,
    (who: string, client: string, agent: string) => `${who} a connecté ${client} en tant que ${agent}`,
    (who: string, client: string, agent: string) => `${who} conectou ${client} como ${agent}`,
  ],
  unlinkedFrom: [
    (who: string, client: string, agent: string) => `${who} disconnected ${client} from ${agent}`,
    (who: string, client: string, agent: string) => `${who} a déconnecté ${client} de ${agent}`,
    (who: string, client: string, agent: string) => `${who} desconectou ${client} de ${agent}`,
  ],
  /* Work brought across from another product. */
  importStarted: [
    (who: string, from: string) => `${who} started an import from ${from}`,
    (who: string, from: string) => `${who} a lancé une importation depuis ${from}`,
    (who: string, from: string) => `${who} iniciou uma importação de ${from}`,
  ],
  importStopped: [
    (who: string, from: string) => `${who} stopped an import from ${from}`,
    (who: string, from: string) => `${who} a arrêté une importation depuis ${from}`,
    (who: string, from: string) => `${who} interrompeu uma importação de ${from}`,
  ],
  importEnded: [
    (from: string) => `An import from ${from} finished`,
    (from: string) => `Une importation depuis ${from} est terminée`,
    (from: string) => `Uma importação de ${from} terminou`,
  ],
  importFailed: [
    (from: string) => `An import from ${from} stopped`,
    (from: string) => `Une importation depuis ${from} s’est arrêtée`,
    (from: string) => `Uma importação de ${from} parou`,
  ],
  webhookAdded: [
    (who: string, host: string) => `${who} added a webhook to ${host}`,
    (who: string, host: string) => `${who} a ajouté un webhook vers ${host}`,
    (who: string, host: string) => `${who} adicionou um webhook para ${host}`,
  ],
  webhookRemoved: [
    (who: string, host: string) => `${who} removed a webhook to ${host}`,
    (who: string, host: string) => `${who} a supprimé un webhook vers ${host}`,
    (who: string, host: string) => `${who} removeu um webhook para ${host}`,
  ],
  aWebhook: ['a webhook', 'un webhook', 'um webhook'],
  /* Turned off or on, or its events changed. */
  webhookOff: [
    (who: string, host: string) => `${who} turned off a webhook to ${host}`,
    (who: string, host: string) => `${who} a désactivé un webhook vers ${host}`,
    (who: string, host: string) => `${who} desativou um webhook para ${host}`,
  ],
  /* What happened to a webhook's Authorization header — never the header. */
  webhookKeySet: [
    (who: string, host: string) => `${who} set the Authorization header of a webhook to ${host}`,
    (who: string, host: string) => `${who} a défini l’en-tête Authorization d’un webhook vers ${host}`,
    (who: string, host: string) => `${who} definiu o cabeçalho Authorization de um webhook para ${host}`,
  ],
  webhookKeyChanged: [
    (who: string, host: string) => `${who} replaced the Authorization header of a webhook to ${host}`,
    (who: string, host: string) => `${who} a remplacé l’en-tête Authorization d’un webhook vers ${host}`,
    (who: string, host: string) => `${who} substituiu o cabeçalho Authorization de um webhook para ${host}`,
  ],
  webhookKeyRemoved: [
    (who: string, host: string) => `${who} removed the Authorization header of a webhook to ${host}`,
    (who: string, host: string) => `${who} a retiré l’en-tête Authorization d’un webhook vers ${host}`,
    (who: string, host: string) => `${who} removeu o cabeçalho Authorization de um webhook para ${host}`,
  ],
  agentReach: [
    (who: string, what: string) => `${who} changed how ${what} is reached`,
    (who: string, what: string) => `${who} a changé la façon de joindre ${what}`,
    (who: string, what: string) => `${who} alterou como ${what} é acionado`,
  ],
  webhookChanged: [
    (who: string, host: string) => `${who} changed a webhook to ${host}`,
    (who: string, host: string) => `${who} a modifié un webhook vers ${host}`,
    (who: string, host: string) => `${who} alterou um webhook para ${host}`,
  ],
  anAgent: ['an agent', 'un agent', 'um agente'],
  someone: ['someone', 'quelqu’un', 'alguém'],
  aProject: ['a project', 'un projet', 'um projeto'],
})
