import { say, todoPt } from '../data/words.js'

/**
 * A project's feedback page — `ui/FeedbackPage.tsx`, the settings section in
 * `ui/FeedbackSettings.tsx` and the line on a task that came from it.
 */
export const FEEDBACK = say({
  /* The public page. */
  title: [(page: string) => `${page} feedback`, (page: string) => `Retours ${page}`, todoPt((page: string) => `${page} feedback`)],
  askHead: ['Send a request', 'Envoyer une demande', todoPt('Send a request')],
  askTitle: ['What would you like?', 'Que souhaitez-vous ?', todoPt('What would you like?')],
  askBody: ['Tell us more (optional)', 'Dites-nous en plus (facultatif)', todoPt('Tell us more (optional)')],
  askEmail: ['Your email', 'Votre e-mail', todoPt('Your email')],
  emailUse: [
    'We only use your email to confirm your request and tell you about it.',
    'Votre e-mail sert uniquement à confirmer votre demande et à vous en donner des nouvelles.',
    todoPt('We only use your email to confirm your request and tell you about it.'),
  ],
  send: ['Send', 'Envoyer', todoPt('Send')],
  sending: ['Sending…', 'Envoi…', todoPt('Sending…')],
  sendingAs: [
    (email: string) => `Sending as ${email}`,
    (email: string) => `Envoi en tant que ${email}`,
    todoPt((email: string) => `Sending as ${email}`),
  ],
  notYou: ['Not you?', 'Ce n’est pas vous ?', todoPt('Not you?')],
  checkEmail: ['Check your email', 'Vérifiez votre messagerie', todoPt('Check your email')],
  checkEmailBody: [
    (email: string) => `We sent a link to ${email}. Open it to confirm your request.`,
    (email: string) => `Nous avons envoyé un lien à ${email}. Ouvrez-le pour confirmer votre demande.`,
    todoPt((email: string) => `We sent a link to ${email}. Open it to confirm your request.`),
  ],
  sent: ['Request sent', 'Demande envoyée', todoPt('Request sent')],
  sentBody: ['Thanks. The team will see it.', 'Merci. L’équipe la verra.', todoPt('Thanks. The team will see it.')],
  another: ['Send another request', 'Envoyer une autre demande', todoPt('Send another request')],
  /* Opened inside the Mac app, which runs no script from anywhere else,
     Cloudflare's check included. */
  inBrowser: [
    'Open this page in your browser to send a request.',
    'Ouvrez cette page dans votre navigateur pour envoyer une demande.',
    todoPt('Open this page in your browser to send a request.'),
  ],
  openInBrowser: ['Open in browser', 'Ouvrir dans le navigateur', todoPt('Open in browser')],
  failed: [
    'Couldn’t send your request. Try again.',
    'Impossible d’envoyer votre demande. Réessayez.',
    todoPt('Couldn’t send your request. Try again.'),
  ],
  missing: ['This page doesn’t exist.', 'Cette page n’existe pas.', todoPt('This page doesn’t exist.')],
  missingBody: ['Check the address and try again.', 'Vérifiez l’adresse et réessayez.', todoPt('Check the address and try again.')],
  unavailable: [
    'This page isn’t available right now.',
    'Cette page n’est pas disponible pour le moment.',
    todoPt('This page isn’t available right now.'),
  ],
  /* The page a mailed link opens. */
  confirmHead: ['Confirm your request', 'Confirmez votre demande', todoPt('Confirm your request')],
  confirmFrom: [(email: string) => `From ${email}`, (email: string) => `De ${email}`, todoPt((email: string) => `From ${email}`)],
  confirm: ['Confirm request', 'Confirmer la demande', todoPt('Confirm request')],
  confirming: ['Confirming…', 'Confirmation…', todoPt('Confirming…')],
  confirmed: ['Request confirmed', 'Demande confirmée', todoPt('Request confirmed')],
  confirmedBody: ['Thanks. The team will see it.', 'Merci. L’équipe la verra.', todoPt('Thanks. The team will see it.')],
  linkGone: [
    'This link has expired or was already used.',
    'Ce lien a expiré ou a déjà été utilisé.',
    todoPt('This link has expired or was already used.'),
  ],
  backToPage: ['Go to the page', 'Aller à la page', todoPt('Go to the page')],

  /* The project's settings. */
  head: ['Feedback page', 'Page de retours', todoPt('Feedback page')],
  on: ['Feedback page', 'Page de retours', todoPt('Feedback page')],
  hint: [
    'A public page where anyone can send you requests. They arrive as tasks in Triage.',
    'Une page publique où chacun peut vous envoyer des demandes. Elles arrivent sous forme de tâches dans la liste Triage.',
    todoPt('A public page where anyone can send you requests. They arrive as tasks in Triage.'),
  ],
  address: ['Address', 'Adresse', todoPt('Address')],
  addressTaken: ['That address is taken.', 'Cette adresse est déjà prise.', todoPt('That address is taken.')],
  addressBad: [
    'Use 3 to 40 lowercase letters, numbers and dashes.',
    'Utilisez de 3 à 40 lettres minuscules, chiffres et tirets.',
    todoPt('Use 3 to 40 lowercase letters, numbers and dashes.'),
  ],
  name: ['Name', 'Nom', todoPt('Name')],
  intro: ['Intro', 'Introduction', todoPt('Intro')],
  introHint: ['One line at the top of the page', 'Une ligne en haut de la page', todoPt('One line at the top of the page')],
  copy: ['Copy', 'Copier', todoPt('Copy')],
  copied: ['Copied', 'Copié', todoPt('Copied')],
  open: ['Open', 'Ouvrir', todoPt('Open')],
  follow: ['Tell me about new requests', 'Me prévenir des nouvelles demandes', todoPt('Tell me about new requests')],
  addsTriage: [
    'Turning this on adds a Triage list where requests arrive.',
    'L’activer ajoute une liste Triage où arrivent les demandes.',
    todoPt('Turning this on adds a Triage list where requests arrive.'),
  ],
  noTriage: [
    'Requests go to your first list. Turn on Triage to review them first.',
    'Les demandes vont dans votre première liste. Activez Triage pour les examiner d’abord.',
    todoPt('Requests go to your first list. Turn on Triage to review them first.'),
  ],
  managersOnly: [
    'Only people who manage this project can change this.',
    'Seules les personnes qui gèrent ce projet peuvent modifier ceci.',
    todoPt('Only people who manage this project can change this.'),
  ],
  couldntSave: ['Couldn’t save. Try again.', 'Impossible d’enregistrer. Réessayez.', todoPt('Couldn’t save. Try again.')],

  /* A task that came from the page. */
  askedBy: [
    (email: string) => `Asked on the feedback page by ${email}`,
    (email: string) => `Demandé sur la page de retours par ${email}`,
    todoPt((email: string) => `Asked on the feedback page by ${email}`),
  ],
  asked: ['Asked on the feedback page', 'Demandé sur la page de retours', todoPt('Asked on the feedback page')],
})
