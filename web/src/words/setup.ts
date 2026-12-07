import { say, todoPt } from '../data/words.js'

/** Your own server's first opening — `ui/Setup.tsx`. */
export const SETUP = say({
  docTitle: ['Set up Tuff', 'Configurer Tuff', todoPt('Set up Tuff')],
  step: [(n: number) => `Step ${n} of 2`, (n: number) => `Étape ${n} sur 2`, todoPt((n: number) => `Step ${n} of 2`)],

  mailTitle: ['Set up email.', 'Configurez l’envoi d’e-mails.', todoPt('Set up email.')],
  mailIntro: [
    'Tuff sends invitations, notifications and password reset links by email.',
    'Tuff envoie les invitations, les notifications et les liens de réinitialisation de mot de passe par e-mail.',
    todoPt('Tuff sends invitations, notifications and password reset links by email.'),
  ],
  testTo: ['Send a test email to', 'Envoyer un e-mail de test à', todoPt('Send a test email to')],
  test: ['Send a test email', 'Envoyer un e-mail de test', todoPt('Send a test email')],
  testing: ['Sending…', 'Envoi…', todoPt('Sending…')],
  testSent: ['Sent. Check that inbox.', 'Envoyé. Consultez cette boîte de réception.', todoPt('Sent. Check that inbox.')],
  testFailed: [
    'Couldn’t send it. Check the settings and try again.',
    'Impossible de l’envoyer. Vérifiez les paramètres et réessayez.',
    todoPt('Couldn’t send it. Check the settings and try again.'),
  ],
  continue: ['Continue', 'Continuer', todoPt('Continue')],
  skip: ['Skip for now', 'Ignorer pour l’instant', todoPt('Skip for now')],

  skipTitle: ['Continue without email?', 'Continuer sans e-mails\u00a0?', todoPt('Continue without email?')],
  skipWont: [
    'Without email, Tuff can’t send invitations, notifications or password reset links.',
    'Sans e-mails, Tuff ne peut pas envoyer d’invitations, de notifications ni de liens de réinitialisation de mot de passe.',
    todoPt('Without email, Tuff can’t send invitations, notifications or password reset links.'),
  ],
  skipWill: [
    'You can still invite people: Tuff shows you a link to send them yourself.',
    'Vous pouvez quand même inviter des personnes\u00a0: Tuff vous donne un lien à leur envoyer vous-même.',
    todoPt('You can still invite people: Tuff shows you a link to send them yourself.'),
  ],
  skipLater: [
    'You can set up email later in Server settings.',
    'Vous pourrez configurer l’envoi d’e-mails plus tard dans les paramètres du serveur.',
    todoPt('You can set up email later in Server settings.'),
  ],
  skipGo: ['Continue without email', 'Continuer sans e-mails', todoPt('Continue without email')],
  back: ['Back', 'Retour', todoPt('Back')],

  ownerTitle: ['Create your account.', 'Créez votre compte.', todoPt('Create your account.')],
  ownerIntro: [
    'You’ll be the owner of this server. You can add other owners later.',
    'Vous serez le propriétaire de ce serveur. Vous pourrez ajouter d’autres propriétaires plus tard.',
    todoPt('You’ll be the owner of this server. You can add other owners later.'),
  ],
  name: ['Your name', 'Votre nom', todoPt('Your name')],
  email: ['Email', 'Adresse e-mail', todoPt('Email')],
  ownerEmailFixed: [
    'This server is set up for this email.',
    'Ce serveur est configuré pour cette adresse e-mail.',
    todoPt('This server is set up for this email.'),
  ],
  create: ['Create account', 'Créer le compte', todoPt('Create account')],
  creating: ['Creating…', 'Création…', todoPt('Creating…')],

  badLinkTitle: ['This link doesn’t work.', 'Ce lien ne fonctionne pas.', todoPt('This link doesn’t work.')],
  badLink: [
    'Use the setup link from the server’s log or from setup.sh.',
    'Utilisez le lien de configuration du journal du serveur ou de setup.sh.',
    todoPt('Use the setup link from the server’s log or from setup.sh.'),
  ],
  doneTitle: ['This server is set up.', 'Ce serveur est configuré.', todoPt('This server is set up.')],
  done: [
    'It already has an owner. Sign in to continue.',
    'Il a déjà un propriétaire. Connectez-vous pour continuer.',
    todoPt('It already has an owner. Sign in to continue.'),
  ],
  signIn: ['Sign in', 'Se connecter', todoPt('Sign in')],
  tooMany: [
    'Too many attempts. Try again in a few minutes.',
    'Trop de tentatives. Réessayez dans quelques minutes.',
    todoPt('Too many attempts. Try again in a few minutes.'),
  ],
  couldntReach: [
    'Couldn’t reach Tuff. Check your connection and try again.',
    'Impossible de joindre Tuff. Vérifiez votre connexion et réessayez.',
    todoPt('Couldn’t reach Tuff. Check your connection and try again.'),
  ],
})
