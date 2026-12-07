import type { ReactNode } from 'react'
import { say } from '../data/words.js'

/** Signing up — `ui/SignUp.tsx`. */
export const SIGN_UP = say({
  docTitle: ['Get started — Tuff', 'Commencer — Tuff', 'Comece agora — Tuff'],
  tooMany: [
    'Too many attempts. Wait a few minutes and try again.',
    'Trop de tentatives. Patientez quelques minutes et réessayez.',
    'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
  ],
  couldntCreate: [
    'Couldn’t create your account. Check the fields and try again.',
    'Impossible de créer votre compte. Vérifiez les champs et réessayez.',
    'Não foi possível criar sua conta. Confira os campos e tente novamente.',
  ],
  couldntReach: [
    'Couldn’t reach Tuff. Check your connection and try again.',
    'Impossible de joindre Tuff. Vérifiez votre connexion et réessayez.',
    'Não foi possível acessar o Tuff. Verifique sua conexão e tente novamente.',
  ],
  checkEmail: ['Check your email.', 'Consultez vos e-mails.', 'Confira seu e-mail.'],
  differentEmail: ['Use a different email', 'Utiliser une autre adresse e-mail', 'Usar outro e-mail'],
  start: ['Start a workspace.', 'Créez un espace de travail.', 'Crie um espaço de trabalho.'],
  yourName: ['Your name', 'Votre nom', 'Seu nome'],
  email: ['Email', 'Adresse e-mail', 'E-mail'],
  notAnEmail: [
    'That doesn’t look like an email address.',
    'Cette adresse e-mail ne semble pas valide.',
    'Isso não parece um endereço de e-mail.',
  ],
  creating: ['Sending…', 'Envoi…', 'Enviando…'],
  create: ['Continue', 'Continuer', 'Continuar'],
  accept: [
    (terms: ReactNode, privacy: ReactNode) => (
      <>
        We’ll email you a link to confirm your email and choose a password. By continuing, you accept the {terms} and the {privacy}.
      </>
    ),
    (terms: ReactNode, privacy: ReactNode) => (
      <>
        Nous vous enverrons un lien pour confirmer votre adresse e-mail et choisir un mot de passe. En continuant, vous acceptez les {terms}{' '}
        et la {privacy}.
      </>
    ),
    (terms: ReactNode, privacy: ReactNode) => (
      <>
        Vamos enviar um link por e-mail para você confirmar seu endereço e escolher uma senha. Ao continuar, você aceita os {terms} e a{' '}
        {privacy}.
      </>
    ),
  ],
  terms: ['terms', 'conditions d’utilisation', 'termos de uso'],
  privacy: ['privacy policy', 'politique de confidentialité', 'política de privacidade'],
  haveAccount: ['Already have an account?', 'Vous avez déjà un compte ?', 'Já tem uma conta?'],
  signIn: ['Sign in', 'Se connecter', 'Entrar'],
  /* A server of one's own with no mail set up. */
  noMailTitle: ['Email isn’t set up.', 'L’envoi d’e-mails n’est pas configuré.', 'O envio de e-mails não está configurado.'],
  noMail: [
    'This server can’t send email yet, so it can’t send the link you need to sign up. Ask someone here to invite you.',
    'Ce serveur ne peut pas encore envoyer d’e-mails, donc il ne peut pas vous envoyer le lien nécessaire pour vous inscrire. Demandez à quelqu’un qui l’utilise de vous inviter.',
    'Este servidor ainda não consegue enviar e-mails, então não pode enviar o link de que você precisa para se cadastrar. Peça a alguém daqui para convidar você.',
  ],
  /* A server of one's own with sign-up closed. */
  closedTitle: ['Sign-up is closed.', 'Les inscriptions sont fermées.', 'O cadastro está fechado.'],
  closed: [
    'This server only lets people in by invitation. Ask someone here to invite you.',
    'Ce serveur n’accepte de nouvelles personnes que sur invitation. Demandez à quelqu’un qui l’utilise de vous inviter.',
    'Este servidor só aceita pessoas por convite. Peça a alguém daqui para convidar você.',
  ],
})
