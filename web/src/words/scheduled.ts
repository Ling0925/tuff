import { say } from '../data/words.js'

/**
 * Scheduled messages. As Slack and
 * Gmail say it: *Schedule message*, *Custom time*, *Send now*; in French,
 * *Programmer l’envoi*, *Heure personnalisée*, *Envoyer maintenant*.
 */
export const SCHEDULED = say({
  /* The head of the chevron's menu. */
  schedule: ['Schedule message', 'Programmer l’envoi'],
  /* The chevron beside the send arrow, as Slack names it — and not a name
     with "message" in it, which is the line's own. */
  later: ['Schedule for later', 'Programmer pour plus tard'],
  /* "Tomorrow at 9:00", "Monday at 9:00 AM" — the time on the person's clock. */
  tomorrowAt: [(time: string) => `Tomorrow at ${time}`, (time: string) => `Demain à ${time}`],
  mondayAt: [(time: string) => `Monday at ${time}`, (time: string) => `Lundi à ${time}`],
  custom: ['Custom time', 'Heure personnalisée'],
  set: ['Schedule', 'Programmer'],
  /* Over the line, and on the Chat page. */
  heading: ['Scheduled', 'Programmés'],
  /* "Sends Tomorrow, 9:00". */
  sends: [(when: string) => `Sends ${when}`, (when: string) => `Envoi ${when}`],
  sendNow: ['Send now', 'Envoyer maintenant'],
  edit: ['Edit', 'Modifier'],
  reschedule: ['Change time', 'Modifier l’heure'],
  remove: ['Delete', 'Supprimer'],
  seeAll: [(n: number) => `See all ${n}`, (n: number) => `Tout afficher (${n})`],
  /* Why one was not sent — kept with its words on the Chat page. */
  notSent: ['Not sent', 'Non envoyé'],
  roomLost: ['You can’t send messages in that room.', 'Vous ne pouvez pas envoyer de messages dans cette discussion.'],
  threadLost: ['The message it replies to was deleted.', 'Le message auquel il répond a été supprimé.'],
  failed: ['It couldn’t be sent.', 'Il n’a pas pu être envoyé.'],
  goneRoom: ['A chat you’re no longer in', 'Une discussion dont vous ne faites plus partie'],
  inThread: ['Reply in a thread', 'Réponse dans un fil'],
  past: ['That time has passed.', 'Cette heure est déjà passée.'],
  couldNot: ['Couldn’t schedule the message. Try again.', 'Impossible de programmer le message. Réessayez.'],
  couldNotSend: ['Couldn’t send the message. Try again.', 'Impossible d’envoyer le message. Réessayez.'],
})
