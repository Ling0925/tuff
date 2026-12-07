import { say } from '../data/words.js'

/** Following an invitation — `ui/Join.tsx`. */
export const JOIN = say({
  docTitle: ['Join — Tuff', 'Rejoindre — Tuff', 'Entrar — Tuff'],
  /* An invitation into a workspace that wears its own name. */
  docTitleIn: [
    (workspace: string) => `Join — ${workspace}`,
    (workspace: string) => `Rejoindre — ${workspace}`,
    (workspace: string) => `Entrar — ${workspace}`,
  ],
  couldntJoin: [
    'Couldn’t join. Try again.',
    'Impossible de rejoindre l’espace de travail. Réessayez.',
    'Não foi possível entrar no espaço de trabalho. Tente novamente.',
  ],
  enterAll: [
    'Enter your name, email and password.',
    'Saisissez votre nom, votre adresse e-mail et votre mot de passe.',
    'Digite seu nome, e-mail e senha.',
  ],
  codeMismatch: ['That code didn’t match.', 'Ce code ne correspond pas.', 'Esse código não confere.'],
  /* Signed in with an address nobody has proved yet. */
  confirmFirst: [
    'Confirm your email first. Open the link we sent you to choose a password, then join.',
    'Confirmez d’abord votre adresse e-mail. Ouvrez le lien que nous vous avons envoyé pour choisir un mot de passe, puis rejoignez l’espace.',
    'Confirme seu e-mail primeiro. Abra o link que enviamos para escolher uma senha e depois entre.',
  ],
  /* The same, on your own server with no mail set up. */
  confirmFirstNoMail: [
    'Your email isn’t confirmed, and this server can’t send email yet. Ask the server’s owner to set up email, or to invite you again.',
    'Votre adresse e-mail n’est pas confirmée, et ce serveur ne peut pas encore envoyer d’e-mails. Demandez au propriétaire du serveur de configurer l’envoi d’e-mails, ou de vous inviter à nouveau.',
    'Seu e-mail não está confirmado, e este servidor ainda não consegue enviar e-mails. Peça ao proprietário do servidor para configurar o envio de e-mails ou para convidar você de novo.',
  ],
  noLonger: ['This link is no longer valid', 'Ce lien n’est plus valide', 'Este link não é mais válido'],
  noLongerBody: [
    'It was already used, it expired, or it was cancelled. Ask the person who invited you for a new one.',
    'Il a déjà été utilisé, il a expiré ou il a été annulé. Demandez-en un nouveau à la personne qui vous a envoyé l’invitation.',
    'Ele já foi usado, expirou ou foi cancelado. Peça um novo a quem convidou você.',
  ],
  theWorkspace: ['the workspace', 'l’espace de travail', 'o espaço de trabalho'],
  alreadyIn: [
    (where: string) => `You’re already in ${where}`,
    (where: string) => `Vous êtes déjà dans ${where}`,
    (where: string) => `Você já está em ${where}`,
  ],
  signedInAnd: [
    (name: string, where: string) => `You’re signed in as ${name}, and ${where} is one of your workspaces.`,
    (name: string, where: string) => `Vous êtes connecté en tant que ${name}, et ${where} fait partie de vos espaces de travail.`,
    (name: string, where: string) => `Você entrou como ${name}, e ${where} é um dos seus espaços de trabalho.`,
  ],
  open: [(where: string) => `Open ${where}`, (where: string) => `Ouvrir ${where}`, (where: string) => `Abrir ${where}`],
  join: [(where: string) => `Join ${where}`, (where: string) => `Rejoindre ${where}`, (where: string) => `Entrar em ${where}`],
  signedInAs: [
    (name: string, email: string) => `You’re signed in as ${name} (${email}).`,
    (name: string, email: string) => `Vous êtes connecté en tant que ${name} (${email}).`,
    (name: string, email: string) => `Você entrou como ${name} (${email}).`,
  ],
  sentTo: [
    (email: string) => `This invitation was sent to ${email}.`,
    (email: string) => `Cette invitation a été envoyée à ${email}.`,
    (email: string) => `Este convite foi enviado para ${email}.`,
  ],
  joining: ['Joining…', 'Un instant…', 'Entrando…'],
  anotherAccount: ['Use another account', 'Utiliser un autre compte', 'Usar outra conta'],
  newOrNot: [
    'New to Tuff? Choose a password. Already have an account? Use its email and password.',
    'Première fois sur Tuff ? Choisissez un mot de passe. Vous avez déjà un compte ? Utilisez son adresse e-mail et son mot de passe.',
    'Novo no Tuff? Escolha uma senha. Já tem uma conta? Use o e-mail e a senha dela.',
  ],
  yourName: ['Your name', 'Votre nom', 'Seu nome'],
  email: ['Email', 'Adresse e-mail', 'E-mail'],
  code: [
    'Code from your app, or a recovery code',
    'Code de votre application, ou code de secours',
    'Código do seu app ou um código de backup',
  ],
  joinButton: ['Join', 'Rejoindre', 'Entrar'],
})
