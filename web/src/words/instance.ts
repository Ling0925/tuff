import { say, todoPt } from '../data/words.js'

/** Your own server's owner screen — `ui/Instance.tsx`. */
export const INSTANCE = say({
  title: ['Server settings', 'Paramètres du serveur', todoPt('Server settings')],

  signUp: ['Sign-up', 'Inscriptions', todoPt('Sign-up')],
  anyone: ['Anyone can create an account', 'Tout le monde peut créer un compte', todoPt('Anyone can create an account')],
  anyoneHint: [
    'Off: people join when someone invites them.',
    'Désactivé : on rejoint le serveur sur invitation.',
    todoPt('Off: people join when someone invites them.'),
  ],

  owners: ['Owners', 'Propriétaires', todoPt('Owners')],
  ownersHint: [
    'Owners see this page. The server always keeps at least one.',
    'Les propriétaires voient cette page. Le serveur en garde toujours au moins un.',
    todoPt('Owners see this page. The server always keeps at least one.'),
  ],
  you: ['You', 'Vous', todoPt('You')],
  remove: ['Remove', 'Retirer', todoPt('Remove')],
  addPlaceholder: ['Email of an existing account', 'E-mail d’un compte existant', todoPt('Email of an existing account')],
  add: ['Add owner', 'Ajouter', todoPt('Add owner')],
  noAccount: ['No account has that email.', 'Aucun compte n’utilise cette adresse e-mail.', todoPt('No account has that email.')],
  unconfirmed: [
    'That account hasn’t confirmed its email yet.',
    'Ce compte n’a pas encore confirmé son adresse e-mail.',
    todoPt('That account hasn’t confirmed its email yet.'),
  ],
  lastOwner: [
    'The server needs at least one owner.',
    'Le serveur doit avoir au moins un propriétaire.',
    todoPt('The server needs at least one owner.'),
  ],

  email: ['Email', 'E-mail', todoPt('Email')],
  mailOn: ['Email is set up.', 'L’envoi d’e-mails est configuré.', todoPt('Email is set up.')],
  mailOff: [
    'Email isn’t set up, so no emails are sent.',
    'L’envoi d’e-mails n’est pas configuré : aucun e-mail n’est envoyé.',
    todoPt('Email isn’t set up, so no emails are sent.'),
  ],
  testLetter: ['Send a test email', 'Envoyer un e-mail de test', todoPt('Send a test email')],
  testHint: ['It goes to your own email.', 'Il est envoyé à votre propre adresse e-mail.', todoPt('It goes to your own email.')],
  sent: ['Sent. Check your inbox.', 'Envoyé. Consultez votre boîte de réception.', todoPt('Sent. Check your inbox.')],
  sentToLog: ['Written to the server’s log.', 'Écrit dans le journal du serveur.', todoPt('Written to the server’s log.')],
  notSent: [
    'Couldn’t send it. Check the server’s log.',
    'Impossible de l’envoyer. Consultez le journal du serveur.',
    todoPt('Couldn’t send it. Check the server’s log.'),
  ],
  /* Setting mail up here. */
  connect: ['Connect', 'Connecter', todoPt('Connect')],
  save: ['Save', 'Enregistrer', todoPt('Save')],
  saving: ['Saving…', 'Enregistrement…', todoPt('Saving…')],
  savedSaid: ['Saved.', 'Enregistré.', todoPt('Saved.')],
  disconnect: ['Disconnect', 'Déconnecter', todoPt('Disconnect')],
  /* Proving it is them before mail changes. */
  proveIt: [
    'To save or disconnect, confirm it’s you.',
    'Pour enregistrer ou déconnecter, confirmez votre identité.',
    todoPt('To save or disconnect, confirm it’s you.'),
  ],
  yourPassword: ['Your password', 'Votre mot de passe', todoPt('Your password')],
  codeFromAuthenticator: [
    'Code from your authenticator app',
    'Code de votre application d’authentification',
    todoPt('Code from your authenticator app'),
  ],
  codeFromEmail: ['Code from your email', 'Code reçu par e-mail', todoPt('Code from your email')],
  notThem: ['That didn’t match. Try again.', 'Cela ne correspond pas. Réessayez.', todoPt('That didn’t match. Try again.')],

  version: ['Version', 'Version', todoPt('Version')],
  running: [(v: string) => `Version ${v}`, (v: string) => `Version ${v}`, todoPt((v: string) => `Version ${v}`)],
  checkOn: [
    'Tuff checks for new versions once a day.',
    'Tuff recherche une nouvelle version une fois par jour.',
    todoPt('Tuff checks for new versions once a day.'),
  ],
  checkOff: [
    'Checking for new versions is off.',
    'La recherche de nouvelles versions est désactivée.',
    todoPt('Checking for new versions is off.'),
  ],
  unreleased: [
    'A development build. It doesn’t check for new versions.',
    'Une version de développement. Elle ne recherche pas de nouvelles versions.',
    todoPt('A development build. It doesn’t check for new versions.'),
  ],
  isOut: [
    (v: string) => `Version ${v} is out`,
    (v: string) => `La version ${v} est disponible`,
    todoPt((v: string) => `Version ${v} is out`),
  ],
  securityUpdate: ['Security update', 'Mise à jour de sécurité', todoPt('Security update')],
  howToUpdate: [
    'To update, run this on the server:',
    'Pour mettre à jour, exécutez cette commande sur le serveur :',
    todoPt('To update, run this on the server:'),
  ],
  releaseNotes: ['Release notes', 'Notes de version', todoPt('Release notes')],
  updateAvailable: [
    'A security update is available',
    'Une mise à jour de sécurité est disponible',
    todoPt('A security update is available'),
  ],
  /* After an update. */
  updatedFromTo: [
    (from: string, to: string) => `Updated from version ${from} to ${to}`,
    (from: string, to: string) => `Mis à jour de la version ${from} vers la version ${to}`,
    todoPt((from: string, to: string) => `Updated from version ${from} to ${to}`),
  ],
  updatedTo: [
    (to: string) => `Updated to version ${to}`,
    (to: string) => `Mis à jour vers la version ${to}`,
    todoPt((to: string) => `Updated to version ${to}`),
  ],
  backupAt: ['Backup from before the update:', 'Sauvegarde d’avant la mise à jour :', todoPt('Backup from before the update:')],
  noChanges: [
    'No database changes, so no backup was needed.',
    'Aucune modification de la base de données, donc aucune sauvegarde.',
    todoPt('No database changes, so no backup was needed.'),
  ],
  backupSkipped: [
    'No backup was taken: SKIP_PRE_MIGRATION_BACKUP is set.',
    'Aucune sauvegarde n’a été faite : SKIP_PRE_MIGRATION_BACKUP est défini.',
    todoPt('No backup was taken: SKIP_PRE_MIGRATION_BACKUP is set.'),
  ],
  noBackup: [
    'No backup was taken: no backup folder is set (BACKUP_DIR).',
    'Aucune sauvegarde n’a été faite : aucun dossier de sauvegarde n’est défini (BACKUP_DIR).',
    todoPt('No backup was taken: no backup folder is set (BACKUP_DIR).'),
  ],
  backupNotAVolume: [
    'No backup was taken: the backup folder isn’t a volume, so a backup there would be lost with the container.',
    'Aucune sauvegarde n’a été faite : le dossier des sauvegardes n’est pas un volume, elle aurait été perdue avec le conteneur.',
    todoPt('No backup was taken: the backup folder isn’t a volume, so a backup there would be lost with the container.'),
  ],
  backupPostgresNewer: [
    'No backup was taken: the database runs a newer Postgres than this version can back up.',
    'Aucune sauvegarde n’a été faite : la base de données utilise une version de Postgres plus récente que celle que cette version sait sauvegarder.',
    todoPt('No backup was taken: the database runs a newer Postgres than this version can back up.'),
  ],
  changes: [
    (n: number) => (n === 1 ? '1 database change' : `${n} database changes`),
    (n: number) => (n === 1 ? '1 modification de la base de données' : `${n} modifications de la base de données`),
    todoPt((n: number) => (n === 1 ? '1 database change' : `${n} database changes`)),
  ],
  dismiss: ['Dismiss', 'Ignorer', todoPt('Dismiss')],

  tooMany: [
    'Too many attempts. Try again in a few minutes.',
    'Trop de tentatives. Réessayez dans quelques minutes.',
    todoPt('Too many attempts. Try again in a few minutes.'),
  ],
  failed: ['Couldn’t save that. Try again.', 'Impossible d’enregistrer. Réessayez.', todoPt('Couldn’t save that. Try again.')],
})
