import type { ReactNode } from 'react'
import { one, say } from '../data/words.js'

/** The ways in before the app — `ui/Access.tsx`: the password field, the wait for a link, the link's page, a forgotten password. */
export const ACCESS = say({
  password: ['Password', 'Mot de passe', 'Senha'],
  hidePassword: ['Hide password', 'Masquer le mot de passe', 'Ocultar senha'],
  showPassword: ['Show password', 'Afficher le mot de passe', 'Mostrar senha'],
  longEnough: ['Long enough', 'Assez long', 'Tamanho suficiente'],
  atLeastForNew: [
    'At least 12 characters for a new account',
    'Au moins 12 caractères pour un nouveau compte',
    'Pelo menos 12 caracteres para uma conta nova',
  ],
  atLeast: ['At least 12 characters', 'Au moins 12 caractères', 'Pelo menos 12 caracteres'],
  moreCharacters: [
    (n: number) => `${n} more character${one(n) ? '' : 's'}`,
    (n: number) => `Encore ${n} caractère${one(n) ? '' : 's'}`,
    (n: number) => `Mais ${n} ${one(n) ? 'caractere' : 'caracteres'}`,
  ],

  weSentTo: [
    (email: ReactNode) => <>We sent a link to {email}. Open it to confirm your email and choose a password.</>,
    (email: ReactNode) => (
      <>Nous avons envoyé un lien à {email}. Ouvrez-le pour confirmer votre adresse e-mail et choisir un mot de passe.</>
    ),
    (email: ReactNode) => <>Enviamos um link para {email}. Abra-o para confirmar seu e-mail e escolher uma senha.</>,
  ],
  linkWorks: [
    'The link works for 24 hours. Can’t find it? Check your spam folder, or send another.',
    'Le lien est valable 24 heures. Vous ne le trouvez pas ? Vérifiez vos spams, ou demandez-en un autre.',
    'O link vale por 24 horas. Não encontrou? Confira a pasta de spam ou peça outro.',
  ],
  openInbox: [(name: string) => `Open ${name}`, (name: string) => `Ouvrir ${name}`, (name: string) => `Abrir ${name}`],
  sending: ['Sending…', 'Envoi…', 'Enviando…'],
  sentSendAnotherIn: [
    (s: number) => `Sent. Send another in ${s}s`,
    (s: number) => `Envoyé. Renvoyer dans ${s} s`,
    (s: number) => `Enviado. Reenviar em ${s} s`,
  ],
  sendAnotherIn: [(s: number) => `Send another in ${s}s`, (s: number) => `Renvoyer dans ${s} s`, (s: number) => `Reenviar em ${s} s`],
  sendAnother: ['Send another', 'Renvoyer', 'Reenviar'],
  couldntSend: [
    'Couldn’t send it. Wait a moment and try again.',
    'Impossible de l’envoyer. Patientez un instant et réessayez.',
    'Não foi possível enviar. Aguarde um momento e tente novamente.',
  ],

  confirmingTitle: ['Confirming your email — Tuff', 'Confirmation de votre adresse e-mail — Tuff', 'Confirmando seu e-mail — Tuff'],
  confirming: ['Confirming…', 'Confirmation…', 'Confirmando…'],
  confirmed: ['Email confirmed.', 'Adresse e-mail confirmée.', 'E-mail confirmado.'],
  changed: ['Email changed.', 'Adresse e-mail modifiée.', 'E-mail alterado.'],
  approved: ['Change approved.', 'Modification approuvée.', 'Alteração aprovada.'],
  taken: ['Email not changed.', 'Adresse e-mail non modifiée.', 'E-mail não alterado.'],
  gone: ['This link is no longer valid.', 'Ce lien n’est plus valide.', 'Este link não é mais válido.'],
  failed: ['That didn’t work.', 'Cela n’a pas fonctionné.', 'Não funcionou.'],
  saidConfirmed: [
    'Your email is confirmed. Sign in to continue.',
    'Votre adresse e-mail est confirmée. Connectez-vous pour continuer.',
    'Seu e-mail está confirmado. Entre para continuar.',
  ],
  saidChanged: [
    (email: string) => `From now on, you sign in with ${email}, and emails from Tuff go there.`,
    (email: string) => `Désormais, vous vous connectez avec ${email}, et les e-mails de Tuff y sont envoyés.`,
    (email: string) => `A partir de agora, você entra com ${email}, e os e-mails do Tuff vão para lá.`,
  ],
  saidApproved: [
    (email: string) => `We sent a link to ${email}. Open it to finish the change.`,
    (email: string) => `Nous avons envoyé un lien à ${email}. Ouvrez-le pour terminer la modification.`,
    (email: string) => `Enviamos um link para ${email}. Abra-o para concluir a alteração.`,
  ],
  saidTaken: [
    'That email already belongs to another account.',
    'Cette adresse e-mail appartient déjà à un autre compte.',
    'Esse e-mail já pertence a outra conta.',
  ],
  saidGoneMoving: [
    'It was already used or cancelled, or it’s more than a day old. Ask for a new one in Account.',
    'Il a déjà été utilisé ou annulé, ou date de plus d’un jour. Demandez-en un nouveau dans Compte.',
    'Ele já foi usado ou cancelado, ou tem mais de um dia. Peça um novo em Conta.',
  ],
  saidGone: [
    'It was already used, or it’s more than a day old. Sign up again with the same email to get a new one.',
    'Il a déjà été utilisé, ou date de plus d’un jour. Inscrivez-vous de nouveau avec la même adresse e-mail pour en recevoir un nouveau.',
    'Ele já foi usado ou tem mais de um dia. Cadastre-se de novo com o mesmo e-mail para receber um novo.',
  ],
  saidFailed: [
    'Couldn’t reach Tuff. Check your connection and open the link again.',
    'Impossible de joindre Tuff. Vérifiez votre connexion et rouvrez le lien.',
    'Não foi possível acessar o Tuff. Verifique sua conexão e abra o link de novo.',
  ],
  openTuff: ['Open Tuff', 'Ouvrir Tuff', 'Abrir o Tuff'],
  signIn: ['Sign in', 'Se connecter', 'Entrar'],

  /* A change of address's link, before and after the press, */
  askConfirm: ['Confirm your new email.', 'Confirmez votre nouvelle adresse e-mail.', 'Confirme seu novo e-mail.'],
  saidAskConfirm: [
    (email: string, name: string, now: string) =>
      `${email} will be the email for your Tuff account, ${name} (${now}). You’ll sign in with it from now on.`,
    (email: string, name: string, now: string) =>
      `${email} deviendra l’adresse e-mail de votre compte Tuff, ${name} (${now}). Vous vous connecterez désormais avec elle.`,
    (email: string, name: string, now: string) =>
      `${email} será o e-mail da sua conta do Tuff, ${name} (${now}). A partir de agora, você vai entrar com ele.`,
  ],
  /* An account whose address nobody proved: confirmed from anywhere, and
     whoever was signed in to it is signed out. */
  saidAskConfirmNew: [
    (email: string, name: string, now: string) =>
      `${email} will be the email for the Tuff account ${name} (${now}). After you confirm, everyone signed in to it is signed out, and we’ll send you a link to choose a password.`,
    (email: string, name: string, now: string) =>
      `${email} deviendra l’adresse e-mail du compte Tuff ${name} (${now}). Après votre confirmation, tout le monde sera déconnecté de ce compte, et nous vous enverrons un lien pour choisir un mot de passe.`,
    (email: string, name: string, now: string) =>
      `${email} será o e-mail da conta do Tuff ${name} (${now}). Depois que você confirmar, todos que estiverem conectados a ela serão desconectados, e enviaremos um link para você escolher uma senha.`,
  ],
  saidChangedChoose: [
    (email: string) => `We sent a link to ${email}. Open it to choose a password, then sign in with ${email}.`,
    (email: string) => `Nous avons envoyé un lien à ${email}. Ouvrez-le pour choisir un mot de passe, puis connectez-vous avec ${email}.`,
    (email: string) => `Enviamos um link para ${email}. Abra-o para escolher uma senha e depois entre com ${email}.`,
  ],
  confirm: ['Confirm', 'Confirmer', 'Confirmar'],
  askApprove: ['Approve the new email.', 'Approuvez la nouvelle adresse e-mail.', 'Aprove o novo e-mail.'],
  saidAskApprove: [
    (email: string, name: string, now: string) =>
      `Someone signed in to the Tuff account ${name} (${now}) asked to change its email to ${email}. If you approve, we’ll send a link to that address to finish.`,
    (email: string, name: string, now: string) =>
      `Une personne connectée au compte Tuff ${name} (${now}) a demandé à remplacer son adresse e-mail par ${email}. Si vous approuvez, nous enverrons un lien à cette adresse pour terminer.`,
    (email: string, name: string, now: string) =>
      `Alguém conectado à conta do Tuff ${name} (${now}) pediu para alterar o e-mail dela para ${email}. Se você aprovar, enviaremos um link para esse endereço para concluir.`,
  ],
  approve: ['Approve', 'Approuver', 'Aprovar'],
  approving: ['Approving…', 'Approbation…', 'Aprovando…'],
  signInToConfirm: ['Sign in to confirm.', 'Connectez-vous pour confirmer.', 'Entre para confirmar.'],
  saidSignInToConfirm: [
    (email: string, name: string, now: string) =>
      `This link changes the email of the Tuff account ${name} (${now}) to ${email}. To confirm, sign in to that account.`,
    (email: string, name: string, now: string) =>
      `Ce lien remplace l’adresse e-mail du compte Tuff ${name} (${now}) par ${email}. Pour confirmer, connectez-vous à ce compte.`,
    (email: string, name: string, now: string) =>
      `Este link altera o e-mail da conta do Tuff ${name} (${now}) para ${email}. Para confirmar, entre nessa conta.`,
  ],
  saidOtherAccount: [
    (email: string, name: string, now: string) =>
      `You’re signed in to a different account. This link changes the email of the Tuff account ${name} (${now}) to ${email}. To confirm, sign in to that account.`,
    (email: string, name: string, now: string) =>
      `Vous êtes connecté à un autre compte. Ce lien remplace l’adresse e-mail du compte Tuff ${name} (${now}) par ${email}. Pour confirmer, connectez-vous à ce compte.`,
    (email: string, name: string, now: string) =>
      `Você entrou em outra conta. Este link altera o e-mail da conta do Tuff ${name} (${now}) para ${email}. Para confirmar, entre nessa conta.`,
  ],
  signInToAnother: ['Sign in to another account', 'Se connecter à un autre compte', 'Entrar em outra conta'],
  ignoreIfNotYou: [
    'If you didn’t ask for this change, ignore the email. Nothing will change.',
    'Si vous n’avez pas demandé ce changement, ignorez l’e-mail. Rien ne changera.',
    'Se você não pediu essa alteração, ignore o e-mail. Nada vai mudar.',
  ],

  withGoogle: ['Continue with Google', 'Continuer avec Google', 'Continuar com o Google'],
  withApple: ['Continue with Apple', 'Continuer avec Apple', 'Continuar com a Apple'],
  withGithub: ['Continue with GitHub', 'Continuer avec GitHub', 'Continuar com o GitHub'],
  /* A server's own provider, by its `OIDC_NAME` or "SSO". */
  withOwn: [
    (name: string) => `Continue with ${name}`,
    (name: string) => `Continuer avec ${name}`,
    (name: string) => `Continuar com ${name}`,
  ],
  orWithEmail: ['or with email', 'ou par e-mail', 'ou com e-mail'],
  troubleConflict: [
    'An account with that email already exists, and the provider didn’t confirm it’s yours. Sign in with your password instead.',
    'Un compte existe déjà avec cette adresse e-mail, et le fournisseur n’a pas confirmé qu’il vous appartient. Connectez-vous plutôt avec votre mot de passe.',
    'Já existe uma conta com esse e-mail, e o provedor não confirmou que ela é sua. Entre com sua senha.',
  ],
  troubleGithub: [
    'An account with that email already exists. Sign in the way you usually do.',
    'Un compte existe déjà avec cette adresse e-mail. Connectez-vous comme d’habitude.',
    'Já existe uma conta com esse e-mail. Entre como você costuma entrar.',
  ],
  troubleNoEmail: [
    'Your GitHub account has no verified email. Add one on GitHub, or sign up with your email.',
    'Votre compte GitHub n’a aucune adresse e-mail vérifiée. Ajoutez-en une sur GitHub, ou inscrivez-vous avec votre adresse e-mail.',
    'Sua conta do GitHub não tem um e-mail verificado. Adicione um no GitHub ou cadastre-se com seu e-mail.',
  ],
  troubleUnreachable: [
    (name: string) => `Couldn’t reach ${name}. Try again in a few minutes.`,
    (name: string) => `Impossible de joindre ${name}. Réessayez dans quelques minutes.`,
    (name: string) => `Não foi possível acessar ${name}. Tente novamente em alguns minutos.`,
  ],
  troubleNoAddress: [
    (name: string) => `Your ${name} account has no email address. Ask whoever manages it to add one.`,
    (name: string) => `Votre compte ${name} n’a pas d’adresse e-mail. Demandez à la personne qui le gère d’en ajouter une.`,
    (name: string) => `Sua conta ${name} não tem endereço de e-mail. Peça a quem a gerencia para adicionar um.`,
  ],
  troubleExpired: ['That took too long. Try again.', 'Le délai est dépassé. Réessayez.', 'Demorou demais. Tente novamente.'],
  troubleOff: [
    'This sign-in method isn’t set up.',
    'Ce mode de connexion n’est pas configuré.',
    'Este modo de entrar não está configurado.',
  ],
  troubleFailed: [
    'Couldn’t sign you in. Try again, or sign in with your email.',
    'Impossible de vous connecter. Réessayez, ou connectez-vous avec votre adresse e-mail.',
    'Não foi possível fazer você entrar. Tente novamente ou entre com seu e-mail.',
  ],
  closedTitle: ['Sign-up is closed.', 'Les inscriptions sont fermées.', 'O cadastro está fechado.'],
  troubleClosed: [
    'Sign-up is closed on this server. Ask someone here for an invitation.',
    'Les inscriptions sont fermées sur ce serveur. Demandez une invitation à quelqu’un qui l’utilise.',
    'O cadastro está fechado neste servidor. Peça um convite a alguém daqui.',
  ],
  /* A link handed over by hand, followed with a provider's account at
     another address. */
  troubleElsewhere: [
    'This invitation is for a different email address. Continue with the account for that address, or sign up with it below.',
    'Cette invitation est destinée à une autre adresse e-mail. Continuez avec le compte de cette adresse, ou inscrivez-vous avec elle ci-dessous.',
    'Este convite é para outro endereço de e-mail. Continue com a conta desse endereço ou cadastre-se com ele abaixo.',
  ],

  forgotTitle: ['Forgot your password — Tuff', 'Mot de passe oublié — Tuff', 'Esqueceu a senha — Tuff'],
  forgot: ['Forgot your password?', 'Mot de passe oublié ?', 'Esqueceu a senha?'],
  forgotSent: [
    (email: string) => `If there’s an account for ${email}, we sent a link to set a new password. It works for an hour.`,
    (email: string) =>
      `Si un compte existe pour ${email}, nous avons envoyé un lien pour définir un nouveau mot de passe. Il est valable une heure.`,
    (email: string) => `Se houver uma conta para ${email}, enviamos um link para definir uma nova senha. Ele vale por uma hora.`,
  ],
  forgotAsk: [
    'Enter your email and we’ll send you a link to set a new password.',
    'Saisissez votre adresse e-mail et nous vous enverrons un lien pour définir un nouveau mot de passe.',
    'Digite seu e-mail e enviaremos um link para definir uma nova senha.',
  ],
  email: ['Email', 'Adresse e-mail', 'E-mail'],
  sendLink: ['Send link', 'Envoyer le lien', 'Enviar link'],
  /* Your own server with no mail set up. */
  forgotNoMail: [
    'This server can’t send email yet, so it can’t send you a link to reset your password. Ask the server’s owner to set up email in Server settings.',
    'Ce serveur ne peut pas encore envoyer d’e-mails, donc il ne peut pas vous envoyer de lien pour réinitialiser votre mot de passe. Demandez au propriétaire du serveur de configurer l’envoi d’e-mails dans les paramètres du serveur.',
    'Este servidor ainda não consegue enviar e-mails, então não pode enviar um link para redefinir sua senha. Peça ao proprietário do servidor para configurar o envio de e-mails nas configurações do servidor.',
  ],
  unconfirmedTitle: ['Your email isn’t confirmed.', 'Votre adresse e-mail n’est pas confirmée.', 'Seu e-mail não está confirmado.'],
  unconfirmedNoMail: [
    'This server can’t send email yet, so it can’t send you the link to confirm it. Ask the server’s owner to set up email, or to invite you again.',
    'Ce serveur ne peut pas encore envoyer d’e-mails, donc il ne peut pas vous envoyer le lien pour la confirmer. Demandez au propriétaire du serveur de configurer l’envoi d’e-mails, ou de vous inviter à nouveau.',
    'Este servidor ainda não consegue enviar e-mails, então não pode enviar o link para confirmá-lo. Peça ao proprietário do servidor para configurar o envio de e-mails ou para convidar você de novo.',
  ],
  backToSignIn: ['Back to sign in', 'Retour à la connexion', 'Voltar para o login'],

  resetTitle: ['Set a new password — Tuff', 'Nouveau mot de passe — Tuff', 'Definir uma nova senha — Tuff'],
  reset: ['Set a new password.', 'Définissez un nouveau mot de passe.', 'Defina uma nova senha.'],
  resetDone: [
    'Password changed. Every device that was signed in with the old password has been signed out.',
    'Mot de passe modifié. Tous les appareils connectés avec l’ancien mot de passe ont été déconnectés.',
    'Senha alterada. Todos os dispositivos que estavam conectados com a senha antiga foram desconectados.',
  ],
  resetGone: [
    (askAgain: ReactNode) => <>This link was already used or has expired. {askAgain}.</>,
    (askAgain: ReactNode) => <>Ce lien a déjà été utilisé ou a expiré. {askAgain}.</>,
    (askAgain: ReactNode) => <>Este link já foi usado ou expirou. {askAgain}.</>,
  ],
  askNew: ['Ask for a new one', 'Demandez-en un nouveau', 'Peça um novo'],
  newPassword: ['New password', 'Nouveau mot de passe', 'Nova senha'],
  couldntSet: [
    'Couldn’t set the password. Try again.',
    'Impossible de définir le mot de passe. Réessayez.',
    'Não foi possível definir a senha. Tente novamente.',
  ],
  setPassword: ['Set password', 'Définir le mot de passe', 'Definir senha'],

  /* The first password, chosen from the sign-up letter — or from an old
     confirmation link, which took the one the account held. */
  chooseTitle: ['Choose a password — Tuff', 'Choisir un mot de passe — Tuff', 'Escolha uma senha — Tuff'],
  choose: ['Choose a password.', 'Choisissez un mot de passe.', 'Escolha uma senha.'],
  saidChoose: [
    'Choose a password to finish signing up. You’ll use it with your email to sign in.',
    'Choisissez un mot de passe pour terminer votre inscription. Vous l’utiliserez avec votre adresse e-mail pour vous connecter.',
    'Escolha uma senha para concluir o cadastro. Você vai usá-la com seu e-mail para entrar.',
  ],
  chooseDone: [
    'Password set. Sign in to continue.',
    'Mot de passe défini. Connectez-vous pour continuer.',
    'Senha definida. Entre para continuar.',
  ],
})
