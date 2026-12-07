import type { ReactNode } from 'react'
import { one, say, todoPt } from '../data/words.js'

/** Account — `ui/Account.tsx`: profile, password, tokens, two-factor, notifications, devices and your data. */
export const ACCOUNT = say({
  /* Leaving the workspace. */
  leaveWorkspace: ['Leave workspace', 'Quitter l’espace de travail', todoPt('Leave workspace')],
  leaveWorkspaceHint: [
    (ws: string) => `Leave ${ws}. You can be invited back.`,
    (ws: string) => `Quitter ${ws}. Vous pourrez y être invité à nouveau.`,
    todoPt((ws: string) => `Leave ${ws}. You can be invited back.`),
  ],
  leaveEllipsis: ['Leave…', 'Quitter…', todoPt('Leave…')],
  leaveName: [(ws: string) => `Leave ${ws}?`, (ws: string) => `Quitter ${ws}\u00a0?`, todoPt((ws: string) => `Leave ${ws}?`)],
  leaveLoses: [
    'You’ll lose access to its projects and chats.',
    'Vous n’aurez plus accès à ses projets ni à ses discussions.',
    todoPt('You’ll lose access to its projects and chats.'),
  ],
  leaveKeeps: [
    'What you made stays, under your name.',
    'Ce que vous avez créé reste, à votre nom.',
    todoPt('What you made stays, under your name.'),
  ],
  leaveBack: ['Someone can invite you back.', 'Quelqu’un pourra vous inviter à nouveau.', todoPt('Someone can invite you back.')],
  leaveGo: ['Leave workspace', 'Quitter l’espace de travail', todoPt('Leave workspace')],
  leavingWs: ['Leaving…', 'Départ…', todoPt('Leaving…')],
  couldntLeave: ['Couldn’t leave. Try again.', 'Impossible de quitter. Réessayez.', todoPt('Couldn’t leave. Try again.')],
  ownerCantLeave: [
    (ws: string) => `You own ${ws}. Hand it over to someone else before you leave.`,
    (ws: string) => `Vous êtes propriétaire de ${ws}. Transférez-le à quelqu’un d’autre avant de partir.`,
    todoPt((ws: string) => `You own ${ws}. Hand it over to someone else before you leave.`),
  ],
  handOver: ['Hand over', 'Transférer', todoPt('Hand over')],
  picture: ['Picture', 'Photo', todoPt('Picture')],
  uploading: ['Uploading…', 'Importation…', todoPt('Uploading…')],
  pictureHint: [
    'PNG, JPEG, GIF, WebP or SVG. Large images are resized.',
    'PNG, JPEG, GIF, WebP ou SVG. Les grandes images sont redimensionnées.',
    todoPt('PNG, JPEG, GIF, WebP or SVG. Large images are resized.'),
  ],
  change: ['Change', 'Modifier', todoPt('Change')],
  uploadPicture: ['Upload picture', 'Importer une photo', todoPt('Upload picture')],
  couldntUpload: ['Couldn’t upload. Try again.', 'Impossible d’importer. Réessayez.', todoPt('Couldn’t upload. Try again.')],
  name: ['Name', 'Nom', todoPt('Name')],
  nameHint: [
    'Shown to everyone in your workspaces.',
    'Visible par tous dans vos espaces de travail.',
    todoPt('Shown to everyone in your workspaces.'),
  ],
  yourName: ['Your name', 'Votre nom', todoPt('Your name')],
  title: ['Title', 'Fonction', todoPt('Title')],
  titleHint: [
    'Shown under your name on your profile card.',
    'Affichée sous votre nom sur votre carte de profil.',
    todoPt('Shown under your name on your profile card.'),
  ],
  titleExample: ['Designer, Head of sales…', 'Designer, responsable des ventes…', todoPt('Designer, Head of sales…')],
  email: ['Email', 'Adresse e-mail', todoPt('Email')],
  /* The digest's switch: the mail itself, not the address it goes to. */
  emailDigest: ['Email', 'E-mail', todoPt('Email')],
  approveFirst: [
    (from: string, to: string) => `Approve the change in the email sent to ${from}. Then a link will be sent to ${to}.`,
    (from: string, to: string) => `Approuvez la modification dans l’e-mail envoyé à ${from}. Un lien sera ensuite envoyé à ${to}.`,
    todoPt((from: string, to: string) => `Approve the change in the email sent to ${from}. Then a link will be sent to ${to}.`),
  ],
  yourCurrentAddress: ['your current address', 'votre adresse actuelle', todoPt('your current address')],
  openLinkSentTo: [
    (to: string) => `Open the link sent to ${to} to finish the change.`,
    (to: string) => `Ouvrez le lien envoyé à ${to} pour terminer la modification.`,
    todoPt((to: string) => `Open the link sent to ${to} to finish the change.`),
  ],
  sent: ['Sent', 'Envoyé', todoPt('Sent')],
  sendAgain: ['Send again', 'Renvoyer', todoPt('Send again')],
  cancel: ['Cancel', 'Annuler', todoPt('Cancel')],
  emailHint: [
    'Used for signing in and for email from Tuff.',
    'Pour vous connecter et recevoir les e-mails de Tuff.',
    todoPt('Used for signing in and for email from Tuff.'),
  ],
  password: ['Password', 'Mot de passe', todoPt('Password')],
  noPasswordYet: [
    'Your account doesn’t have a password yet. Set one to sign in with your email too.',
    'Votre compte n’a pas encore de mot de passe. Définissez-en un pour vous connecter aussi avec votre adresse e-mail.',
    todoPt('Your account doesn’t have a password yet. Set one to sign in with your email too.'),
  ],
  changingSignsOut: [
    'Changing it signs you out on your other devices.',
    'Le modifier vous déconnecte de vos autres appareils.',
    todoPt('Changing it signs you out on your other devices.'),
  ],
  linkToSet: [
    (email: string) => `We sent a link to ${email}. Open it to set your password.`,
    (email: string) => `Nous avons envoyé un lien à ${email}. Ouvrez-le pour définir votre mot de passe.`,
    todoPt((email: string) => `We sent a link to ${email}. Open it to set your password.`),
  ],
  couldntSendLink: [
    'Couldn’t send the link. Try again.',
    'Impossible d’envoyer le lien. Réessayez.',
    todoPt('Couldn’t send the link. Try again.'),
  ],
  setPassword: ['Set password', 'Définir un mot de passe', todoPt('Set password')],
  passwordChanged: ['Password changed.', 'Mot de passe modifié.', todoPt('Password changed.')],
  passwordChangedOut: [
    (n: number) => `Password changed. ${n === 1 ? 'Your other device was' : `${n} other devices were`} signed out.`,
    (n: number) =>
      one(n)
        ? 'Mot de passe modifié. Votre autre appareil a été déconnecté.'
        : `Mot de passe modifié. ${n} autres appareils ont été déconnectés.`,
    todoPt((n: number) => `Password changed. ${n === 1 ? 'Your other device was' : `${n} other devices were`} signed out.`),
  ],

  wrongPasswordOrCode: [
    'Incorrect password or code. Try again.',
    'Mot de passe ou code incorrect. Réessayez.',
    todoPt('Incorrect password or code. Try again.'),
  ],
  wrongPassword: ['Incorrect password. Try again.', 'Mot de passe incorrect. Réessayez.', todoPt('Incorrect password. Try again.')],
  tooManyTries: [
    'Too many tries. Wait a few minutes and try again.',
    'Trop de tentatives. Patientez quelques minutes et réessayez.',
    todoPt('Too many tries. Wait a few minutes and try again.'),
  ],
  tooManyAttempts: [
    'Too many attempts. Wait a few minutes and try again.',
    'Trop de tentatives. Patientez quelques minutes et réessayez.',
    todoPt('Too many attempts. Wait a few minutes and try again.'),
  ],
  changeYourEmail: ['Change your email', 'Modifier votre adresse e-mail', todoPt('Change your email')],
  sending: ['Sending…', 'Envoi…', todoPt('Sending…')],
  sendTheLink: ['Send the link', 'Envoyer le lien', todoPt('Send the link')],
  approveByInbox: [
    (email: string) =>
      `Your account has no password, so first approve the change in an email sent to ${email}. Then a link will be sent to the new address.`,
    (email: string) =>
      `Votre compte n’a pas de mot de passe : approuvez d’abord la modification dans l’e-mail envoyé à ${email}. Un lien sera ensuite envoyé à la nouvelle adresse.`,
    todoPt(
      (email: string) =>
        `Your account has no password, so first approve the change in an email sent to ${email}. Then a link will be sent to the new address.`,
    ),
  ],
  linkToNew: [
    (email: string) => `A link will be sent to the new address. Open it to finish the change. Until then, you sign in with ${email}.`,
    (email: string) =>
      `Un lien sera envoyé à la nouvelle adresse. Ouvrez-le pour terminer la modification. D’ici là, vous vous connectez avec ${email}.`,
    todoPt(
      (email: string) => `A link will be sent to the new address. Open it to finish the change. Until then, you sign in with ${email}.`,
    ),
  ],
  newEmail: ['New email', 'Nouvelle adresse e-mail', todoPt('New email')],
  yourPassword: ['Your password', 'Votre mot de passe', todoPt('Your password')],
  codeOrRecovery: [
    'Code from your authenticator, or a recovery code',
    'Code de votre application d’authentification, ou code de secours',
    todoPt('Code from your authenticator, or a recovery code'),
  ],
  couldntChangePassword: [
    'Couldn’t change the password. Try again.',
    'Impossible de modifier le mot de passe. Réessayez.',
    todoPt('Couldn’t change the password. Try again.'),
  ],
  changePassword: ['Change password', 'Modifier le mot de passe', todoPt('Change password')],
  changing: ['Changing…', 'Modification…', todoPt('Changing…')],
  staySignedIn: [
    'You’ll stay signed in here. Your other devices will be signed out.',
    'Cet appareil reste connecté. Vos autres appareils seront déconnectés.',
    todoPt('You’ll stay signed in here. Your other devices will be signed out.'),
  ],
  currentPassword: ['Current password', 'Mot de passe actuel', todoPt('Current password')],
  newPassword: ['New password', 'Nouveau mot de passe', todoPt('New password')],

  interfaceLanguage: ['Interface language', 'Langue de l’interface', todoPt('Interface language')],
  notTranslated: [
    'Tasks, messages, names and anything else people write aren’t translated.',
    'Les tâches, les messages, les noms et tout ce que les gens écrivent ne sont pas traduits.',
    todoPt('Tasks, messages, names and anything else people write aren’t translated.'),
  ],

  tokensAbout: [
    'For AI agents that work as you, like Claude, ChatGPT or any MCP client. A token can do only what you can do, and its actions show under your name in Activity.',
    'Pour les agents IA qui travaillent en votre nom, comme Claude, ChatGPT ou tout client MCP. Un jeton ne peut faire que ce que vous pouvez faire, et ses actions apparaissent sous votre nom dans Activité.',
    todoPt(
      'For AI agents that work as you, like Claude, ChatGPT or any MCP client. A token can do only what you can do, and its actions show under your name in Activity.',
    ),
  ],
  connectOnTheWeb: [
    (address: ReactNode, how: ReactNode) => (
      <>
        To connect ChatGPT or Claude on the web, add {address} as a connector. You’ll be asked to allow it. {how}
      </>
    ),
    (address: ReactNode, how: ReactNode) => (
      <>
        Pour connecter ChatGPT ou Claude sur le web, ajoutez {address} comme connecteur. Vous devrez l’autoriser. {how}
      </>
    ),
    todoPt((address: ReactNode, how: ReactNode) => (
      <>
        To connect ChatGPT or Claude on the web, add {address} as a connector. You’ll be asked to allow it. {how}
      </>
    )),
  ],
  howToConnect: ['How to connect', 'Comment se connecter', todoPt('How to connect')],
  projects: [
    (n: number) => (n === 1 ? '1 project' : `${n} projects`),
    (n: number) => (one(n) ? `${n} projet` : `${n} projets`),
    todoPt((n: number) => (n === 1 ? '1 project' : `${n} projects`)),
  ],
  allYourProjects: ['All your projects', 'Tous vos projets', todoPt('All your projects')],
  usedAndExpires: [
    (used: string, expires: string) => `· last used ${used} · expires ${expires}`,
    (used: string, expires: string) => `· dernière utilisation ${used} · expiration ${expires}`,
    todoPt((used: string, expires: string) => `· last used ${used} · expires ${expires}`),
  ],
  revoke: ['Revoke', 'Révoquer', todoPt('Revoke')],
  /* Read only or full access. */
  readOnly: ['Read only', 'Lecture seule', todoPt('Read only')],
  makeReadOnly: ['Make read only', 'Passer en lecture seule', todoPt('Make read only')],
  giveFullAccess: ['Give full access', 'Donner l’accès complet', todoPt('Give full access')],

  qrCode: [
    'QR code for your authenticator app',
    'Code QR pour votre application d’authentification',
    todoPt('QR code for your authenticator app'),
  ],
  codeDidntWork: [
    'That code didn’t work. Check that the time on your phone is correct, then try again.',
    'Ce code n’a pas fonctionné. Vérifiez que l’heure de votre téléphone est exacte, puis réessayez.',
    todoPt('That code didn’t work. Check that the time on your phone is correct, then try again.'),
  ],
  passwordToSetUp: [
    'Enter your password to set up two-factor authentication.',
    'Saisissez votre mot de passe pour configurer l’authentification à deux facteurs.',
    todoPt('Enter your password to set up two-factor authentication.'),
  ],
  codeToSetUp: [
    'To set up two-factor authentication, enter the code we email you.',
    'Pour configurer l’authentification à deux facteurs, saisissez le code que nous vous envoyons par e-mail.',
    todoPt('To set up two-factor authentication, enter the code we email you.'),
  ],
  confirmEmailFirst: ['Confirm your email first.', 'Confirmez d’abord votre adresse e-mail.', todoPt('Confirm your email first.')],
  alreadyOn: [
    'Two-factor authentication is already on.',
    'L’authentification à deux facteurs est déjà activée.',
    todoPt('Two-factor authentication is already on.'),
  ],
  startAgain: [
    'That took too long. Press Set up to start again.',
    'Cela a pris trop de temps. Appuyez sur Configurer pour recommencer.',
    todoPt('That took too long. Press Set up to start again.'),
  ],
  couldNotSendCode: [
    'Couldn’t send the code. Try again.',
    'Impossible d’envoyer le code. Réessayez.',
    todoPt('Couldn’t send the code. Try again.'),
  ],
  emailCodeToTurnOff: [
    'We emailed you a code. Enter it to turn off two-factor authentication.',
    'Nous vous avons envoyé un code par e-mail. Saisissez-le pour désactiver l’authentification à deux facteurs.',
    todoPt('We emailed you a code. Enter it to turn off two-factor authentication.'),
  ],
  emailCodeOrFactorDidntWork: [
    'One of the codes didn’t work. Try again.',
    'L’un des codes n’a pas fonctionné. Réessayez.',
    todoPt('One of the codes didn’t work. Try again.'),
  ],
  couldntSetUp: [
    'Couldn’t start setting it up. Try again.',
    'Impossible de commencer la configuration. Réessayez.',
    todoPt('Couldn’t start setting it up. Try again.'),
  ],
  emailCodeDidntWork: [
    'That code didn’t work. Use the code from our latest email.',
    'Ce code n’a pas fonctionné. Utilisez le code de notre dernier e-mail.',
    todoPt('That code didn’t work. Use the code from our latest email.'),
  ],
  passwordToTurnOff: [
    'Enter your password to turn off two-factor authentication.',
    'Saisissez votre mot de passe pour désactiver l’authentification à deux facteurs.',
    todoPt('Enter your password to turn off two-factor authentication.'),
  ],
  codeToTurnOff: [
    'Enter a code from your authenticator app, or a recovery code.',
    'Saisissez un code de votre application d’authentification, ou un code de récupération.',
    todoPt('Enter a code from your authenticator app, or a recovery code.'),
  ],
  on: ['On', 'Activée', todoPt('On')],
  off: ['Off', 'Désactivée', todoPt('Off')],
  asksAndLeft: [
    (left: number) => `Signing in asks for a code from your phone. ${left} recovery codes left.`,
    (left: number) =>
      `La connexion demande un code de votre téléphone. ${left} ${one(left) ? 'code de secours restant' : 'codes de secours restants'}.`,
    todoPt((left: number) => `Signing in asks for a code from your phone. ${left} recovery codes left.`),
  ],
  asksForCode: [
    'Asks for a code from an authenticator app on your phone when you sign in.',
    'Demande, à la connexion, un code d’une application d’authentification sur votre téléphone.',
    todoPt('Asks for a code from an authenticator app on your phone when you sign in.'),
  ],
  turnOff: ['Turn off', 'Désactiver', todoPt('Turn off')],
  turnOn: ['Turn on', 'Activer', todoPt('Turn on')],
  saveCodes: [
    'Save these recovery codes somewhere safe. Each one works once, and lets you sign in if you lose your phone.',
    'Conservez ces codes de secours en lieu sûr. Chacun ne fonctionne qu’une fois et vous permet de vous connecter si vous perdez votre téléphone.',
    todoPt('Save these recovery codes somewhere safe. Each one works once, and lets you sign in if you lose your phone.'),
  ],
  done: ['Done', 'Terminé', todoPt('Done')],

  chat: ['Chat', 'Discussions', todoPt('Chat')],
  digestHint: [
    'Once a day, what you haven’t read in four hours.',
    'Une fois par jour, ce que vous n’avez pas lu depuis quatre heures.',
    todoPt('Once a day, what you haven’t read in four hours.'),
  ],
  emailMeWhatIMissed: ['Email me what I missed', 'M’envoyer par e-mail ce que j’ai manqué', todoPt('Email me what I missed')],
  sound: ['Sound', 'Son', todoPt('Sound')],
  soundHint: [
    'Play a sound on this device when a message arrives.',
    'Émettre un son sur cet appareil à l’arrivée d’un message.',
    todoPt('Play a sound on this device when a message arrives.'),
  ],
  playSound: [
    'Play a sound when a message arrives',
    'Émettre un son à l’arrivée d’un message',
    todoPt('Play a sound when a message arrives'),
  ],
  quietHours: ['Quiet hours', 'Heures de silence', todoPt('Quiet hours')],
  quietHint: [
    'Notifications are held during these hours and sent when they end.',
    'Les notifications sont retenues pendant ces heures et envoyées à la fin.',
    todoPt('Notifications are held during these hours and sent when they end.'),
  ],
  to: ['to', 'à', todoPt('to')],
  quietUntil: ['Quiet until', 'Silence jusqu’à', todoPt('Quiet until')],
  timeZone: ['Time zone', 'Fuseau horaire', todoPt('Time zone')],

  unknownDevice: ['Unknown device', 'Appareil inconnu', todoPt('Unknown device')],
  browserOn: [
    (browser: string, system: string) => `${browser} on ${system}`,
    (browser: string, system: string) => `${browser} sur ${system}`,
    todoPt((browser: string, system: string) => `${browser} on ${system}`),
  ],
  activeToday: ['Active today', 'Actif aujourd’hui', todoPt('Active today')],
  activeYesterday: ['Active yesterday', 'Actif hier', todoPt('Active yesterday')],
  activeDaysAgo: [
    (n: number) => `Active ${n} days ago`,
    (n: number) => `Actif il y a ${n} jours`,
    todoPt((n: number) => `Active ${n} days ago`),
  ],
  activeOn: [(date: string) => `Active ${date}`, (date: string) => `Actif le ${date}`, todoPt((date: string) => `Active ${date}`)],
  signOutOther: ['Sign out of the other device', 'Déconnecter l’autre appareil', todoPt('Sign out of the other device')],
  signOutOthers: [
    (n: number) => `Sign out of ${n} other devices`,
    (n: number) => `Déconnecter les ${n} autres appareils`,
    todoPt((n: number) => `Sign out of ${n} other devices`),
  ],
  thisDevice: ['This device', 'Cet appareil', todoPt('This device')],
  signOut: ['Sign out', 'Déconnecter', todoPt('Sign out')],

  pushUnsupported: [
    'This browser can’t show notifications. On iPhone, they work only after you add Tuff to the Home Screen.',
    'Ce navigateur ne peut pas afficher de notifications. Sur iPhone, elles fonctionnent uniquement une fois Tuff ajouté à l’écran d’accueil.',
    todoPt('This browser can’t show notifications. On iPhone, they work only after you add Tuff to the Home Screen.'),
  ],
  pushUnavailable: [
    'Push notifications aren’t set up on this server, so they can’t be turned on.',
    'Les notifications push ne sont pas configurées sur ce serveur, elles ne peuvent donc pas être activées.',
    todoPt('Push notifications aren’t set up on this server, so they can’t be turned on.'),
  ],
  pushDenied: [
    'Notifications are blocked for this site. To allow them, open the site settings next to the address bar.',
    'Les notifications sont bloquées pour ce site. Pour les autoriser, ouvrez les paramètres du site à côté de la barre d’adresse.',
    todoPt('Notifications are blocked for this site. To allow them, open the site settings next to the address bar.'),
  ],
  pushOff: [
    'Get notifications on this device, even when the browser is closed.',
    'Recevez des notifications sur cet appareil, même quand le navigateur est fermé.',
    todoPt('Get notifications on this device, even when the browser is closed.'),
  ],
  pushOn: ['On for this device.', 'Activées sur cet appareil.', todoPt('On for this device.')],
  installForCount: [
    'To show the unread count on the app icon, install the app: Chrome’s ⋮ menu → Cast, save and share → Install.',
    'Pour afficher le nombre de non-lus sur l’icône de l’application, installez-la : menu ⋮ de Chrome → Caster, enregistrer et partager → Installer.',
    todoPt('To show the unread count on the app icon, install the app: Chrome’s ⋮ menu → Cast, save and share → Install.'),
  ],
  probeSent: [
    'Test notification sent. If you didn’t see it, check Notification Centre — it’s usually there when the alert style is set to None. If not, go to System Settings → Notifications → Chrome and make sure Focus is off.',
    'Notification de test envoyée. Si vous ne l’avez pas vue, regardez dans le centre de notifications — elle s’y trouve généralement quand le style d’alerte est réglé sur Aucun. Sinon, ouvrez Réglages Système → Notifications → Chrome et vérifiez que le mode Concentration est désactivé.',
    todoPt(
      'Test notification sent. If you didn’t see it, check Notification Centre — it’s usually there when the alert style is set to None. If not, go to System Settings → Notifications → Chrome and make sure Focus is off.',
    ),
  ],
  unknownBrowser: ['Unknown browser', 'Navigateur inconnu', todoPt('Unknown browser')],
  stopOn: [
    (device: string) => `Stop notifications on ${device}`,
    (device: string) => `Arrêter les notifications sur ${device}`,
    todoPt((device: string) => `Stop notifications on ${device}`),
  ],
  thisBrowser: ['this browser', 'ce navigateur', todoPt('this browser')],
  remove: ['Remove', 'Retirer', todoPt('Remove')],

  couldntCopy: [
    'Couldn’t make the copy. Try again.',
    'Impossible de créer la copie. Réessayez.',
    todoPt('Couldn’t make the copy. Try again.'),
  ],
  couldntCheck: [
    'Couldn’t check what would be deleted. Try again.',
    'Impossible de vérifier ce qui serait supprimé. Réessayez.',
    todoPt('Couldn’t check what would be deleted. Try again.'),
  ],
  couldntDelete: [
    'Couldn’t delete the account. Try again.',
    'Impossible de supprimer le compte. Réessayez.',
    todoPt('Couldn’t delete the account. Try again.'),
  ],
  yourData: ['Your data', 'Vos données', todoPt('Your data')],
  aCopy: ['A copy of your data', 'Une copie de vos données', todoPt('A copy of your data')],
  aCopyHint: [
    'Your account and everything you wrote, in every workspace you’re in, as one file.',
    'Votre compte et tout ce que vous avez écrit, dans tous vos espaces de travail, en un seul fichier.',
    todoPt('Your account and everything you wrote, in every workspace you’re in, as one file.'),
  ],
  preparing: ['Preparing…', 'Préparation…', todoPt('Preparing…')],
  download: ['Download', 'Télécharger', todoPt('Download')],
  deleteAccount: ['Delete your account', 'Supprimer votre compte', todoPt('Delete your account')],
  forGood: [
    'For good. You’ll be signed out everywhere.',
    'Définitivement. Toutes vos sessions seront fermées.',
    todoPt('For good. You’ll be signed out everywhere.'),
  ],
  deleteEllipsis: ['Delete…', 'Supprimer…', todoPt('Delete…')],
  deletedAlone: [
    (names: ReactNode) => <>Deleted with everything in them, since you’re the only one there: {names}.</>,
    (names: ReactNode) => <>Supprimés avec tout leur contenu, car personne d’autre n’en fait partie : {names}.</>,
    todoPt((names: ReactNode) => <>Deleted with everything in them, since you’re the only one there: {names}.</>),
  ],
  youLeave: [
    (names: string) => `You’ll leave ${names}. What you wrote there stays, under “Deleted account”.`,
    (names: string) => `Vous quitterez ${names}. Ce que vous y avez écrit reste, sous « Compte supprimé ».`,
    todoPt((names: string) => `You’ll leave ${names}. What you wrote there stays, under “Deleted account”.`),
  ],
  handOverFirst: [
    (names: string) =>
      `First give someone else the workspaces you own that have other people in them: ${names}. Do it from each workspace’s settings.`,
    (names: string) =>
      `Confiez d’abord à quelqu’un d’autre les espaces de travail dont vous êtes propriétaire et qui comptent d’autres personnes : ${names}. Faites-le depuis les paramètres de chaque espace de travail.`,
    todoPt(
      (names: string) =>
        `First give someone else the workspaces you own that have other people in them: ${names}. Do it from each workspace’s settings.`,
    ),
  ],
  lastInstanceOwner: [
    'You’re the last owner of this server. Add another owner in Server settings first.',
    'Vous êtes le dernier propriétaire de ce serveur. Ajoutez d’abord un autre propriétaire dans les paramètres du serveur.',
    todoPt('You’re the last owner of this server. Add another owner in Server settings first.'),
  ],
  sixDigits: ['6-digit code', 'Code à 6 chiffres', todoPt('6-digit code')],
  deleting: ['Deleting…', 'Suppression…', todoPt('Deleting…')],
  deleteMyAccount: ['Delete my account', 'Supprimer mon compte', todoPt('Delete my account')],
  /* Ways to sign in. */
  waysIn: ['Ways to sign in', 'Moyens de connexion', todoPt('Ways to sign in')],
  waysHint: [
    'Sign in with these as well as your email.',
    'Connectez-vous avec ces comptes en plus de votre adresse e-mail.',
    todoPt('Sign in with these as well as your email.'),
  ],
  notConnected: ['Not connected', 'Non connecté', todoPt('Not connected')],
  connected: ['Connected', 'Connecté', todoPt('Connected')],
  connect: ['Connect', 'Connecter', todoPt('Connect')],
  connectWay: [(name: string) => `Connect ${name}`, (name: string) => `Connecter ${name}`, todoPt((name: string) => `Connect ${name}`)],
  removeWay: [(name: string) => `Remove ${name}`, (name: string) => `Retirer ${name}`, todoPt((name: string) => `Remove ${name}`)],
  connectSays: [
    (name: string) => `Confirm it’s you, then choose the ${name} account to sign in with. We’ll email you when it’s connected.`,
    (name: string) =>
      `Confirmez votre identité, puis choisissez le compte ${name} à utiliser pour vous connecter. Nous vous enverrons un e-mail une fois la connexion effectuée.`,
    todoPt((name: string) => `Confirm it’s you, then choose the ${name} account to sign in with. We’ll email you when it’s connected.`),
  ],
  removeSays: [
    (name: string) => `Confirm it’s you. You won’t be able to sign in with this ${name} account anymore.`,
    (name: string) => `Confirmez votre identité. Vous ne pourrez plus vous connecter avec ce compte ${name}.`,
    todoPt((name: string) => `Confirm it’s you. You won’t be able to sign in with this ${name} account anymore.`),
  ],
  continue: ['Continue', 'Continuer', todoPt('Continue')],
  wayAdded: [
    'Connected. You can sign in with it now.',
    'Connecté. Vous pouvez maintenant l’utiliser pour vous connecter.',
    todoPt('Connected. You can sign in with it now.'),
  ],
  wayTaken: [
    'That account already signs in to another Tuff account.',
    'Ce compte sert déjà à se connecter à un autre compte Tuff.',
    todoPt('That account already signs in to another Tuff account.'),
  ],
  wayFailed: ['Couldn’t connect. Try again.', 'Impossible de se connecter. Réessayez.', todoPt('Couldn’t connect. Try again.')],
  /* A server's own provider that could not be read. */
  wayUnreachable: [
    (name: string) => `Couldn’t reach ${name}. Try again in a few minutes.`,
    (name: string) => `Impossible de joindre ${name}. Réessayez dans quelques minutes.`,
    todoPt((name: string) => `Couldn’t reach ${name}. Try again in a few minutes.`),
  ],
  wayRemoved: ['Removed.', 'Retiré.', todoPt('Removed.')],
  wayLast: [
    'This is how you sign in. Set a password before removing it.',
    'C’est votre moyen de connexion. Définissez un mot de passe avant de le retirer.',
    todoPt('This is how you sign in. Set a password before removing it.'),
  ],
  couldntRemove: ['Couldn’t remove. Try again.', 'Impossible de retirer. Réessayez.', todoPt('Couldn’t remove. Try again.')],
})
