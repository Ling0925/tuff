import { say, todoPt } from '../data/words.js'

/** Signing in on a workspace's own domain — `ui/app/hostSignIn.tsx`. */
export const HOST_SIGN_IN = say({
  signInTo: [
    (name: string) => `Sign in to ${name}`,
    (name: string) => `Connectez-vous à ${name}`,
    todoPt((name: string) => `Sign in to ${name}`),
  ],
  email: ['Email', 'E-mail', todoPt('Email')],
  sendCode: ['Email me a code', 'M’envoyer un code par e-mail', todoPt('Email me a code')],
  sentTo: [
    (email: string) => `We sent a code to ${email}. It works for ten minutes.`,
    (email: string) => `Nous avons envoyé un code à ${email}. Il est valable dix minutes.`,
    todoPt((email: string) => `We sent a code to ${email}. It works for ten minutes.`),
  ],
  noCode: [
    'No email? Check the address, or ask the person who invited you to add it.',
    'Pas d’e-mail ? Vérifiez l’adresse, ou demandez à la personne qui vous a invité de l’ajouter.',
    todoPt('No email? Check the address, or ask the person who invited you to add it.'),
  ],
  code: ['Code from the email', 'Code reçu par e-mail', todoPt('Code from the email')],
  signIn: ['Sign in', 'Se connecter', todoPt('Sign in')],
  otherAddress: ['Use another email', 'Utiliser une autre adresse e-mail', todoPt('Use another email')],
  newCode: ['Send a new code', 'Envoyer un nouveau code', todoPt('Send a new code')],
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
  tooMany: [
    'Too many attempts. Try again in a few minutes.',
    'Trop de tentatives. Réessayez dans quelques minutes.',
    todoPt('Too many attempts. Try again in a few minutes.'),
  ],
  couldNotSend: [
    'Couldn’t send the code. Try again.',
    'Impossible d’envoyer le code. Réessayez.',
    todoPt('Couldn’t send the code. Try again.'),
  ],
  tuffAccount: ['Use your Tuff account', 'Utilisez votre compte Tuff', todoPt('Use your Tuff account')],
  notIn: [
    (name: string) => `This account isn’t in ${name}.`,
    (name: string) => `Ce compte ne fait pas partie de ${name}.`,
    todoPt((name: string) => `This account isn’t in ${name}.`),
  ],
  providerFailed: [
    'Signing in that way didn’t work here. Use a code from your email instead.',
    'Cette connexion n’a pas fonctionné ici. Utilisez plutôt un code reçu par e-mail.',
    todoPt('Signing in that way didn’t work here. Use a code from your email instead.'),
  ],
  expired: [
    'Your sign-in expired. Sign in again.',
    'Votre connexion a expiré. Reconnectez-vous.',
    todoPt('Your sign-in expired. Sign in again.'),
  ],
  security: ['Sign-in and security', 'Connexion et sécurité', todoPt('Sign-in and security')],
  securityHint: [
    'Your password, two-factor authentication, devices and connected apps are changed on Tuff.',
    'Votre mot de passe, l’authentification à deux facteurs, vos appareils et vos applications connectées se modifient sur Tuff.',
    todoPt('Your password, two-factor authentication, devices and connected apps are changed on Tuff.'),
  ],
  openTuff: ['Open', 'Ouvrir', todoPt('Open')],
})
