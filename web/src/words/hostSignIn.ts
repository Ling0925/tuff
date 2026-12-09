import { say } from '../data/words.js'

/** Signing in on a workspace's own domain — `ui/app/hostSignIn.tsx`. */
export const HOST_SIGN_IN = say({
  signInTo: [(name: string) => `Sign in to ${name}`, (name: string) => `Connectez-vous à ${name}`, (name: string) => `Entrar em ${name}`],
  email: ['Email', 'E-mail', 'E-mail'],
  sendCode: ['Email me a code', 'M’envoyer un code par e-mail', 'Enviar um código por e-mail'],
  sentTo: [
    (email: string) => `We sent a code to ${email}. It works for ten minutes.`,
    (email: string) => `Nous avons envoyé un code à ${email}. Il est valable dix minutes.`,
    (email: string) => `Enviamos um código para ${email}. Ele vale por dez minutos.`,
  ],
  noCode: [
    'No email? Check the address, or ask the person who invited you to add it.',
    'Pas d’e-mail ? Vérifiez l’adresse, ou demandez à la personne qui vous a invité de l’ajouter.',
    'Não recebeu o e-mail? Confira o endereço ou peça a quem convidou você para adicioná-lo.',
  ],
  code: ['Code from the email', 'Code reçu par e-mail', 'Código do e-mail'],
  signIn: ['Sign in', 'Se connecter', 'Entrar'],
  otherAddress: ['Use another email', 'Utiliser une autre adresse e-mail', 'Usar outro e-mail'],
  newCode: ['Send a new code', 'Envoyer un nouveau code', 'Enviar um novo código'],
  appCode: [
    'Code from your app, or a recovery code',
    'Code de votre application, ou code de secours',
    'Código do seu app ou um código de backup',
  ],
  wrongCode: [
    'That code didn’t work. Check it, or ask for a new one.',
    'Ce code n’a pas fonctionné. Vérifiez-le, ou demandez-en un nouveau.',
    'Esse código não funcionou. Confira ou peça um novo.',
  ],
  tooMany: [
    'Too many attempts. Try again in a few minutes.',
    'Trop de tentatives. Réessayez dans quelques minutes.',
    'Muitas tentativas. Tente novamente em alguns minutos.',
  ],
  couldNotSend: [
    'Couldn’t send the code. Try again.',
    'Impossible d’envoyer le code. Réessayez.',
    'Não foi possível enviar o código. Tente novamente.',
  ],
  tuffAccount: ['Use your Tuff account', 'Utilisez votre compte Tuff', 'Use sua conta do Tuff'],
  notIn: [
    (name: string) => `This account isn’t in ${name}.`,
    (name: string) => `Ce compte ne fait pas partie de ${name}.`,
    (name: string) => `Esta conta não faz parte de ${name}.`,
  ],
  providerFailed: [
    'Signing in that way didn’t work here. Use a code from your email instead.',
    'Cette connexion n’a pas fonctionné ici. Utilisez plutôt un code reçu par e-mail.',
    'Esse modo de entrar não funcionou aqui. Use um código enviado para o seu e-mail.',
  ],
  expired: ['Your sign-in expired. Sign in again.', 'Votre connexion a expiré. Reconnectez-vous.', 'Sua sessão expirou. Entre de novo.'],
  security: ['Sign-in and security', 'Connexion et sécurité', 'Acesso e segurança'],
  securityHint: [
    'Your password, two-factor authentication, devices and connected apps are changed on Tuff.',
    'Votre mot de passe, l’authentification à deux facteurs, vos appareils et vos applications connectées se modifient sur Tuff.',
    'Sua senha, a autenticação de dois fatores, os dispositivos e os apps conectados são alterados no Tuff.',
  ],
  openTuff: ['Open', 'Ouvrir', 'Abrir'],
})
