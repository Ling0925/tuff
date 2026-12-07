import type { ReactNode } from 'react'
import { one, say, todoPt } from '../data/words.js'

/** The ways in before the app — `ui/Access.tsx`: the password field, the wait for a link, the link's page, a forgotten password. */
export const ACCESS = say({
  password: ['Password', 'Mot de passe', todoPt('Password')],
  hidePassword: ['Hide password', 'Masquer le mot de passe', todoPt('Hide password')],
  showPassword: ['Show password', 'Afficher le mot de passe', todoPt('Show password')],
  longEnough: ['Long enough', 'Assez long', todoPt('Long enough')],
  atLeastForNew: [
    'At least 12 characters for a new account',
    'Au moins 12 caractères pour un nouveau compte',
    todoPt('At least 12 characters for a new account'),
  ],
  atLeast: ['At least 12 characters', 'Au moins 12 caractères', todoPt('At least 12 characters')],
  moreCharacters: [
    (n: number) => `${n} more character${one(n) ? '' : 's'}`,
    (n: number) => `Encore ${n} caractère${one(n) ? '' : 's'}`,
    todoPt((n: number) => `${n} more character${one(n) ? '' : 's'}`),
  ],

  weSentTo: [
    (email: ReactNode) => <>We sent a link to {email}. Open it to confirm your email and choose a password.</>,
    (email: ReactNode) => (
      <>Nous avons envoyé un lien à {email}. Ouvrez-le pour confirmer votre adresse e-mail et choisir un mot de passe.</>
    ),
    todoPt((email: ReactNode) => <>We sent a link to {email}. Open it to confirm your email and choose a password.</>),
  ],
  linkWorks: [
    'The link works for 24 hours. Can’t find it? Check your spam folder, or send another.',
    'Le lien est valable 24 heures. Vous ne le trouvez pas ? Vérifiez vos spams, ou demandez-en un autre.',
    todoPt('The link works for 24 hours. Can’t find it? Check your spam folder, or send another.'),
  ],
  openInbox: [(name: string) => `Open ${name}`, (name: string) => `Ouvrir ${name}`, todoPt((name: string) => `Open ${name}`)],
  sending: ['Sending…', 'Envoi…', todoPt('Sending…')],
  sentSendAnotherIn: [
    (s: number) => `Sent. Send another in ${s}s`,
    (s: number) => `Envoyé. Renvoyer dans ${s} s`,
    todoPt((s: number) => `Sent. Send another in ${s}s`),
  ],
  sendAnotherIn: [
    (s: number) => `Send another in ${s}s`,
    (s: number) => `Renvoyer dans ${s} s`,
    todoPt((s: number) => `Send another in ${s}s`),
  ],
  sendAnother: ['Send another', 'Renvoyer', todoPt('Send another')],
  couldntSend: [
    'Couldn’t send it. Wait a moment and try again.',
    'Impossible de l’envoyer. Patientez un instant et réessayez.',
    todoPt('Couldn’t send it. Wait a moment and try again.'),
  ],

  confirmingTitle: ['Confirming your email — Tuff', 'Confirmation de votre adresse e-mail — Tuff', todoPt('Confirming your email — Tuff')],
  confirming: ['Confirming…', 'Confirmation…', todoPt('Confirming…')],
  confirmed: ['Email confirmed.', 'Adresse e-mail confirmée.', todoPt('Email confirmed.')],
  changed: ['Email changed.', 'Adresse e-mail modifiée.', todoPt('Email changed.')],
  approved: ['Change approved.', 'Modification approuvée.', todoPt('Change approved.')],
  taken: ['Email not changed.', 'Adresse e-mail non modifiée.', todoPt('Email not changed.')],
  gone: ['This link is no longer valid.', 'Ce lien n’est plus valide.', todoPt('This link is no longer valid.')],
  failed: ['That didn’t work.', 'Cela n’a pas fonctionné.', todoPt('That didn’t work.')],
  saidConfirmed: [
    'Your email is confirmed. Sign in to continue.',
    'Votre adresse e-mail est confirmée. Connectez-vous pour continuer.',
    todoPt('Your email is confirmed. Sign in to continue.'),
  ],
  saidChanged: [
    (email: string) => `From now on, you sign in with ${email}, and emails from Tuff go there.`,
    (email: string) => `Désormais, vous vous connectez avec ${email}, et les e-mails de Tuff y sont envoyés.`,
    todoPt((email: string) => `From now on, you sign in with ${email}, and emails from Tuff go there.`),
  ],
  saidApproved: [
    (email: string) => `We sent a link to ${email}. Open it to finish the change.`,
    (email: string) => `Nous avons envoyé un lien à ${email}. Ouvrez-le pour terminer la modification.`,
    todoPt((email: string) => `We sent a link to ${email}. Open it to finish the change.`),
  ],
  saidTaken: [
    'That email already belongs to another account.',
    'Cette adresse e-mail appartient déjà à un autre compte.',
    todoPt('That email already belongs to another account.'),
  ],
  saidGoneMoving: [
    'It was already used or cancelled, or it’s more than a day old. Ask for a new one in Account.',
    'Il a déjà été utilisé ou annulé, ou date de plus d’un jour. Demandez-en un nouveau dans Compte.',
    todoPt('It was already used or cancelled, or it’s more than a day old. Ask for a new one in Account.'),
  ],
  saidGone: [
    'It was already used, or it’s more than a day old. Sign up again with the same email to get a new one.',
    'Il a déjà été utilisé, ou date de plus d’un jour. Inscrivez-vous de nouveau avec la même adresse e-mail pour en recevoir un nouveau.',
    todoPt('It was already used, or it’s more than a day old. Sign up again with the same email to get a new one.'),
  ],
  saidFailed: [
    'Couldn’t reach Tuff. Check your connection and open the link again.',
    'Impossible de joindre Tuff. Vérifiez votre connexion et rouvrez le lien.',
    todoPt('Couldn’t reach Tuff. Check your connection and open the link again.'),
  ],
  openTuff: ['Open Tuff', 'Ouvrir Tuff', todoPt('Open Tuff')],
  signIn: ['Sign in', 'Se connecter', todoPt('Sign in')],

  /* A change of address's link, before and after the press, */
  askConfirm: ['Confirm your new email.', 'Confirmez votre nouvelle adresse e-mail.', todoPt('Confirm your new email.')],
  saidAskConfirm: [
    (email: string, name: string, now: string) =>
      `${email} will be the email for your Tuff account, ${name} (${now}). You’ll sign in with it from now on.`,
    (email: string, name: string, now: string) =>
      `${email} deviendra l’adresse e-mail de votre compte Tuff, ${name} (${now}). Vous vous connecterez désormais avec elle.`,
    todoPt(
      (email: string, name: string, now: string) =>
        `${email} will be the email for your Tuff account, ${name} (${now}). You’ll sign in with it from now on.`,
    ),
  ],
  /* An account whose address nobody proved: confirmed from anywhere, and
     whoever was signed in to it is signed out. */
  saidAskConfirmNew: [
    (email: string, name: string, now: string) =>
      `${email} will be the email for the Tuff account ${name} (${now}). After you confirm, everyone signed in to it is signed out, and we’ll send you a link to choose a password.`,
    (email: string, name: string, now: string) =>
      `${email} deviendra l’adresse e-mail du compte Tuff ${name} (${now}). Après votre confirmation, tout le monde sera déconnecté de ce compte, et nous vous enverrons un lien pour choisir un mot de passe.`,
    todoPt(
      (email: string, name: string, now: string) =>
        `${email} will be the email for the Tuff account ${name} (${now}). After you confirm, everyone signed in to it is signed out, and we’ll send you a link to choose a password.`,
    ),
  ],
  saidChangedChoose: [
    (email: string) => `We sent a link to ${email}. Open it to choose a password, then sign in with ${email}.`,
    (email: string) => `Nous avons envoyé un lien à ${email}. Ouvrez-le pour choisir un mot de passe, puis connectez-vous avec ${email}.`,
    todoPt((email: string) => `We sent a link to ${email}. Open it to choose a password, then sign in with ${email}.`),
  ],
  confirm: ['Confirm', 'Confirmer', todoPt('Confirm')],
  askApprove: ['Approve the new email.', 'Approuvez la nouvelle adresse e-mail.', todoPt('Approve the new email.')],
  saidAskApprove: [
    (email: string, name: string, now: string) =>
      `Someone signed in to the Tuff account ${name} (${now}) asked to change its email to ${email}. If you approve, we’ll send a link to that address to finish.`,
    (email: string, name: string, now: string) =>
      `Une personne connectée au compte Tuff ${name} (${now}) a demandé à remplacer son adresse e-mail par ${email}. Si vous approuvez, nous enverrons un lien à cette adresse pour terminer.`,
    todoPt(
      (email: string, name: string, now: string) =>
        `Someone signed in to the Tuff account ${name} (${now}) asked to change its email to ${email}. If you approve, we’ll send a link to that address to finish.`,
    ),
  ],
  approve: ['Approve', 'Approuver', todoPt('Approve')],
  approving: ['Approving…', 'Approbation…', todoPt('Approving…')],
  signInToConfirm: ['Sign in to confirm.', 'Connectez-vous pour confirmer.', todoPt('Sign in to confirm.')],
  saidSignInToConfirm: [
    (email: string, name: string, now: string) =>
      `This link changes the email of the Tuff account ${name} (${now}) to ${email}. To confirm, sign in to that account.`,
    (email: string, name: string, now: string) =>
      `Ce lien remplace l’adresse e-mail du compte Tuff ${name} (${now}) par ${email}. Pour confirmer, connectez-vous à ce compte.`,
    todoPt(
      (email: string, name: string, now: string) =>
        `This link changes the email of the Tuff account ${name} (${now}) to ${email}. To confirm, sign in to that account.`,
    ),
  ],
  saidOtherAccount: [
    (email: string, name: string, now: string) =>
      `You’re signed in to a different account. This link changes the email of the Tuff account ${name} (${now}) to ${email}. To confirm, sign in to that account.`,
    (email: string, name: string, now: string) =>
      `Vous êtes connecté à un autre compte. Ce lien remplace l’adresse e-mail du compte Tuff ${name} (${now}) par ${email}. Pour confirmer, connectez-vous à ce compte.`,
    todoPt(
      (email: string, name: string, now: string) =>
        `You’re signed in to a different account. This link changes the email of the Tuff account ${name} (${now}) to ${email}. To confirm, sign in to that account.`,
    ),
  ],
  signInToAnother: ['Sign in to another account', 'Se connecter à un autre compte', todoPt('Sign in to another account')],
  ignoreIfNotYou: [
    'If you didn’t ask for this change, ignore the email. Nothing will change.',
    'Si vous n’avez pas demandé ce changement, ignorez l’e-mail. Rien ne changera.',
    todoPt('If you didn’t ask for this change, ignore the email. Nothing will change.'),
  ],

  withGoogle: ['Continue with Google', 'Continuer avec Google', todoPt('Continue with Google')],
  withApple: ['Continue with Apple', 'Continuer avec Apple', todoPt('Continue with Apple')],
  withGithub: ['Continue with GitHub', 'Continuer avec GitHub', todoPt('Continue with GitHub')],
  /* A server's own provider, by its `OIDC_NAME` or "SSO". */
  withOwn: [
    (name: string) => `Continue with ${name}`,
    (name: string) => `Continuer avec ${name}`,
    todoPt((name: string) => `Continue with ${name}`),
  ],
  orWithEmail: ['or with email', 'ou par e-mail', todoPt('or with email')],
  troubleConflict: [
    'An account with that email already exists, and the provider didn’t confirm it’s yours. Sign in with your password instead.',
    'Un compte existe déjà avec cette adresse e-mail, et le fournisseur n’a pas confirmé qu’il vous appartient. Connectez-vous plutôt avec votre mot de passe.',
    todoPt('An account with that email already exists, and the provider didn’t confirm it’s yours. Sign in with your password instead.'),
  ],
  troubleGithub: [
    'An account with that email already exists. Sign in the way you usually do.',
    'Un compte existe déjà avec cette adresse e-mail. Connectez-vous comme d’habitude.',
    todoPt('An account with that email already exists. Sign in the way you usually do.'),
  ],
  troubleNoEmail: [
    'Your GitHub account has no verified email. Add one on GitHub, or sign up with your email.',
    'Votre compte GitHub n’a aucune adresse e-mail vérifiée. Ajoutez-en une sur GitHub, ou inscrivez-vous avec votre adresse e-mail.',
    todoPt('Your GitHub account has no verified email. Add one on GitHub, or sign up with your email.'),
  ],
  troubleUnreachable: [
    (name: string) => `Couldn’t reach ${name}. Try again in a few minutes.`,
    (name: string) => `Impossible de joindre ${name}. Réessayez dans quelques minutes.`,
    todoPt((name: string) => `Couldn’t reach ${name}. Try again in a few minutes.`),
  ],
  troubleNoAddress: [
    (name: string) => `Your ${name} account has no email address. Ask whoever manages it to add one.`,
    (name: string) => `Votre compte ${name} n’a pas d’adresse e-mail. Demandez à la personne qui le gère d’en ajouter une.`,
    todoPt((name: string) => `Your ${name} account has no email address. Ask whoever manages it to add one.`),
  ],
  troubleExpired: ['That took too long. Try again.', 'Le délai est dépassé. Réessayez.', todoPt('That took too long. Try again.')],
  troubleOff: [
    'This sign-in method isn’t set up.',
    'Ce mode de connexion n’est pas configuré.',
    todoPt('This sign-in method isn’t set up.'),
  ],
  troubleFailed: [
    'Couldn’t sign you in. Try again, or sign in with your email.',
    'Impossible de vous connecter. Réessayez, ou connectez-vous avec votre adresse e-mail.',
    todoPt('Couldn’t sign you in. Try again, or sign in with your email.'),
  ],
  closedTitle: ['Sign-up is closed.', 'Les inscriptions sont fermées.', todoPt('Sign-up is closed.')],
  troubleClosed: [
    'Sign-up is closed on this server. Ask someone here for an invitation.',
    'Les inscriptions sont fermées sur ce serveur. Demandez une invitation à quelqu’un qui l’utilise.',
    todoPt('Sign-up is closed on this server. Ask someone here for an invitation.'),
  ],
  /* A link handed over by hand, followed with a provider's account at
     another address. */
  troubleElsewhere: [
    'This invitation is for a different email address. Continue with the account for that address, or sign up with it below.',
    'Cette invitation est destinée à une autre adresse e-mail. Continuez avec le compte de cette adresse, ou inscrivez-vous avec elle ci-dessous.',
    todoPt('This invitation is for a different email address. Continue with the account for that address, or sign up with it below.'),
  ],

  forgotTitle: ['Forgot your password — Tuff', 'Mot de passe oublié — Tuff', todoPt('Forgot your password — Tuff')],
  forgot: ['Forgot your password?', 'Mot de passe oublié ?', todoPt('Forgot your password?')],
  forgotSent: [
    (email: string) => `If there’s an account for ${email}, we sent a link to set a new password. It works for an hour.`,
    (email: string) =>
      `Si un compte existe pour ${email}, nous avons envoyé un lien pour définir un nouveau mot de passe. Il est valable une heure.`,
    todoPt((email: string) => `If there’s an account for ${email}, we sent a link to set a new password. It works for an hour.`),
  ],
  forgotAsk: [
    'Enter your email and we’ll send you a link to set a new password.',
    'Saisissez votre adresse e-mail et nous vous enverrons un lien pour définir un nouveau mot de passe.',
    todoPt('Enter your email and we’ll send you a link to set a new password.'),
  ],
  email: ['Email', 'Adresse e-mail', todoPt('Email')],
  sendLink: ['Send link', 'Envoyer le lien', todoPt('Send link')],
  /* Your own server with no mail set up. */
  forgotNoMail: [
    'This server can’t send email yet, so it can’t send you a link to reset your password. Ask the server’s owner to set up email in Server settings.',
    'Ce serveur ne peut pas encore envoyer d’e-mails, donc il ne peut pas vous envoyer de lien pour réinitialiser votre mot de passe. Demandez au propriétaire du serveur de configurer l’envoi d’e-mails dans les paramètres du serveur.',
    todoPt(
      'This server can’t send email yet, so it can’t send you a link to reset your password. Ask the server’s owner to set up email in Server settings.',
    ),
  ],
  unconfirmedTitle: ['Your email isn’t confirmed.', 'Votre adresse e-mail n’est pas confirmée.', todoPt('Your email isn’t confirmed.')],
  unconfirmedNoMail: [
    'This server can’t send email yet, so it can’t send you the link to confirm it. Ask the server’s owner to set up email, or to invite you again.',
    'Ce serveur ne peut pas encore envoyer d’e-mails, donc il ne peut pas vous envoyer le lien pour la confirmer. Demandez au propriétaire du serveur de configurer l’envoi d’e-mails, ou de vous inviter à nouveau.',
    todoPt(
      'This server can’t send email yet, so it can’t send you the link to confirm it. Ask the server’s owner to set up email, or to invite you again.',
    ),
  ],
  backToSignIn: ['Back to sign in', 'Retour à la connexion', todoPt('Back to sign in')],

  resetTitle: ['Set a new password — Tuff', 'Nouveau mot de passe — Tuff', todoPt('Set a new password — Tuff')],
  reset: ['Set a new password.', 'Définissez un nouveau mot de passe.', todoPt('Set a new password.')],
  resetDone: [
    'Password changed. Every device that was signed in with the old password has been signed out.',
    'Mot de passe modifié. Tous les appareils connectés avec l’ancien mot de passe ont été déconnectés.',
    todoPt('Password changed. Every device that was signed in with the old password has been signed out.'),
  ],
  resetGone: [
    (askAgain: ReactNode) => <>This link was already used or has expired. {askAgain}.</>,
    (askAgain: ReactNode) => <>Ce lien a déjà été utilisé ou a expiré. {askAgain}.</>,
    todoPt((askAgain: ReactNode) => <>This link was already used or has expired. {askAgain}.</>),
  ],
  askNew: ['Ask for a new one', 'Demandez-en un nouveau', todoPt('Ask for a new one')],
  newPassword: ['New password', 'Nouveau mot de passe', todoPt('New password')],
  couldntSet: [
    'Couldn’t set the password. Try again.',
    'Impossible de définir le mot de passe. Réessayez.',
    todoPt('Couldn’t set the password. Try again.'),
  ],
  setPassword: ['Set password', 'Définir le mot de passe', todoPt('Set password')],

  /* The first password, chosen from the sign-up letter — or from an old
     confirmation link, which took the one the account held. */
  chooseTitle: ['Choose a password — Tuff', 'Choisir un mot de passe — Tuff', todoPt('Choose a password — Tuff')],
  choose: ['Choose a password.', 'Choisissez un mot de passe.', todoPt('Choose a password.')],
  saidChoose: [
    'Choose a password to finish signing up. You’ll use it with your email to sign in.',
    'Choisissez un mot de passe pour terminer votre inscription. Vous l’utiliserez avec votre adresse e-mail pour vous connecter.',
    todoPt('Choose a password to finish signing up. You’ll use it with your email to sign in.'),
  ],
  chooseDone: [
    'Password set. Sign in to continue.',
    'Mot de passe défini. Connectez-vous pour continuer.',
    todoPt('Password set. Sign in to continue.'),
  ],
})
