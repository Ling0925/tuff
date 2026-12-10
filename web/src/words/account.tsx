import type { ReactNode } from 'react'
import { one, say } from '../data/words.js'

/** Account — `ui/Account.tsx`: profile, password, tokens, two-factor, notifications, devices and your data. */
export const ACCOUNT = say({
  /* Leaving the workspace. */
  leaveWorkspace: ['Leave workspace', 'Quitter l’espace de travail', 'Sair do espaço de trabalho'],
  leaveWorkspaceHint: [
    (ws: string) => `Leave ${ws}. You can be invited back.`,
    (ws: string) => `Quitter ${ws}. Vous pourrez y être invité à nouveau.`,
    (ws: string) => `Sair de ${ws}. Você pode receber um novo convite.`,
  ],
  leaveEllipsis: ['Leave…', 'Quitter…', 'Sair…'],
  leaveName: [(ws: string) => `Leave ${ws}?`, (ws: string) => `Quitter ${ws}\u00a0?`, (ws: string) => `Sair de ${ws}?`],
  leaveLoses: [
    'You’ll lose access to its projects and chats.',
    'Vous n’aurez plus accès à ses projets ni à ses discussions.',
    'Você perderá o acesso aos projetos e conversas dele.',
  ],
  leaveKeeps: [
    'What you made stays, under your name.',
    'Ce que vous avez créé reste, à votre nom.',
    'O que você criou continua lá, com o seu nome.',
  ],
  leaveBack: ['Someone can invite you back.', 'Quelqu’un pourra vous inviter à nouveau.', 'Alguém pode convidar você de novo.'],
  leaveGo: ['Leave workspace', 'Quitter l’espace de travail', 'Sair do espaço de trabalho'],
  leavingWs: ['Leaving…', 'Départ…', 'Saindo…'],
  couldntLeave: ['Couldn’t leave. Try again.', 'Impossible de quitter. Réessayez.', 'Não foi possível sair. Tente novamente.'],
  ownerCantLeave: [
    (ws: string) => `You own ${ws}. Hand it over to someone else before you leave.`,
    (ws: string) => `Vous êtes propriétaire de ${ws}. Transférez-le à quelqu’un d’autre avant de partir.`,
    (ws: string) => `${ws} é seu. Transfira-o para outra pessoa antes de sair.`,
  ],
  handOver: ['Hand over', 'Transférer', 'Transferir'],
  picture: ['Picture', 'Photo', 'Foto'],
  uploading: ['Uploading…', 'Importation…', 'Enviando…'],
  pictureHint: [
    'PNG, JPEG, GIF, WebP or SVG. Large images are resized.',
    'PNG, JPEG, GIF, WebP ou SVG. Les grandes images sont redimensionnées.',
    'PNG, JPEG, GIF, WebP ou SVG. Imagens grandes são redimensionadas.',
  ],
  change: ['Change', 'Modifier', 'Alterar'],
  uploadPicture: ['Upload picture', 'Importer une photo', 'Fazer upload de foto'],
  couldntUpload: ['Couldn’t upload. Try again.', 'Impossible d’importer. Réessayez.', 'Não foi possível fazer o upload. Tente novamente.'],
  name: ['Name', 'Nom', 'Nome'],
  nameHint: [
    'Shown to everyone in your workspaces.',
    'Visible par tous dans vos espaces de travail.',
    'Visível para todos nos seus espaços de trabalho.',
  ],
  yourName: ['Your name', 'Votre nom', 'Seu nome'],
  title: ['Title', 'Fonction', 'Cargo'],
  titleHint: [
    'Shown under your name on your profile card.',
    'Affichée sous votre nom sur votre carte de profil.',
    'Aparece abaixo do seu nome no seu cartão de perfil.',
  ],
  titleExample: ['Designer, Head of sales…', 'Designer, responsable des ventes…', 'Designer, Gerente de vendas…'],
  email: ['Email', 'Adresse e-mail', 'E-mail'],
  /* The digest's switch: the mail itself, not the address it goes to. */
  emailDigest: ['Email', 'E-mail', 'E-mail'],
  approveFirst: [
    (from: string, to: string) => `Approve the change in the email sent to ${from}. Then a link will be sent to ${to}.`,
    (from: string, to: string) => `Approuvez la modification dans l’e-mail envoyé à ${from}. Un lien sera ensuite envoyé à ${to}.`,
    (from: string, to: string) => `Aprove a alteração no e-mail enviado para ${from}. Depois, um link será enviado para ${to}.`,
  ],
  yourCurrentAddress: ['your current address', 'votre adresse actuelle', 'seu endereço atual'],
  openLinkSentTo: [
    (to: string) => `Open the link sent to ${to} to finish the change.`,
    (to: string) => `Ouvrez le lien envoyé à ${to} pour terminer la modification.`,
    (to: string) => `Abra o link enviado para ${to} para concluir a alteração.`,
  ],
  sent: ['Sent', 'Envoyé', 'Enviado'],
  sendAgain: ['Send again', 'Renvoyer', 'Enviar de novo'],
  cancel: ['Cancel', 'Annuler', 'Cancelar'],
  emailHint: [
    'Used for signing in and for email from Tuff.',
    'Pour vous connecter et recevoir les e-mails de Tuff.',
    'Usado para entrar e para os e-mails do Tuff.',
  ],
  password: ['Password', 'Mot de passe', 'Senha'],
  noPasswordYet: [
    'Your account doesn’t have a password yet. Set one to sign in with your email too.',
    'Votre compte n’a pas encore de mot de passe. Définissez-en un pour vous connecter aussi avec votre adresse e-mail.',
    'Sua conta ainda não tem senha. Defina uma para entrar também com seu e-mail.',
  ],
  changingSignsOut: [
    'Changing it signs you out on your other devices.',
    'Le modifier vous déconnecte de vos autres appareils.',
    'Alterá-la encerra a sessão nos seus outros dispositivos.',
  ],
  linkToSet: [
    (email: string) => `We sent a link to ${email}. Open it to set your password.`,
    (email: string) => `Nous avons envoyé un lien à ${email}. Ouvrez-le pour définir votre mot de passe.`,
    (email: string) => `Enviamos um link para ${email}. Abra-o para definir sua senha.`,
  ],
  couldntSendLink: [
    'Couldn’t send the link. Try again.',
    'Impossible d’envoyer le lien. Réessayez.',
    'Não foi possível enviar o link. Tente novamente.',
  ],
  setPassword: ['Set password', 'Définir un mot de passe', 'Definir senha'],
  passwordChanged: ['Password changed.', 'Mot de passe modifié.', 'Senha alterada.'],
  passwordChangedOut: [
    (n: number) => `Password changed. ${n === 1 ? 'Your other device was' : `${n} other devices were`} signed out.`,
    (n: number) =>
      one(n)
        ? 'Mot de passe modifié. Votre autre appareil a été déconnecté.'
        : `Mot de passe modifié. ${n} autres appareils ont été déconnectés.`,
    (n: number) =>
      one(n)
        ? 'Senha alterada. A sessão no seu outro dispositivo foi encerrada.'
        : `Senha alterada. As sessões nos seus ${n} outros dispositivos foram encerradas.`,
  ],

  wrongPasswordOrCode: [
    'Incorrect password or code. Try again.',
    'Mot de passe ou code incorrect. Réessayez.',
    'Senha ou código incorreto. Tente novamente.',
  ],
  wrongPassword: ['Incorrect password. Try again.', 'Mot de passe incorrect. Réessayez.', 'Senha incorreta. Tente novamente.'],
  tooManyTries: [
    'Too many tries. Wait a few minutes and try again.',
    'Trop de tentatives. Patientez quelques minutes et réessayez.',
    'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
  ],
  tooManyAttempts: [
    'Too many attempts. Wait a few minutes and try again.',
    'Trop de tentatives. Patientez quelques minutes et réessayez.',
    'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
  ],
  changeYourEmail: ['Change your email', 'Modifier votre adresse e-mail', 'Alterar seu e-mail'],
  sending: ['Sending…', 'Envoi…', 'Enviando…'],
  sendTheLink: ['Send the link', 'Envoyer le lien', 'Enviar o link'],
  approveByInbox: [
    (email: string) =>
      `Your account has no password, so first approve the change in an email sent to ${email}. Then a link will be sent to the new address.`,
    (email: string) =>
      `Votre compte n’a pas de mot de passe : approuvez d’abord la modification dans l’e-mail envoyé à ${email}. Un lien sera ensuite envoyé à la nouvelle adresse.`,
    (email: string) =>
      `Sua conta não tem senha, então primeiro aprove a alteração no e-mail enviado para ${email}. Depois, um link será enviado para o novo endereço.`,
  ],
  linkToNew: [
    (email: string) => `A link will be sent to the new address. Open it to finish the change. Until then, you sign in with ${email}.`,
    (email: string) =>
      `Un lien sera envoyé à la nouvelle adresse. Ouvrez-le pour terminer la modification. D’ici là, vous vous connectez avec ${email}.`,
    (email: string) => `Um link será enviado para o novo endereço. Abra-o para concluir a alteração. Até lá, você entra com ${email}.`,
  ],
  newEmail: ['New email', 'Nouvelle adresse e-mail', 'Novo e-mail'],
  yourPassword: ['Your password', 'Votre mot de passe', 'Sua senha'],
  codeOrRecovery: [
    'Code from your authenticator, or a recovery code',
    'Code de votre application d’authentification, ou code de secours',
    'Código do seu app autenticador ou um código de recuperação',
  ],
  couldntChangePassword: [
    'Couldn’t change the password. Try again.',
    'Impossible de modifier le mot de passe. Réessayez.',
    'Não foi possível alterar a senha. Tente novamente.',
  ],
  changePassword: ['Change password', 'Modifier le mot de passe', 'Alterar senha'],
  changing: ['Changing…', 'Modification…', 'Alterando…'],
  staySignedIn: [
    'You’ll stay signed in here. Your other devices will be signed out.',
    'Cet appareil reste connecté. Vos autres appareils seront déconnectés.',
    'Sua sessão continua ativa aqui. A sessão nos seus outros dispositivos será encerrada.',
  ],
  currentPassword: ['Current password', 'Mot de passe actuel', 'Senha atual'],
  newPassword: ['New password', 'Nouveau mot de passe', 'Nova senha'],

  interfaceLanguage: ['Interface language', 'Langue de l’interface', 'Idioma da interface'],
  notTranslated: [
    'Tasks, messages, names and anything else people write aren’t translated.',
    'Les tâches, les messages, les noms et tout ce que les gens écrivent ne sont pas traduits.',
    'Tarefas, mensagens, nomes e tudo o que as pessoas escrevem não são traduzidos.',
  ],

  tokensAbout: [
    'For AI agents that work as you, like Claude, ChatGPT or any MCP client. A token can do only what you can do, and its actions show under your name in Activity.',
    'Pour les agents IA qui travaillent en votre nom, comme Claude, ChatGPT ou tout client MCP. Un jeton ne peut faire que ce que vous pouvez faire, et ses actions apparaissent sous votre nom dans Activité.',
    'Para agentes de IA que trabalham em seu nome, como Claude, ChatGPT ou qualquer cliente MCP. Um token só pode fazer o que você pode fazer, e as ações dele aparecem com o seu nome em Atividade.',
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
    (address: ReactNode, how: ReactNode) => (
      <>
        Para conectar o ChatGPT ou o Claude na web, adicione {address} como conector. Será preciso autorizá-lo. {how}
      </>
    ),
  ],
  howToConnect: ['How to connect', 'Comment se connecter', 'Como conectar'],
  projects: [
    (n: number) => (n === 1 ? '1 project' : `${n} projects`),
    (n: number) => (one(n) ? `${n} projet` : `${n} projets`),
    (n: number) => (one(n) ? `${n} projeto` : `${n} projetos`),
  ],
  allYourProjects: ['All your projects', 'Tous vos projets', 'Todos os seus projetos'],
  usedAndExpires: [
    (used: string, expires: string) => `· last used ${used} · expires ${expires}`,
    (used: string, expires: string) => `· dernière utilisation ${used} · expiration ${expires}`,
    (used: string, expires: string) => `· usado pela última vez ${used} · expira ${expires}`,
  ],
  revoke: ['Revoke', 'Révoquer', 'Revogar'],
  /* Read only or full access. */
  readOnly: ['Read only', 'Lecture seule', 'Somente leitura'],
  makeReadOnly: ['Make read only', 'Passer en lecture seule', 'Tornar somente leitura'],
  giveFullAccess: ['Give full access', 'Donner l’accès complet', 'Dar acesso total'],

  qrCode: [
    'QR code for your authenticator app',
    'Code QR pour votre application d’authentification',
    'QR code para o seu app autenticador',
  ],
  codeDidntWork: [
    'That code didn’t work. Check that the time on your phone is correct, then try again.',
    'Ce code n’a pas fonctionné. Vérifiez que l’heure de votre téléphone est exacte, puis réessayez.',
    'Esse código não funcionou. Confira se a hora do seu celular está certa e tente novamente.',
  ],
  passwordToSetUp: [
    'Enter your password to set up two-factor authentication.',
    'Saisissez votre mot de passe pour configurer l’authentification à deux facteurs.',
    'Digite sua senha para configurar a autenticação em duas etapas.',
  ],
  codeToSetUp: [
    'To set up two-factor authentication, enter the code we email you.',
    'Pour configurer l’authentification à deux facteurs, saisissez le code que nous vous envoyons par e-mail.',
    'Para configurar a autenticação em duas etapas, digite o código que enviamos por e-mail.',
  ],
  confirmEmailFirst: ['Confirm your email first.', 'Confirmez d’abord votre adresse e-mail.', 'Confirme seu e-mail primeiro.'],
  alreadyOn: [
    'Two-factor authentication is already on.',
    'L’authentification à deux facteurs est déjà activée.',
    'A autenticação em duas etapas já está ativada.',
  ],
  startAgain: [
    'That took too long. Press Set up to start again.',
    'Cela a pris trop de temps. Appuyez sur Configurer pour recommencer.',
    'Isso demorou demais. Clique em Configurar para começar de novo.',
  ],
  couldNotSendCode: [
    'Couldn’t send the code. Try again.',
    'Impossible d’envoyer le code. Réessayez.',
    'Não foi possível enviar o código. Tente novamente.',
  ],
  emailCodeToTurnOff: [
    'We emailed you a code. Enter it to turn off two-factor authentication.',
    'Nous vous avons envoyé un code par e-mail. Saisissez-le pour désactiver l’authentification à deux facteurs.',
    'Enviamos um código por e-mail. Digite-o para desativar a autenticação em duas etapas.',
  ],
  emailCodeOrFactorDidntWork: [
    'One of the codes didn’t work. Try again.',
    'L’un des codes n’a pas fonctionné. Réessayez.',
    'Um dos códigos não funcionou. Tente novamente.',
  ],
  couldntSetUp: [
    'Couldn’t start setting it up. Try again.',
    'Impossible de commencer la configuration. Réessayez.',
    'Não foi possível iniciar a configuração. Tente novamente.',
  ],
  emailCodeDidntWork: [
    'That code didn’t work. Use the code from our latest email.',
    'Ce code n’a pas fonctionné. Utilisez le code de notre dernier e-mail.',
    'Esse código não funcionou. Use o código do nosso último e-mail.',
  ],
  passwordToTurnOff: [
    'Enter your password to turn off two-factor authentication.',
    'Saisissez votre mot de passe pour désactiver l’authentification à deux facteurs.',
    'Digite sua senha para desativar a autenticação em duas etapas.',
  ],
  codeToTurnOff: [
    'Enter a code from your authenticator app, or a recovery code.',
    'Saisissez un code de votre application d’authentification, ou un code de récupération.',
    'Digite um código do seu app autenticador ou um código de recuperação.',
  ],
  on: ['On', 'Activée', 'Ativada'],
  off: ['Off', 'Désactivée', 'Desativada'],
  asksAndLeft: [
    (left: number) => `Signing in asks for a code from your phone. ${left} recovery codes left.`,
    (left: number) =>
      `La connexion demande un code de votre téléphone. ${left} ${one(left) ? 'code de secours restant' : 'codes de secours restants'}.`,
    (left: number) =>
      `Ao entrar, é pedido um código do seu celular. ${left} ${one(left) ? 'código de recuperação restante' : 'códigos de recuperação restantes'}.`,
  ],
  asksForCode: [
    'Asks for a code from an authenticator app on your phone when you sign in.',
    'Demande, à la connexion, un code d’une application d’authentification sur votre téléphone.',
    'Pede, ao entrar, um código de um app autenticador no seu celular.',
  ],
  turnOff: ['Turn off', 'Désactiver', 'Desativar'],
  turnOn: ['Turn on', 'Activer', 'Ativar'],
  saveCodes: [
    'Save these recovery codes somewhere safe. Each one works once, and lets you sign in if you lose your phone.',
    'Conservez ces codes de secours en lieu sûr. Chacun ne fonctionne qu’une fois et vous permet de vous connecter si vous perdez votre téléphone.',
    'Guarde estes códigos de recuperação em um lugar seguro. Cada um funciona uma vez e permite que você entre se perder o celular.',
  ],
  done: ['Done', 'Terminé', 'Concluído'],

  chat: ['Chat', 'Discussions', 'Chat'],
  digestHint: [
    'Once a day, what you haven’t read in four hours.',
    'Une fois par jour, ce que vous n’avez pas lu depuis quatre heures.',
    'Uma vez por dia, o que você não leu em quatro horas.',
  ],
  emailMeWhatIMissed: ['Email me what I missed', 'M’envoyer par e-mail ce que j’ai manqué', 'Me enviar por e-mail o que perdi'],
  sound: ['Sound', 'Son', 'Som'],
  soundHint: [
    'Play a sound on this device when a message arrives.',
    'Émettre un son sur cet appareil à l’arrivée d’un message.',
    'Tocar um som neste dispositivo quando chegar uma mensagem.',
  ],
  playSound: ['Play a sound when a message arrives', 'Émettre un son à l’arrivée d’un message', 'Tocar um som quando chegar uma mensagem'],
  quietHours: ['Quiet hours', 'Heures de silence', 'Horário de silêncio'],
  quietHint: [
    'Notifications are held during these hours and sent when they end.',
    'Les notifications sont retenues pendant ces heures et envoyées à la fin.',
    'As notificações ficam retidas nesse horário e são enviadas quando ele termina.',
  ],
  to: ['to', 'à', 'até'],
  quietUntil: ['Quiet until', 'Silence jusqu’à', 'Silêncio até'],
  timeZone: ['Time zone', 'Fuseau horaire', 'Fuso horário'],

  unknownDevice: ['Unknown device', 'Appareil inconnu', 'Dispositivo desconhecido'],
  browserOn: [
    (browser: string, system: string) => `${browser} on ${system}`,
    (browser: string, system: string) => `${browser} sur ${system}`,
    (browser: string, system: string) => `${browser} no ${system}`,
  ],
  activeToday: ['Active today', 'Actif aujourd’hui', 'Ativo hoje'],
  activeYesterday: ['Active yesterday', 'Actif hier', 'Ativo ontem'],
  activeDaysAgo: [(n: number) => `Active ${n} days ago`, (n: number) => `Actif il y a ${n} jours`, (n: number) => `Ativo há ${n} dias`],
  activeOn: [(date: string) => `Active ${date}`, (date: string) => `Actif le ${date}`, (date: string) => `Ativo em ${date}`],
  signOutOther: ['Sign out of the other device', 'Déconnecter l’autre appareil', 'Encerrar a sessão no outro dispositivo'],
  signOutOthers: [
    (n: number) => `Sign out of ${n} other devices`,
    (n: number) => `Déconnecter les ${n} autres appareils`,
    (n: number) => `Encerrar a sessão nos ${n} outros dispositivos`,
  ],
  thisDevice: ['This device', 'Cet appareil', 'Este dispositivo'],
  signOut: ['Sign out', 'Déconnecter', 'Encerrar sessão'],
  /* A line whose sign-in was told to the others as new — docs/specs/new-sign-in.md. */
  newSignIn: ['New sign-in', 'Nouvelle connexion', 'Novo login'],
  notYouHint: [
    'Don’t recognize a sign-in? Sign out of that device and change your password.',
    'Vous ne reconnaissez pas une connexion ? Déconnectez cet appareil et changez votre mot de passe.',
    'Não reconhece um login? Encerre a sessão nesse dispositivo e altere sua senha.',
  ],

  pushUnsupported: [
    'This browser can’t show notifications. On iPhone, they work only after you add Tuff to the Home Screen.',
    'Ce navigateur ne peut pas afficher de notifications. Sur iPhone, elles fonctionnent uniquement une fois Tuff ajouté à l’écran d’accueil.',
    'Este navegador não pode mostrar notificações. No iPhone, elas só funcionam depois que você adiciona o Tuff à Tela de Início.',
  ],
  pushUnavailable: [
    'Push notifications aren’t set up on this server, so they can’t be turned on.',
    'Les notifications push ne sont pas configurées sur ce serveur, elles ne peuvent donc pas être activées.',
    'As notificações push não estão configuradas neste servidor, então não podem ser ativadas.',
  ],
  pushDenied: [
    'Notifications are blocked for this site. To allow them, open the site settings next to the address bar.',
    'Les notifications sont bloquées pour ce site. Pour les autoriser, ouvrez les paramètres du site à côté de la barre d’adresse.',
    'As notificações estão bloqueadas para este site. Para permiti-las, abra as configurações do site ao lado da barra de endereço.',
  ],
  pushOff: [
    'Get notifications on this device, even when the browser is closed.',
    'Recevez des notifications sur cet appareil, même quand le navigateur est fermé.',
    'Receba notificações neste dispositivo, mesmo com o navegador fechado.',
  ],
  pushOn: ['On for this device.', 'Activées sur cet appareil.', 'Ativadas neste dispositivo.'],
  installForCount: [
    'To show the unread count on the app icon, install the app: Chrome’s ⋮ menu → Cast, save and share → Install.',
    'Pour afficher le nombre de non-lus sur l’icône de l’application, installez-la : menu ⋮ de Chrome → Caster, enregistrer et partager → Installer.',
    'Para mostrar o número de não lidas no ícone do app, instale o app: menu ⋮ do Chrome → Transmitir, salvar e compartilhar → Instalar.',
  ],
  probeSent: [
    'Test notification sent. If you didn’t see it, check Notification Centre — it’s usually there when the alert style is set to None. If not, go to System Settings → Notifications → Chrome and make sure Focus is off.',
    'Notification de test envoyée. Si vous ne l’avez pas vue, regardez dans le centre de notifications — elle s’y trouve généralement quand le style d’alerte est réglé sur Aucun. Sinon, ouvrez Réglages Système → Notifications → Chrome et vérifiez que le mode Concentration est désactivé.',
    'Notificação de teste enviada. Se você não a viu, confira a Central de Notificações — ela costuma estar lá quando o estilo de alerta está como Nenhum. Se não estiver, vá em Ajustes do Sistema → Notificações → Chrome e verifique se o modo Foco está desativado.',
  ],
  unknownBrowser: ['Unknown browser', 'Navigateur inconnu', 'Navegador desconhecido'],
  stopOn: [
    (device: string) => `Stop notifications on ${device}`,
    (device: string) => `Arrêter les notifications sur ${device}`,
    (device: string) => `Parar as notificações em ${device}`,
  ],
  thisBrowser: ['this browser', 'ce navigateur', 'este navegador'],
  remove: ['Remove', 'Retirer', 'Remover'],

  couldntCopy: [
    'Couldn’t make the copy. Try again.',
    'Impossible de créer la copie. Réessayez.',
    'Não foi possível gerar a cópia. Tente novamente.',
  ],
  couldntCheck: [
    'Couldn’t check what would be deleted. Try again.',
    'Impossible de vérifier ce qui serait supprimé. Réessayez.',
    'Não foi possível verificar o que seria excluído. Tente novamente.',
  ],
  couldntDelete: [
    'Couldn’t delete the account. Try again.',
    'Impossible de supprimer le compte. Réessayez.',
    'Não foi possível excluir a conta. Tente novamente.',
  ],
  yourData: ['Your data', 'Vos données', 'Seus dados'],
  aCopy: ['A copy of your data', 'Une copie de vos données', 'Uma cópia dos seus dados'],
  aCopyHint: [
    'Your account and everything you wrote, in every workspace you’re in, as one file.',
    'Votre compte et tout ce que vous avez écrit, dans tous vos espaces de travail, en un seul fichier.',
    'Sua conta e tudo o que você escreveu, em todos os seus espaços de trabalho, em um único arquivo.',
  ],
  preparing: ['Preparing…', 'Préparation…', 'Preparando…'],
  download: ['Download', 'Télécharger', 'Baixar'],
  deleteAccount: ['Delete your account', 'Supprimer votre compte', 'Excluir sua conta'],
  forGood: [
    'For good. You’ll be signed out everywhere.',
    'Définitivement. Toutes vos sessions seront fermées.',
    'Para sempre. Sua sessão será encerrada em todos os dispositivos.',
  ],
  deleteEllipsis: ['Delete…', 'Supprimer…', 'Excluir…'],
  deletedAlone: [
    (names: ReactNode) => <>Deleted with everything in them, since you’re the only one there: {names}.</>,
    (names: ReactNode) => <>Supprimés avec tout leur contenu, car personne d’autre n’en fait partie : {names}.</>,
    (names: ReactNode) => <>Excluídos com tudo o que há neles, já que você é a única pessoa lá: {names}.</>,
  ],
  youLeave: [
    (names: string) => `You’ll leave ${names}. What you wrote there stays, under “Deleted account”.`,
    (names: string) => `Vous quitterez ${names}. Ce que vous y avez écrit reste, sous « Compte supprimé ».`,
    (names: string) => `Você sairá de ${names}. O que você escreveu lá continua, como “Conta excluída”.`,
  ],
  handOverFirst: [
    (names: string) =>
      `First give someone else the workspaces you own that have other people in them: ${names}. Do it from each workspace’s settings.`,
    (names: string) =>
      `Confiez d’abord à quelqu’un d’autre les espaces de travail dont vous êtes propriétaire et qui comptent d’autres personnes : ${names}. Faites-le depuis les paramètres de chaque espace de travail.`,
    (names: string) =>
      `Primeiro, passe para outra pessoa os espaços de trabalho que são seus e têm outras pessoas: ${names}. Faça isso nas configurações de cada espaço de trabalho.`,
  ],
  lastInstanceOwner: [
    'You’re the last owner of this server. Add another owner in Server settings first.',
    'Vous êtes le dernier propriétaire de ce serveur. Ajoutez d’abord un autre propriétaire dans les paramètres du serveur.',
    'Este servidor não tem outro proprietário além de você. Adicione outro nas configurações do servidor primeiro.',
  ],
  sixDigits: ['6-digit code', 'Code à 6 chiffres', 'Código de 6 dígitos'],
  deleting: ['Deleting…', 'Suppression…', 'Excluindo…'],
  deleteMyAccount: ['Delete my account', 'Supprimer mon compte', 'Excluir minha conta'],
  /* Ways to sign in. */
  waysIn: ['Ways to sign in', 'Moyens de connexion', 'Formas de entrar'],
  waysHint: [
    'Sign in with these as well as your email.',
    'Connectez-vous avec ces comptes en plus de votre adresse e-mail.',
    'Entre com estas contas além do seu e-mail.',
  ],
  notConnected: ['Not connected', 'Non connecté', 'Não conectado'],
  connected: ['Connected', 'Connecté', 'Conectado'],
  connect: ['Connect', 'Connecter', 'Conectar'],
  connectWay: [(name: string) => `Connect ${name}`, (name: string) => `Connecter ${name}`, (name: string) => `Conectar ${name}`],
  removeWay: [(name: string) => `Remove ${name}`, (name: string) => `Retirer ${name}`, (name: string) => `Remover ${name}`],
  connectSays: [
    (name: string) => `Confirm it’s you, then choose the ${name} account to sign in with. We’ll email you when it’s connected.`,
    (name: string) =>
      `Confirmez votre identité, puis choisissez le compte ${name} à utiliser pour vous connecter. Nous vous enverrons un e-mail une fois la connexion effectuée.`,
    (name: string) => `Confirme que é você e escolha a conta ${name} para entrar. Vamos enviar um e-mail quando ela estiver conectada.`,
  ],
  removeSays: [
    (name: string) => `Confirm it’s you. You won’t be able to sign in with this ${name} account anymore.`,
    (name: string) => `Confirmez votre identité. Vous ne pourrez plus vous connecter avec ce compte ${name}.`,
    (name: string) => `Confirme que é você. Você não poderá mais entrar com esta conta ${name}.`,
  ],
  continue: ['Continue', 'Continuer', 'Continuar'],
  wayAdded: [
    'Connected. You can sign in with it now.',
    'Connecté. Vous pouvez maintenant l’utiliser pour vous connecter.',
    'Conectada. Você já pode entrar com ela.',
  ],
  wayTaken: [
    'That account already signs in to another Tuff account.',
    'Ce compte sert déjà à se connecter à un autre compte Tuff.',
    'Essa conta já é usada para entrar em outra conta do Tuff.',
  ],
  wayFailed: ['Couldn’t connect. Try again.', 'Impossible de se connecter. Réessayez.', 'Não foi possível conectar. Tente novamente.'],
  /* A server's own provider that could not be read. */
  wayUnreachable: [
    (name: string) => `Couldn’t reach ${name}. Try again in a few minutes.`,
    (name: string) => `Impossible de joindre ${name}. Réessayez dans quelques minutes.`,
    (name: string) => `Não foi possível acessar ${name}. Tente novamente em alguns minutos.`,
  ],
  wayRemoved: ['Removed.', 'Retiré.', 'Removida.'],
  wayLast: [
    'This is how you sign in. Set a password before removing it.',
    'C’est votre moyen de connexion. Définissez un mot de passe avant de le retirer.',
    'É assim que você entra. Defina uma senha antes de removê-la.',
  ],
  couldntRemove: ['Couldn’t remove. Try again.', 'Impossible de retirer. Réessayez.', 'Não foi possível remover. Tente novamente.'],
})
