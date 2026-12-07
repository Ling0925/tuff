import { say } from '../data/words.js'

/**
 * Taking an invitation on a workspace's own domain — `ui/app/hostJoin.tsx`,
 * No
 * password anywhere: a name and an email, and a code where one is needed.
 */
export const HOST_JOIN = say({
  join: [(where: string) => `Join ${where}`, (where: string) => `Rejoindre ${where}`, (where: string) => `Entrar em ${where}`],
  yourName: ['Your name', 'Votre nom', 'Seu nome'],
  email: ['Email', 'Adresse e-mail', 'E-mail'],
  joinButton: ['Join', 'Rejoindre', 'Entrar'],
  joining: ['Joining…', 'Un instant…', 'Entrando…'],
  enterBoth: ['Enter your name and email.', 'Saisissez votre nom et votre adresse e-mail.', 'Digite seu nome e e-mail.'],
  enterName: ['Enter your name.', 'Saisissez votre nom.', 'Digite seu nome.'],
  sentTo: [
    (email: string) => `We sent a code to ${email}. Enter it to join. It works for ten minutes.`,
    (email: string) => `Nous avons envoyé un code à ${email}. Saisissez-le pour rejoindre l’espace. Il est valable dix minutes.`,
    (email: string) => `Enviamos um código para ${email}. Digite-o para entrar. Ele vale por dez minutos.`,
  ],
  code: ['Code from the email', 'Code reçu par e-mail', 'Código do e-mail'],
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
  otherAddress: ['Use another email', 'Utiliser une autre adresse e-mail', 'Usar outro e-mail'],
  newCode: ['Send a new code', 'Envoyer un nouveau code', 'Enviar um novo código'],
  tooMany: [
    'Too many attempts. Try again in a few minutes.',
    'Trop de tentatives. Réessayez dans quelques minutes.',
    'Muitas tentativas. Tente novamente em alguns minutos.',
  ],
  couldntJoin: [
    'Couldn’t join. Try again.',
    'Impossible de rejoindre l’espace de travail. Réessayez.',
    'Não foi possível entrar. Tente novamente.',
  ],
  confirmFirst: [
    'Confirm your email first. Open the link we sent you, then come back to this invitation.',
    'Confirmez d’abord votre adresse e-mail. Ouvrez le lien que nous vous avons envoyé, puis revenez à cette invitation.',
    'Confirme seu e-mail primeiro. Abra o link que enviamos e volte para este convite.',
  ],
  noLonger: [
    'This invitation is no longer valid. Ask the person who invited you for a new one.',
    'Cette invitation n’est plus valide. Demandez-en une nouvelle à la personne qui vous a invité.',
    'Este convite não é mais válido. Peça um novo a quem convidou você.',
  ],
  sameEmail: [
    'Already use Tuff? Use the same email.',
    'Vous utilisez déjà Tuff ? Utilisez la même adresse e-mail.',
    'Já usa o Tuff? Use o mesmo e-mail.',
  ],
})
