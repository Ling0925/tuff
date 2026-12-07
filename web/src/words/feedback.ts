import { say } from '../data/words.js'

/**
 * A project's feedback page — `ui/FeedbackPage.tsx`, the settings section in
 * `ui/FeedbackSettings.tsx` and the line on a task that came from it.
 */
export const FEEDBACK = say({
  /* The public page. */
  title: [(page: string) => `${page} feedback`, (page: string) => `Retours ${page}`, (page: string) => `Feedback de ${page}`],
  askHead: ['Send a request', 'Envoyer une demande', 'Enviar uma solicitação'],
  askTitle: ['What would you like?', 'Que souhaitez-vous ?', 'O que você gostaria?'],
  askBody: ['Tell us more (optional)', 'Dites-nous en plus (facultatif)', 'Conte mais (opcional)'],
  askEmail: ['Your email', 'Votre e-mail', 'Seu e-mail'],
  emailUse: [
    'We only use your email to confirm your request and tell you about it.',
    'Votre e-mail sert uniquement à confirmer votre demande et à vous en donner des nouvelles.',
    'Usamos seu e-mail só para confirmar sua solicitação e dar notícias sobre ela.',
  ],
  send: ['Send', 'Envoyer', 'Enviar'],
  sending: ['Sending…', 'Envoi…', 'Enviando…'],
  sendingAs: [
    (email: string) => `Sending as ${email}`,
    (email: string) => `Envoi en tant que ${email}`,
    (email: string) => `Enviando como ${email}`,
  ],
  notYou: ['Not you?', 'Ce n’est pas vous ?', 'Não é você?'],
  checkEmail: ['Check your email', 'Vérifiez votre messagerie', 'Confira seu e-mail'],
  checkEmailBody: [
    (email: string) => `We sent a link to ${email}. Open it to confirm your request.`,
    (email: string) => `Nous avons envoyé un lien à ${email}. Ouvrez-le pour confirmer votre demande.`,
    (email: string) => `Enviamos um link para ${email}. Abra-o para confirmar sua solicitação.`,
  ],
  sent: ['Request sent', 'Demande envoyée', 'Solicitação enviada'],
  sentBody: ['Thanks. The team will see it.', 'Merci. L’équipe la verra.', 'Obrigado. A equipe vai vê-la.'],
  another: ['Send another request', 'Envoyer une autre demande', 'Enviar outra solicitação'],
  /* Opened inside the Mac app, which runs no script from anywhere else,
     Cloudflare's check included. */
  inBrowser: [
    'Open this page in your browser to send a request.',
    'Ouvrez cette page dans votre navigateur pour envoyer une demande.',
    'Abra esta página no navegador para enviar uma solicitação.',
  ],
  openInBrowser: ['Open in browser', 'Ouvrir dans le navigateur', 'Abrir no navegador'],
  failed: [
    'Couldn’t send your request. Try again.',
    'Impossible d’envoyer votre demande. Réessayez.',
    'Não foi possível enviar sua solicitação. Tente novamente.',
  ],
  missing: ['This page doesn’t exist.', 'Cette page n’existe pas.', 'Esta página não existe.'],
  missingBody: ['Check the address and try again.', 'Vérifiez l’adresse et réessayez.', 'Confira o endereço e tente novamente.'],
  unavailable: [
    'This page isn’t available right now.',
    'Cette page n’est pas disponible pour le moment.',
    'Esta página não está disponível agora.',
  ],
  /* The page a mailed link opens. */
  confirmHead: ['Confirm your request', 'Confirmez votre demande', 'Confirme sua solicitação'],
  confirmFrom: [(email: string) => `From ${email}`, (email: string) => `De ${email}`, (email: string) => `De ${email}`],
  confirm: ['Confirm request', 'Confirmer la demande', 'Confirmar solicitação'],
  confirming: ['Confirming…', 'Confirmation…', 'Confirmando…'],
  confirmed: ['Request confirmed', 'Demande confirmée', 'Solicitação confirmada'],
  confirmedBody: ['Thanks. The team will see it.', 'Merci. L’équipe la verra.', 'Obrigado. A equipe vai vê-la.'],
  linkGone: ['This link has expired or was already used.', 'Ce lien a expiré ou a déjà été utilisé.', 'Este link expirou ou já foi usado.'],
  backToPage: ['Go to the page', 'Aller à la page', 'Ir para a página'],

  /* The project's settings. */
  head: ['Feedback page', 'Page de retours', 'Página de feedback'],
  on: ['Feedback page', 'Page de retours', 'Página de feedback'],
  hint: [
    'A public page where anyone can send you requests. They arrive as tasks in Triage.',
    'Une page publique où chacun peut vous envoyer des demandes. Elles arrivent sous forme de tâches dans la liste Triage.',
    'Uma página pública em que qualquer pessoa pode enviar solicitações para você. Elas chegam como tarefas na lista Triage.',
  ],
  address: ['Address', 'Adresse', 'Endereço'],
  addressTaken: ['That address is taken.', 'Cette adresse est déjà prise.', 'Esse endereço já está em uso.'],
  addressBad: [
    'Use 3 to 40 lowercase letters, numbers and dashes.',
    'Utilisez de 3 à 40 lettres minuscules, chiffres et tirets.',
    'Use de 3 a 40 letras minúsculas, números e hifens.',
  ],
  name: ['Name', 'Nom', 'Nome'],
  intro: ['Intro', 'Introduction', 'Introdução'],
  introHint: ['One line at the top of the page', 'Une ligne en haut de la page', 'Uma linha no topo da página'],
  copy: ['Copy', 'Copier', 'Copiar'],
  copied: ['Copied', 'Copié', 'Copiado'],
  open: ['Open', 'Ouvrir', 'Abrir'],
  follow: ['Tell me about new requests', 'Me prévenir des nouvelles demandes', 'Avisar-me sobre novas solicitações'],
  addsTriage: [
    'Turning this on adds a Triage list where requests arrive.',
    'L’activer ajoute une liste Triage où arrivent les demandes.',
    'Ativar isto adiciona uma lista Triage, onde as solicitações chegam.',
  ],
  noTriage: [
    'Requests go to your first list. Turn on Triage to review them first.',
    'Les demandes vont dans votre première liste. Activez Triage pour les examiner d’abord.',
    'As solicitações vão para a sua primeira lista. Ative a Triage para analisá-las antes.',
  ],
  managersOnly: [
    'Only people who manage this project can change this.',
    'Seules les personnes qui gèrent ce projet peuvent modifier ceci.',
    'Só quem gerencia este projeto pode alterar isto.',
  ],
  couldntSave: ['Couldn’t save. Try again.', 'Impossible d’enregistrer. Réessayez.', 'Não foi possível salvar. Tente novamente.'],

  /* A task that came from the page. */
  askedBy: [
    (email: string) => `Asked on the feedback page by ${email}`,
    (email: string) => `Demandé sur la page de retours par ${email}`,
    (email: string) => `Pedido na página de feedback por ${email}`,
  ],
  asked: ['Asked on the feedback page', 'Demandé sur la page de retours', 'Pedido na página de feedback'],
})
