import { say } from '../data/words.js'

/** Your own server's first opening — `ui/Setup.tsx`. */
export const SETUP = say({
  docTitle: ['Set up Tuff', 'Configurer Tuff', 'Configurar o Tuff'],
  step: [(n: number) => `Step ${n} of 2`, (n: number) => `Étape ${n} sur 2`, (n: number) => `Etapa ${n} de 2`],

  mailTitle: ['Set up email.', 'Configurez l’envoi d’e-mails.', 'Configure o envio de e-mails.'],
  mailIntro: [
    'Tuff sends invitations, notifications and password reset links by email.',
    'Tuff envoie les invitations, les notifications et les liens de réinitialisation de mot de passe par e-mail.',
    'O Tuff envia convites, notificações e links de redefinição de senha por e-mail.',
  ],
  testTo: ['Send a test email to', 'Envoyer un e-mail de test à', 'Enviar um e-mail de teste para'],
  test: ['Send a test email', 'Envoyer un e-mail de test', 'Enviar um e-mail de teste'],
  testing: ['Sending…', 'Envoi…', 'Enviando…'],
  testSent: ['Sent. Check that inbox.', 'Envoyé. Consultez cette boîte de réception.', 'Enviado. Confira essa caixa de entrada.'],
  testFailed: [
    'Couldn’t send it. Check the settings and try again.',
    'Impossible de l’envoyer. Vérifiez les paramètres et réessayez.',
    'Não foi possível enviar. Confira as configurações e tente novamente.',
  ],
  continue: ['Continue', 'Continuer', 'Continuar'],
  skip: ['Skip for now', 'Ignorer pour l’instant', 'Pular por enquanto'],

  skipTitle: ['Continue without email?', 'Continuer sans e-mails\u00a0?', 'Continuar sem e-mail?'],
  skipWont: [
    'Without email, Tuff can’t send invitations, notifications or password reset links.',
    'Sans e-mails, Tuff ne peut pas envoyer d’invitations, de notifications ni de liens de réinitialisation de mot de passe.',
    'Sem e-mail, o Tuff não consegue enviar convites, notificações nem links de redefinição de senha.',
  ],
  skipWill: [
    'You can still invite people: Tuff shows you a link to send them yourself.',
    'Vous pouvez quand même inviter des personnes\u00a0: Tuff vous donne un lien à leur envoyer vous-même.',
    'Você ainda pode convidar pessoas: o Tuff mostra um link para você mesmo enviar.',
  ],
  skipLater: [
    'You can set up email later in Server settings.',
    'Vous pourrez configurer l’envoi d’e-mails plus tard dans les paramètres du serveur.',
    'Você pode configurar o envio de e-mails depois, nas configurações do servidor.',
  ],
  skipGo: ['Continue without email', 'Continuer sans e-mails', 'Continuar sem e-mail'],
  back: ['Back', 'Retour', 'Voltar'],

  ownerTitle: ['Create your account.', 'Créez votre compte.', 'Crie sua conta.'],
  ownerIntro: [
    'You’ll be the owner of this server. You can add other owners later.',
    'Vous serez le propriétaire de ce serveur. Vous pourrez ajouter d’autres propriétaires plus tard.',
    'Você será o proprietário deste servidor. Pode adicionar outros proprietários depois.',
  ],
  name: ['Your name', 'Votre nom', 'Seu nome'],
  email: ['Email', 'Adresse e-mail', 'E-mail'],
  ownerEmailFixed: [
    'This server is set up for this email.',
    'Ce serveur est configuré pour cette adresse e-mail.',
    'Este servidor está configurado para este e-mail.',
  ],
  create: ['Create account', 'Créer le compte', 'Criar conta'],
  creating: ['Creating…', 'Création…', 'Criando…'],

  badLinkTitle: ['This link doesn’t work.', 'Ce lien ne fonctionne pas.', 'Este link não funciona.'],
  badLink: [
    'Use the setup link from the server’s log or from setup.sh.',
    'Utilisez le lien de configuration du journal du serveur ou de setup.sh.',
    'Use o link de configuração do log do servidor ou do setup.sh.',
  ],
  doneTitle: ['This server is set up.', 'Ce serveur est configuré.', 'Este servidor já está configurado.'],
  done: [
    'It already has an owner. Sign in to continue.',
    'Il a déjà un propriétaire. Connectez-vous pour continuer.',
    'Ele já tem um proprietário. Entre para continuar.',
  ],
  signIn: ['Sign in', 'Se connecter', 'Entrar'],
  tooMany: [
    'Too many attempts. Try again in a few minutes.',
    'Trop de tentatives. Réessayez dans quelques minutes.',
    'Muitas tentativas. Tente novamente em alguns minutos.',
  ],
  couldntReach: [
    'Couldn’t reach Tuff. Check your connection and try again.',
    'Impossible de joindre Tuff. Vérifiez votre connexion et réessayez.',
    'Não foi possível acessar o Tuff. Verifique sua conexão e tente novamente.',
  ],
})
