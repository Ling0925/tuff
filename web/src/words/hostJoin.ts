import { say, todoPt } from '../data/words.js'

/**
 * Taking an invitation on a workspace's own domain — `ui/app/hostJoin.tsx`,
 * No
 * password anywhere: a name and an email, and a code where one is needed.
 */
export const HOST_JOIN = say({
  join: [(where: string) => `Join ${where}`, (where: string) => `Rejoindre ${where}`, todoPt((where: string) => `Join ${where}`)],
  yourName: ['Your name', 'Votre nom', todoPt('Your name')],
  email: ['Email', 'Adresse e-mail', todoPt('Email')],
  joinButton: ['Join', 'Rejoindre', todoPt('Join')],
  joining: ['Joining…', 'Un instant…', todoPt('Joining…')],
  enterBoth: ['Enter your name and email.', 'Saisissez votre nom et votre adresse e-mail.', todoPt('Enter your name and email.')],
  enterName: ['Enter your name.', 'Saisissez votre nom.', todoPt('Enter your name.')],
  sentTo: [
    (email: string) => `We sent a code to ${email}. Enter it to join. It works for ten minutes.`,
    (email: string) => `Nous avons envoyé un code à ${email}. Saisissez-le pour rejoindre l’espace. Il est valable dix minutes.`,
    todoPt((email: string) => `We sent a code to ${email}. Enter it to join. It works for ten minutes.`),
  ],
  code: ['Code from the email', 'Code reçu par e-mail', todoPt('Code from the email')],
  appCode: [
    'Code from your app, or a recovery code',
    'Code de votre application, ou code de secours',
    todoPt('Code from your app, or a recovery code'),
  ],
  wrongCode: [
    'That code didn’t work. Check it, or ask for a new one.',
    'Ce code n’a pas fonctionné. Vérifiez-le, ou demandez-en un nouveau.',
    todoPt('That code didn’t work. Check it, or ask for a new one.'),
  ],
  otherAddress: ['Use another email', 'Utiliser une autre adresse e-mail', todoPt('Use another email')],
  newCode: ['Send a new code', 'Envoyer un nouveau code', todoPt('Send a new code')],
  tooMany: [
    'Too many attempts. Try again in a few minutes.',
    'Trop de tentatives. Réessayez dans quelques minutes.',
    todoPt('Too many attempts. Try again in a few minutes.'),
  ],
  couldntJoin: [
    'Couldn’t join. Try again.',
    'Impossible de rejoindre l’espace de travail. Réessayez.',
    todoPt('Couldn’t join. Try again.'),
  ],
  confirmFirst: [
    'Confirm your email first. Open the link we sent you, then come back to this invitation.',
    'Confirmez d’abord votre adresse e-mail. Ouvrez le lien que nous vous avons envoyé, puis revenez à cette invitation.',
    todoPt('Confirm your email first. Open the link we sent you, then come back to this invitation.'),
  ],
  noLonger: [
    'This invitation is no longer valid. Ask the person who invited you for a new one.',
    'Cette invitation n’est plus valide. Demandez-en une nouvelle à la personne qui vous a invité.',
    todoPt('This invitation is no longer valid. Ask the person who invited you for a new one.'),
  ],
  sameEmail: [
    'Already use Tuff? Use the same email.',
    'Vous utilisez déjà Tuff ? Utilisez la même adresse e-mail.',
    todoPt('Already use Tuff? Use the same email.'),
  ],
})
