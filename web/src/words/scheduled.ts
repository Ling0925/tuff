import { say } from '../data/words.js'

/**
 * Scheduled messages. As Slack and
 * Gmail say it: *Schedule message*, *Custom time*, *Send now*; in French,
 * *Programmer l’envoi*, *Heure personnalisée*, *Envoyer maintenant*.
 */
export const SCHEDULED = say({
  /* The head of the chevron's menu. */
  schedule: ['Schedule message', 'Programmer l’envoi', 'Agendar mensagem'],
  /* The chevron beside the send arrow, as Slack names it — and not a name
     with "message" in it, which is the line's own. */
  later: ['Schedule for later', 'Programmer pour plus tard', 'Agendar para mais tarde'],
  /* "Tomorrow at 9:00", "Monday at 9:00 AM" — the time on the person's clock. */
  tomorrowAt: [(time: string) => `Tomorrow at ${time}`, (time: string) => `Demain à ${time}`, (time: string) => `Amanhã às ${time}`],
  mondayAt: [(time: string) => `Monday at ${time}`, (time: string) => `Lundi à ${time}`, (time: string) => `Segunda-feira às ${time}`],
  custom: ['Custom time', 'Heure personnalisée', 'Horário personalizado'],
  set: ['Schedule', 'Programmer', 'Agendar'],
  /* Over the line, and on the Chat page. */
  heading: ['Scheduled', 'Programmés', 'Agendadas'],
  /* "Sends Tomorrow, 9:00". */
  sends: [(when: string) => `Sends ${when}`, (when: string) => `Envoi ${when}`, (when: string) => `Envio ${when}`],
  sendNow: ['Send now', 'Envoyer maintenant', 'Enviar agora'],
  edit: ['Edit', 'Modifier', 'Editar'],
  reschedule: ['Change time', 'Modifier l’heure', 'Alterar horário'],
  remove: ['Delete', 'Supprimer', 'Excluir'],
  seeAll: [(n: number) => `See all ${n}`, (n: number) => `Tout afficher (${n})`, (n: number) => `Ver todas (${n})`],
  /* Why one was not sent — kept with its words on the Chat page. */
  notSent: ['Not sent', 'Non envoyé', 'Não enviada'],
  roomLost: [
    'You can’t send messages in that room.',
    'Vous ne pouvez pas envoyer de messages dans cette discussion.',
    'Você não pode enviar mensagens nessa conversa.',
  ],
  threadLost: [
    'The message it replies to was deleted.',
    'Le message auquel il répond a été supprimé.',
    'A mensagem que ela responde foi excluída.',
  ],
  failed: ['It couldn’t be sent.', 'Il n’a pas pu être envoyé.', 'Não foi possível enviá-la.'],
  goneRoom: [
    'A chat you’re no longer in',
    'Une discussion dont vous ne faites plus partie',
    'Uma conversa da qual você não faz mais parte',
  ],
  inThread: ['Reply in a thread', 'Réponse dans un fil', 'Resposta em um tópico'],
  past: ['That time has passed.', 'Cette heure est déjà passée.', 'Esse horário já passou.'],
  couldNot: [
    'Couldn’t schedule the message. Try again.',
    'Impossible de programmer le message. Réessayez.',
    'Não foi possível agendar a mensagem. Tente novamente.',
  ],
  couldNotSend: [
    'Couldn’t send the message. Try again.',
    'Impossible d’envoyer le message. Réessayez.',
    'Não foi possível enviar a mensagem. Tente novamente.',
  ],
})
