import { say, todoPt } from '../data/words.js'

/** Following an invitation — `ui/Join.tsx`. */
export const JOIN = say({
  docTitle: ['Join — Tuff', 'Rejoindre — Tuff', todoPt('Join — Tuff')],
  /* An invitation into a workspace that wears its own name. */
  docTitleIn: [
    (workspace: string) => `Join — ${workspace}`,
    (workspace: string) => `Rejoindre — ${workspace}`,
    todoPt((workspace: string) => `Join — ${workspace}`),
  ],
  couldntJoin: [
    'Couldn’t join. Try again.',
    'Impossible de rejoindre l’espace de travail. Réessayez.',
    todoPt('Couldn’t join. Try again.'),
  ],
  enterAll: [
    'Enter your name, email and password.',
    'Saisissez votre nom, votre adresse e-mail et votre mot de passe.',
    todoPt('Enter your name, email and password.'),
  ],
  codeMismatch: ['That code didn’t match.', 'Ce code ne correspond pas.', todoPt('That code didn’t match.')],
  /* Signed in with an address nobody has proved yet. */
  confirmFirst: [
    'Confirm your email first. Open the link we sent you to choose a password, then join.',
    'Confirmez d’abord votre adresse e-mail. Ouvrez le lien que nous vous avons envoyé pour choisir un mot de passe, puis rejoignez l’espace.',
    todoPt('Confirm your email first. Open the link we sent you to choose a password, then join.'),
  ],
  /* The same, on your own server with no mail set up. */
  confirmFirstNoMail: [
    'Your email isn’t confirmed, and this server can’t send email yet. Ask the server’s owner to set up email, or to invite you again.',
    'Votre adresse e-mail n’est pas confirmée, et ce serveur ne peut pas encore envoyer d’e-mails. Demandez au propriétaire du serveur de configurer l’envoi d’e-mails, ou de vous inviter à nouveau.',
    todoPt(
      'Your email isn’t confirmed, and this server can’t send email yet. Ask the server’s owner to set up email, or to invite you again.',
    ),
  ],
  noLonger: ['This link is no longer valid', 'Ce lien n’est plus valide', todoPt('This link is no longer valid')],
  noLongerBody: [
    'It was already used, it expired, or it was cancelled. Ask the person who invited you for a new one.',
    'Il a déjà été utilisé, il a expiré ou il a été annulé. Demandez-en un nouveau à la personne qui vous a envoyé l’invitation.',
    todoPt('It was already used, it expired, or it was cancelled. Ask the person who invited you for a new one.'),
  ],
  theWorkspace: ['the workspace', 'l’espace de travail', todoPt('the workspace')],
  alreadyIn: [
    (where: string) => `You’re already in ${where}`,
    (where: string) => `Vous êtes déjà dans ${where}`,
    todoPt((where: string) => `You’re already in ${where}`),
  ],
  signedInAnd: [
    (name: string, where: string) => `You’re signed in as ${name}, and ${where} is one of your workspaces.`,
    (name: string, where: string) => `Vous êtes connecté en tant que ${name}, et ${where} fait partie de vos espaces de travail.`,
    todoPt((name: string, where: string) => `You’re signed in as ${name}, and ${where} is one of your workspaces.`),
  ],
  open: [(where: string) => `Open ${where}`, (where: string) => `Ouvrir ${where}`, todoPt((where: string) => `Open ${where}`)],
  join: [(where: string) => `Join ${where}`, (where: string) => `Rejoindre ${where}`, todoPt((where: string) => `Join ${where}`)],
  signedInAs: [
    (name: string, email: string) => `You’re signed in as ${name} (${email}).`,
    (name: string, email: string) => `Vous êtes connecté en tant que ${name} (${email}).`,
    todoPt((name: string, email: string) => `You’re signed in as ${name} (${email}).`),
  ],
  sentTo: [
    (email: string) => `This invitation was sent to ${email}.`,
    (email: string) => `Cette invitation a été envoyée à ${email}.`,
    todoPt((email: string) => `This invitation was sent to ${email}.`),
  ],
  joining: ['Joining…', 'Un instant…', todoPt('Joining…')],
  anotherAccount: ['Use another account', 'Utiliser un autre compte', todoPt('Use another account')],
  newOrNot: [
    'New to Tuff? Choose a password. Already have an account? Use its email and password.',
    'Première fois sur Tuff ? Choisissez un mot de passe. Vous avez déjà un compte ? Utilisez son adresse e-mail et son mot de passe.',
    todoPt('New to Tuff? Choose a password. Already have an account? Use its email and password.'),
  ],
  yourName: ['Your name', 'Votre nom', todoPt('Your name')],
  email: ['Email', 'Adresse e-mail', todoPt('Email')],
  code: [
    'Code from your app, or a recovery code',
    'Code de votre application, ou code de secours',
    todoPt('Code from your app, or a recovery code'),
  ],
  joinButton: ['Join', 'Rejoindre', todoPt('Join')],
})
