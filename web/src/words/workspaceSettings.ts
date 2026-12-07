import { say, todoPt } from '../data/words.js'

/** The workspace's settings — `ui/WorkspaceSettings.tsx`: its name and look, the switches, the handover. */
export const WORKSPACE_SETTINGS = say({
  couldNotSave: ['Couldn’t save. Try again.', 'Impossible d’enregistrer. Réessayez.', todoPt('Couldn’t save. Try again.')],
  couldNotUpload: ['Couldn’t upload. Try again.', 'Impossible d’importer. Réessayez.', todoPt('Couldn’t upload. Try again.')],
  workspace: ['Workspace', 'Espace de travail', todoPt('Workspace')],
  changeIcon: ['Change icon', 'Changer l’icône', todoPt('Change icon')],
  workspaceName: ['Workspace name', 'Nom de l’espace de travail', todoPt('Workspace name')],
  uploading: ['Uploading…', 'Importation…', todoPt('Uploading…')],
  changePicture: ['Change picture', 'Changer l’image', todoPt('Change picture')],
  uploadPicture: ['Upload picture', 'Importer une image', todoPt('Upload picture')],
  removePicture: ['Remove picture', 'Retirer l’image', todoPt('Remove picture')],
  symbol: ['Symbol', 'Symbole', todoPt('Symbol')],
  firstLetter: ['First letter', 'Première lettre', todoPt('First letter')],
  colour: ['Colour', 'Couleur', todoPt('Colour')],
  /* On a plan that wears the workspace's own name and mark. */
  branded: [
    'Shared documents, feedback pages and emails show this name and picture instead of Tuff.',
    'Les documents partagés, les pages de retours et les e-mails affichent ce nom et cette image à la place de Tuff.',
    todoPt('Shared documents, feedback pages and emails show this name and picture instead of Tuff.'),
  ],

  creatingProjects: ['Creating projects', 'Création de projets', todoPt('Creating projects')],
  creatingProjectsHint: [
    'Who can create projects. The owner always can, and you can allow specific people in People & Agents.',
    'Qui peut créer des projets. Le propriétaire le peut toujours, et vous pouvez l’autoriser à certaines personnes dans Personnes et agents.',
    todoPt('Who can create projects. The owner always can, and you can allow specific people in People & Agents.'),
  ],
  invitingPeople: ['Inviting people', 'Invitation de personnes', todoPt('Inviting people')],
  invitingPeopleHint: [
    'Who can invite people to the workspace.',
    'Qui peut inviter des personnes dans l’espace de travail.',
    todoPt('Who can invite people to the workspace.'),
  ],
  editingOthers: ['Editing what others wrote', 'Modification du contenu des autres', todoPt('Editing what others wrote')],
  editingOthersHint: [
    'Whether members can edit documents and task descriptions written by someone else. Messages and comments can only be edited by their author.',
    'Si les membres peuvent modifier les documents et les descriptions de tâches écrits par quelqu’un d’autre. Les messages et les commentaires ne peuvent être modifiés que par leur auteur.',
    todoPt(
      'Whether members can edit documents and task descriptions written by someone else. Messages and comments can only be edited by their author.',
    ),
  ],
  membersPage: ['People & Agents page', 'Page Personnes et agents', todoPt('People & Agents page')],
  membersPageHint: [
    'Who can open People & Agents, with everyone’s work, weeks and hours. Everyone can still assign tasks to anyone and add them to projects.',
    'Qui peut ouvrir Personnes et agents, avec le travail, les semaines et les heures de chacun. Tout le monde peut toujours attribuer des tâches à n’importe qui et ajouter des personnes aux projets.',
    todoPt(
      'Who can open People & Agents, with everyone’s work, weeks and hours. Everyone can still assign tasks to anyone and add them to projects.',
    ),
  ],
  everyone: ['Everyone', 'Tout le monde', todoPt('Everyone')],
  onlyTheOwner: ['Only the owner', 'Le propriétaire seulement', todoPt('Only the owner')],
  allowed: ['Allowed', 'Autorisé', todoPt('Allowed')],
  notAllowed: ['Not allowed', 'Non autorisé', todoPt('Not allowed')],
  permissions: ['Permissions', 'Autorisations', todoPt('Permissions')],

  owner: ['Owner', 'Propriétaire', todoPt('Owner')],
  deleteWorkspace: ['Delete workspace', 'Supprimer l’espace de travail', todoPt('Delete workspace')],
  deleteWorkspaceEllipsis: ['Delete workspace…', 'Supprimer l’espace de travail…', todoPt('Delete workspace…')],
  /* Your own server's last owner who can sign in. */
  deleteLastOwner: [
    'This is the last workspace of this server’s only owner. Add another owner in Server settings first.',
    'C’est le dernier espace de travail du seul propriétaire de ce serveur. Ajoutez d’abord un autre propriétaire dans les paramètres du serveur.',
    todoPt('This is the last workspace of this server’s only owner. Add another owner in Server settings first.'),
  ],
  deleteHint: [
    'For everybody in it, at once. We keep it for 30 days in case you change your mind.',
    'Pour tous ses membres, immédiatement. Nous le gardons 30 jours au cas où vous changeriez d’avis.',
    todoPt('For everybody in it, at once. We keep it for 30 days in case you change your mind.'),
  ],
  deleteName: [
    (name: string) => `Delete “${name}”?`,
    (name: string) => `Supprimer « ${name} » ?`,
    todoPt((name: string) => `Delete “${name}”?`),
  ],
  deleteWhat: [
    (projects: number, people: number, agents: number) =>
      `${projects} ${projects === 1 ? 'project' : 'projects'} with their tasks, chats and files, for ${people} ${people === 1 ? 'person' : 'people'}${agents ? ` and ${agents} ${agents === 1 ? 'agent' : 'agents'}` : ''}. Everybody loses it at once and is told by email.`,
    (projects: number, people: number, agents: number) =>
      `${projects} ${projects <= 1 ? 'projet' : 'projets'} avec leurs tâches, discussions et fichiers, pour ${people} ${people <= 1 ? 'personne' : 'personnes'}${agents ? ` et ${agents} ${agents <= 1 ? 'agent' : 'agents'}` : ''}. Tout le monde le perd immédiatement et en est prévenu par e-mail.`,
    todoPt(
      (projects: number, people: number, agents: number) =>
        `${projects} ${projects === 1 ? 'project' : 'projects'} with their tasks, chats and files, for ${people} ${people === 1 ? 'person' : 'people'}${agents ? ` and ${agents} ${agents === 1 ? 'agent' : 'agents'}` : ''}. Everybody loses it at once and is told by email.`,
    ),
  ],
  deleteBack: [
    (support: string) => `We keep it for 30 days: to bring it back, write to ${support}. After that it’s gone for good.`,
    (support: string) => `Nous le gardons 30 jours : pour le récupérer, écrivez à ${support}. Ensuite, il disparaît définitivement.`,
    todoPt((support: string) => `We keep it for 30 days: to bring it back, write to ${support}. After that it’s gone for good.`),
  ],
  /* Your own server, whose owner sets how long it is kept (`PURGE_AFTER_DAYS`). */
  deleteBackOwn: [
    'It isn’t gone for good straight away: to bring it back, ask the owner of this server.',
    'Il n’est pas supprimé définitivement tout de suite : pour le récupérer, demandez au propriétaire de ce serveur.',
    todoPt('It isn’t gone for good straight away: to bring it back, ask the owner of this server.'),
  ],
  typeName: [
    (name: string) => `Type “${name}” to confirm`,
    (name: string) => `Saisissez « ${name} » pour confirmer`,
    todoPt((name: string) => `Type “${name}” to confirm`),
  ],
  deleting: ['Deleting…', 'Suppression…', todoPt('Deleting…')],
  deleteGo: ['Delete workspace', 'Supprimer l’espace de travail', todoPt('Delete workspace')],
  couldNotDelete: [
    'Couldn’t delete the workspace. Try again.',
    'Impossible de supprimer l’espace de travail. Réessayez.',
    todoPt('Couldn’t delete the workspace. Try again.'),
  ],
  handOver: ['Hand over the workspace', 'Transférer l’espace de travail', todoPt('Hand over the workspace')],
  handOverHint: [
    'Make someone else the owner. You’ll stay as a member, on every project you can open now.',
    'Transférez la propriété à quelqu’un d’autre. Vous resterez membre, sur chaque projet que vous pouvez ouvrir aujourd’hui.',
    todoPt('Make someone else the owner. You’ll stay as a member, on every project you can open now.'),
  ],
  inviteFirst: [
    'Invite someone first. A workspace can only be handed to someone in it.',
    'Invitez d’abord quelqu’un. Un espace de travail ne peut être transféré qu’à l’un de ses membres.',
    todoPt('Invite someone first. A workspace can only be handed to someone in it.'),
  ],
  handOverEllipsis: ['Hand over…', 'Transférer…', todoPt('Hand over…')],
  wrongPasswordOrCode: [
    'Incorrect password or code. Try again.',
    'Mot de passe ou code incorrect. Réessayez.',
    todoPt('Incorrect password or code. Try again.'),
  ],
  codeDidNotMatch: [
    'That code didn’t match. Try again, or email yourself a new one.',
    'Ce code ne correspond pas. Réessayez, ou recevez-en un nouveau par e-mail.',
    todoPt('That code didn’t match. Try again, or email yourself a new one.'),
  ],
  wrongPassword: ['Incorrect password. Try again.', 'Mot de passe incorrect. Réessayez.', todoPt('Incorrect password. Try again.')],
  tooManyAttempts: [
    'Too many attempts. Wait a few minutes and try again.',
    'Trop de tentatives. Patientez quelques minutes, puis réessayez.',
    todoPt('Too many attempts. Wait a few minutes and try again.'),
  ],
  couldNotHandOver: [
    'Couldn’t hand it over. Try again.',
    'Impossible de le transférer. Réessayez.',
    todoPt('Couldn’t hand it over. Try again.'),
  ],
  handingOver: ['Handing over…', 'Transfert…', todoPt('Handing over…')],
  makeTheOwner: [
    (name: string | null) => `Make ${name ?? 'them'} the owner`,
    (name: string | null) => (name ? `Transférer à ${name}` : 'Transférer'),
    todoPt((name: string | null) => `Make ${name ?? 'them'} the owner`),
  ],
  whatTheyWillDo: [
    'They’ll manage the people and every project. You’ll become a member, and only they can make you the owner again.',
    'Cette personne gérera les personnes et tous les projets. Vous deviendrez membre, et seule elle pourra vous rendre la propriété.',
    todoPt('They’ll manage the people and every project. You’ll become a member, and only they can make you the owner again.'),
  ],
  newOwner: ['New owner', 'Nouveau propriétaire', todoPt('New owner')],
  yourPassword: ['Your password', 'Votre mot de passe', todoPt('Your password')],
  password: ['Password', 'Mot de passe', todoPt('Password')],
  codeFromAuthenticator: [
    'Code from your authenticator, or a recovery code',
    'Code de votre application d’authentification, ou code de secours',
    todoPt('Code from your authenticator, or a recovery code'),
  ],
  codeFromEmail: ['Code from your email', 'Code reçu par e-mail', todoPt('Code from your email')],
})
