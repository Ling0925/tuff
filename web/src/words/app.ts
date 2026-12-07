import { one, say, todoPt } from '../data/words.js'

/* A role by the name a person reads, in the lower case the English has. */
const ROLES: Record<string, string> = {
  owner: 'propriétaire',
  admin: 'administrateur',
  member: 'membre',
  guest: 'invité',
  client: 'client',
}

/** The shell: signing in, the screens it draws itself, a person, the inbox — `ui/App.tsx`. */
export const APP = say({
  /* Signing in. */
  codeDidNotWork: [
    'That code didn’t work. Try again.',
    'Ce code n’a pas fonctionné. Réessayez.',
    todoPt('That code didn’t work. Try again.'),
  ],
  signInExpired: [
    'Your sign-in expired. Sign in again.',
    'Votre connexion a expiré. Reconnectez-vous.',
    todoPt('Your sign-in expired. Sign in again.'),
  ],
  wrongPassword: ['Incorrect email or password.', 'Adresse e-mail ou mot de passe incorrect.', todoPt('Incorrect email or password.')],
  checkEmail: ['Check your email.', 'Consultez vos e-mails.', todoPt('Check your email.')],
  backToSignIn: ['Back to sign in', 'Retour à la connexion', todoPt('Back to sign in')],
  oneMoreStep: ['One more step.', 'Encore une étape.', todoPt('One more step.')],
  signInToTuff: ['Sign in to Tuff.', 'Connectez-vous à Tuff.', todoPt('Sign in to Tuff.')],
  email: ['Email', 'Adresse e-mail', todoPt('Email')],
  codeOrRecovery: [
    'Code from your app, or a recovery code',
    'Code de votre application, ou code de secours',
    todoPt('Code from your app, or a recovery code'),
  ],
  forgot: ['Forgot your password?', 'Mot de passe oublié ?', todoPt('Forgot your password?')],
  createWorkspace: ['Create a workspace', 'Créer un espace de travail', todoPt('Create a workspace')],
  /* Removed from a workspace, at the sign-in that follows — `docs/specs/removing-someone.md`. */
  removedFrom: [
    (name: string) => `You were removed from ${name}. Its data has been cleared from this device.`,
    (name: string) => `Vous ne faites plus partie de ${name}. Ses données ont été effacées de cet appareil.`,
    todoPt((name: string) => `You were removed from ${name}. Its data has been cleared from this device.`),
  ],
  removedFromIt: [
    'You were removed from the workspace. Its data has been cleared from this device.',
    'Vous ne faites plus partie de l’espace de travail. Ses données ont été effacées de cet appareil.',
    todoPt('You were removed from the workspace. Its data has been cleared from this device.'),
  ],

  /* The shell's own screens. */
  strandedOffline: [
    'You’re offline, and this workspace hasn’t been loaded on this device yet. Reconnect to open it.',
    'Vous êtes hors ligne, et cet espace de travail n’a pas encore été chargé sur cet appareil. Reconnectez-vous pour l’ouvrir.',
    todoPt('You’re offline, and this workspace hasn’t been loaded on this device yet. Reconnect to open it.'),
  ],
  workspaceSettings: ['Workspace settings', 'Paramètres de l’espace de travail', todoPt('Workspace settings')],
  account: ['Account', 'Compte', todoPt('Account')],
  more: ['More', 'Plus', todoPt('More')],
  search: ['Search', 'Rechercher', todoPt('Search')],
  /* The place, every room — not a project's tab, which is "Discussion". */
  chat: ['Chat', 'Discussions', todoPt('Chat')],
  nothingHere: ['Nothing here.', 'Rien ici.', todoPt('Nothing here.')],
  archivedBanner: [
    'This project is archived and hidden from the sidebar and lists. Nothing in it was deleted.',
    'Ce projet est archivé et masqué de la barre latérale et des listes. Rien n’y a été supprimé.',
    todoPt('This project is archived and hidden from the sidebar and lists. Nothing in it was deleted.'),
  ],
  sample: ['This is a sample project', 'Ceci est un projet d’exemple', todoPt('This is a sample project')],
  sampleBody: [
    'Look around — nothing in it is real or on anyone. Delete it when you’re done.',
    'Explorez-le — rien n’y est réel ni attribué à quelqu’un. Supprimez-le quand vous aurez terminé.',
    todoPt('Look around — nothing in it is real or on anyone. Delete it when you’re done.'),
  ],
  deleteSample: ['Delete sample', 'Supprimer l’exemple', todoPt('Delete sample')],
  projectsBody: [
    'A project keeps its tasks, chat, docs and announcements in one place.',
    'Un projet réunit ses tâches, sa discussion, ses documents et ses annonces au même endroit.',
    todoPt('A project keeps its tasks, chat, docs and announcements in one place.'),
  ],
  addedYouBody: [
    'When someone adds you to a project, it appears here.',
    'Quand quelqu’un vous ajoute à un projet, il apparaît ici.',
    todoPt('When someone adds you to a project, it appears here.'),
  ],

  /* Members. */
  ownerOnlyMembers: [
    'Only the owner can see People & Agents in this workspace.',
    'Dans cet espace de travail, seul le propriétaire peut voir Personnes et agents.',
    todoPt('Only the owner can see People & Agents in this workspace.'),
  ],
  invitePeople: ['Invite people', 'Inviter des personnes', todoPt('Invite people')],
  /* The plus at the head of Members, when it does both. */
  inviteOrConnect: [
    'Invite people or connect an agent',
    'Inviter des personnes ou connecter un agent',
    todoPt('Invite people or connect an agent'),
  ],
  /* The column's two groups. */
  groupPeople: ['People', 'Personnes', todoPt('People')],
  groupAgents: ['AI Agents', 'Agents IA', todoPt('AI Agents')],
  noOneByThatName: ['No one by that name.', 'Personne ne porte ce nom.', todoPt('No one by that name.')],
  /* Lower case: what a search for an invitation without an address is matched against. */
  anyoneWithTheLinkFound: ['anyone with the link', 'toute personne ayant le lien', todoPt('anyone with the link')],
  anyoneWithTheLink: ['Anyone with the link', 'Toute personne ayant le lien', todoPt('Anyone with the link')],
  revoke: ['Revoke', 'Révoquer', todoPt('Revoke')],
  /* Sending an invitation again. */
  resend: ['Resend', 'Renvoyer', todoPt('Resend')],
  /* An invitation whose link went with the workspace's own domain. */
  sendAgain: ['Send again', 'Envoyer à nouveau', todoPt('Send again')],
  linkStopped: [
    'Its link stopped working with your domain. Send it again.',
    'Son lien ne fonctionne plus avec votre domaine. Envoyez-la à nouveau.',
    todoPt('Its link stopped working with your domain. Send it again.'),
  ],
  copyNewLink: ['Copy new link', 'Copier un nouveau lien', todoPt('Copy new link')],
  copyNewLinkHint: [
    'Makes a new link. The old one stops working.',
    'Crée un nouveau lien. L’ancien ne fonctionnera plus.',
    todoPt('Makes a new link. The old one stops working.'),
  ],
  newLinkCopied: [
    'New link copied. The old one no longer works.',
    'Nouveau lien copié. L’ancien ne fonctionne plus.',
    todoPt('New link copied. The old one no longer works.'),
  ],
  sentAgain: [
    'Sent again. The old link no longer works.',
    'Renvoyée. L’ancien lien ne fonctionne plus.',
    todoPt('Sent again. The old link no longer works.'),
  ],
  couldntSendAgain: [
    'Couldn’t send it again. Try again later.',
    'Impossible de la renvoyer. Réessayez plus tard.',
    todoPt('Couldn’t send it again. Try again later.'),
  ],
  owner: ['Owner', 'Propriétaire', todoPt('Owner')],
  member: ['Member', 'Membre', todoPt('Member')],
  nProjects: [
    (n: number) => (n === 1 ? `${n} project` : `${n} projects`),
    (n: number) => (one(n) ? `${n} projet` : `${n} projets`),
    todoPt((n: number) => (n === 1 ? `${n} project` : `${n} projects`)),
  ],
  noProjectsYet: ['no projects yet', 'aucun projet pour l’instant', todoPt('no projects yet')],
  until: [(day: string) => `until ${day}`, (day: string) => `jusqu’au ${day}`, todoPt((day: string) => `until ${day}`)],
  ownerOnlySettings: [
    'Only the owner can change this workspace’s settings.',
    'Seul le propriétaire peut modifier les paramètres de cet espace de travail.',
    todoPt('Only the owner can change this workspace’s settings.'),
  ],
  /* The owner on a workspace's own domain, which keeps these shut. */
  settingsElsewhere: [
    (where: string) => `This workspace’s settings are changed on ${where}.`,
    (where: string) => `Les paramètres de cet espace de travail se modifient sur ${where}.`,
    todoPt((where: string) => `This workspace’s settings are changed on ${where}.`),
  ],
  openSettingsThere: [
    (where: string) => `Open on ${where}`,
    (where: string) => `Ouvrir sur ${where}`,
    todoPt((where: string) => `Open on ${where}`),
  ],

  /* One person. */
  role: [
    (r: string | null | undefined) => r,
    (r: string | null | undefined) => (r ? (ROLES[r] ?? r) : r),
    todoPt((r: string | null | undefined) => r),
  ],
  joined: [(day: string) => `joined ${day}`, (day: string) => `membre depuis le ${day}`, todoPt((day: string) => `joined ${day}`)],
  removeFromWorkspace: ['Remove from the workspace', 'Retirer de l’espace de travail', todoPt('Remove from the workspace')],
  removeName: [
    (name: string) => `Remove ${name}?`,
    (name: string) => `Retirer ${name}\u00a0?`,
    todoPt((name: string) => `Remove ${name}?`),
  ],
  remove: ['Remove', 'Retirer', todoPt('Remove')],
  removeSays: [
    'They’ll lose access to this workspace right away and come off their open tasks. Their messages, tasks and files stay. To bring them back, invite them again.',
    'Cette personne perd immédiatement l’accès à cet espace de travail et est retirée de ses tâches en cours. Ses messages, tâches et fichiers restent. Pour la faire revenir, invitez-la à nouveau.',
    todoPt(
      'They’ll lose access to this workspace right away and come off their open tasks. Their messages, tasks and files stay. To bring them back, invite them again.',
    ),
  ],
  /* The open links somebody else made, which removal leaves standing —
     offered in the same dialog, `docs/specs/removing-someone.md`. */
  removeLinks: [
    (n: number) => (n === 1 ? 'Also revoke the open invite link' : `Also revoke ${n} open invite links`),
    (n: number) => (one(n) ? 'Révoquer aussi le lien d’invitation ouvert' : `Révoquer aussi les ${n} liens d’invitation ouverts`),
    todoPt((n: number) => (n === 1 ? 'Also revoke the open invite link' : `Also revoke ${n} open invite links`)),
  ],
  removeLinksSays: [
    'Anyone who has an open link can still use it to join.',
    'Toute personne qui a un lien ouvert peut encore l’utiliser pour rejoindre l’espace de travail.',
    todoPt('Anyone who has an open link can still use it to join.'),
  ],
  nOpen: [(n: number) => `${n} open`, (n: number) => (one(n) ? `${n} ouverte` : `${n} ouvertes`), todoPt((n: number) => `${n} open`)],
  nothingOpen: ['Nothing open', 'Aucune tâche ouverte', todoPt('Nothing open')],
  nOverdue: [(n: number) => ` · ${n} overdue`, (n: number) => ` · ${n} en retard`, todoPt((n: number) => ` · ${n} overdue`)],
  couldNotAdd: [
    'Couldn’t add them to that project. Try again.',
    'Impossible d’ajouter cette personne à ce projet. Réessayez.',
    todoPt('Couldn’t add them to that project. Try again.'),
  ],
  addToAProject: ['Add to a project', 'Ajouter à un projet', todoPt('Add to a project')],
  project: ['Project', 'Projet', todoPt('Project')],
  may: ['May', 'Peut', todoPt('May')],
  ordinaryOnly: [
    'They’ll be able to create tasks and channels. Only someone who manages this project can give more.',
    'Cette personne pourra créer des tâches et des canaux. Seule une personne qui gère ce projet peut lui en donner davantage.',
    todoPt('They’ll be able to create tasks and channels. Only someone who manages this project can give more.'),
  ],
  adding: ['Adding…', 'Ajout…', todoPt('Adding…')],
  addTo: [
    (project: string | undefined) => `Add to ${project ?? 'project'}`,
    (project: string | undefined) => `Ajouter à ${project ?? 'ce projet'}`,
    todoPt((project: string | undefined) => `Add to ${project ?? 'project'}`),
  ],
  canCreate: ['Can create', 'Peut créer', todoPt('Can create')],
  channels: ['Channels', 'Canaux', todoPt('Channels')],
  canProjects: ['Can create projects.', 'Peut créer des projets.', todoPt('Can create projects.')],
  cantProjects: ['Can’t create projects.', 'Ne peut pas créer de projets.', todoPt('Can’t create projects.')],
  canChannels: [
    'Can create workspace channels, and project channels where the project allows it.',
    'Peut créer des canaux dans l’espace de travail, et dans les projets qui l’autorisent.',
    todoPt('Can create workspace channels, and project channels where the project allows it.'),
  ],
  cantChannels: [
    'Can’t create channels anywhere, even where a project allows it.',
    'Ne peut créer de canaux nulle part, même là où un projet l’autorise.',
    todoPt('Can’t create channels anywhere, even where a project allows it.'),
  ],
  membersPage: ['People & Agents page', 'Page Personnes et agents', todoPt('People & Agents page')],
  canMembers: [
    'Can open People & Agents, with everyone’s work, weeks and hours.',
    'Peut ouvrir Personnes et agents, avec le travail, les semaines et les heures de chacun.',
    todoPt('Can open People & Agents, with everyone’s work, weeks and hours.'),
  ],
  cantMembers: [
    'Can’t open People & Agents. Can still assign tasks to anyone and add them to projects.',
    'Ne peut pas ouvrir Personnes et agents. Peut tout de même attribuer des tâches à tout le monde et ajouter des personnes aux projets.',
    todoPt('Can’t open People & Agents. Can still assign tasks to anyone and add them to projects.'),
  ],
  canInvite: [
    'Can invite people to the workspace.',
    'Peut inviter des personnes dans l’espace de travail.',
    todoPt('Can invite people to the workspace.'),
  ],
  cantInvite: [
    'Can’t invite people to the workspace.',
    'Ne peut pas inviter de personnes dans l’espace de travail.',
    todoPt('Can’t invite people to the workspace.'),
  ],
  connectAgents: ['Connect agents', 'Connecter des agents', todoPt('Connect agents')],
  canAgents: [
    'Can connect AI agents to their projects.',
    'Peut connecter des agents IA à ses projets.',
    todoPt('Can connect AI agents to their projects.'),
  ],
  cantAgents: ['Can’t connect AI agents.', 'Ne peut pas connecter d’agents IA.', todoPt('Can’t connect AI agents.')],
  agents: ['Agents', 'Agents', todoPt('Agents')],
  agent: ['Agent', 'Agent', todoPt('Agent')],

  /* What is addressed to you: why it arrived, and when. */
  mentioned: ['mentioned you', 'vous a mentionné', todoPt('mentioned you')],
  assigned: ['assigned to you', 'vous est attribuée', todoPt('assigned to you')],
  subscribed: ['new activity', 'nouvelle activité', todoPt('new activity')],
  joinedYou: ['accepted your invitation', 'a accepté votre invitation', todoPt('accepted your invitation')],
  posted: ['new announcement', 'nouvelle annonce', todoPt('new announcement')],
  replied: ['replied in a thread', 'a répondu dans un fil de discussion', todoPt('replied in a thread')],
  due: ['due', 'échéance', todoPt('due')],
  added: ['added you to a project', 'vous a ajouté à un projet', todoPt('added you to a project')],
  shared: ['shared a document with you', 'a partagé un document avec vous', todoPt('shared a document with you')],
  reminder: ['reminder', 'rappel', todoPt('reminder')],
  unblocked: ['ready to start', 'prête à commencer', todoPt('ready to start')],
  asked: ['asked you a question', 'vous pose une question', todoPt('asked you a question')],
  /* A message you scheduled could not go. */
  unsent: ['message not sent', 'message non envoyé', todoPt('message not sent')],
  /* The deploy of a task's merged pull request failed. */
  deployFailed: ['deploy failed', 'échec du déploiement', todoPt('deploy failed')],
  scheduledMessages: ['Scheduled messages', 'Messages programmés', todoPt('Scheduled messages')],
  /* The inbox's two views. */
  /* One note read, or put back to unread — docs/specs/inbox.md, "Unread again". */
  markRead: ['Mark as read', 'Marquer comme lu', todoPt('Mark as read')],
  markUnread: ['Mark as unread', 'Marquer comme non lu', todoPt('Mark as unread')],
  keepUnread: ['Keep as unread', 'Garder comme non lu', todoPt('Keep as unread')],
  allNotes: ['All', 'Toutes', todoPt('All')],
  needsYou: ['Needs you', 'En attente de vous', todoPt('Needs you')],
  nothingNeedsYou: ['Nothing needs you', 'Rien ne vous attend', todoPt('Nothing needs you')],
  nothingNeedsYouHint: [
    'Questions from agents show up here.',
    'Les questions des agents s’affichent ici.',
    todoPt('Questions from agents show up here.'),
  ],
  askedBy: [(who: string) => `${who} asks`, (who: string) => `${who} demande`, todoPt((who: string) => `${who} asks`)],
  /* An approval. */
  asksApproval: [
    (who: string) => `${who} asks for your approval`,
    (who: string) => `${who} demande votre autorisation`,
    todoPt((who: string) => `${who} asks for your approval`),
  ],
  /* What somebody did, said after their name when the note has no line of
     its own — "Emily Brooks mentioned you". */
  didMention: ['mentioned you', 'vous a mentionné', todoPt('mentioned you')],
  didAssign: ['assigned you', 'vous a attribué une tâche', todoPt('assigned you')],
  didPost: ['posted an announcement', 'a publié une annonce', todoPt('posted an announcement')],
  didReply: ['replied in a thread', 'a répondu dans un fil de discussion', todoPt('replied in a thread')],
  didAdd: ['added you to a project', 'vous a ajouté à un projet', todoPt('added you to a project')],
  didShare: ['shared a document with you', 'a partagé un document avec vous', todoPt('shared a document with you')],
  didAsk: ['asked you a question', 'vous pose une question', todoPt('asked you a question')],
  didChange: ['made a change', 'a fait une modification', todoPt('made a change')],
  aConversation: ['A conversation', 'Une conversation', todoPt('A conversation')],
  saidBy: [(who: string) => `${who}: `, (who: string) => `${who} : `, todoPt((who: string) => `${who}: `)],
  justNow: ['now', 'à l’instant', todoPt('now')],
  minutesAgo: [(n: number) => `${n}m ago`, (n: number) => `il y a ${n} min`, todoPt((n: number) => `${n}m ago`)],
  hoursAgo: [(n: number) => `${n}h ago`, (n: number) => `il y a ${n} h`, todoPt((n: number) => `${n}h ago`)],
  daysAgo: [(n: number) => `${n}d ago`, (n: number) => `il y a ${n} j`, todoPt((n: number) => `${n}d ago`)],
})
