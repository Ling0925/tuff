import { say, todoPt } from '../data/words.js'

/**
 * Scheduled messages. As Slack and
 * Gmail say it: *Schedule message*, *Custom time*, *Send now*; in French,
 * *Programmer l’envoi*, *Heure personnalisée*, *Envoyer maintenant*.
 */
export const SCHEDULED = say({
  /* The head of the chevron's menu. */
  schedule: ['Schedule message', 'Programmer l’envoi', todoPt('Schedule message')],
  /* The chevron beside the send arrow, as Slack names it — and not a name
     with "message" in it, which is the line's own. */
  later: ['Schedule for later', 'Programmer pour plus tard', todoPt('Schedule for later')],
  /* "Tomorrow at 9:00", "Monday at 9:00 AM" — the time on the person's clock. */
  tomorrowAt: [
    (time: string) => `Tomorrow at ${time}`,
    (time: string) => `Demain à ${time}`,
    todoPt((time: string) => `Tomorrow at ${time}`),
  ],
  mondayAt: [(time: string) => `Monday at ${time}`, (time: string) => `Lundi à ${time}`, todoPt((time: string) => `Monday at ${time}`)],
  custom: ['Custom time', 'Heure personnalisée', todoPt('Custom time')],
  set: ['Schedule', 'Programmer', todoPt('Schedule')],
  /* Over the line, and on the Chat page. */
  heading: ['Scheduled', 'Programmés', todoPt('Scheduled')],
  /* "Sends Tomorrow, 9:00". */
  sends: [(when: string) => `Sends ${when}`, (when: string) => `Envoi ${when}`, todoPt((when: string) => `Sends ${when}`)],
  sendNow: ['Send now', 'Envoyer maintenant', todoPt('Send now')],
  edit: ['Edit', 'Modifier', todoPt('Edit')],
  reschedule: ['Change time', 'Modifier l’heure', todoPt('Change time')],
  remove: ['Delete', 'Supprimer', todoPt('Delete')],
  seeAll: [(n: number) => `See all ${n}`, (n: number) => `Tout afficher (${n})`, todoPt((n: number) => `See all ${n}`)],
  /* Why one was not sent — kept with its words on the Chat page. */
  notSent: ['Not sent', 'Non envoyé', todoPt('Not sent')],
  roomLost: [
    'You can’t send messages in that room.',
    'Vous ne pouvez pas envoyer de messages dans cette discussion.',
    todoPt('You can’t send messages in that room.'),
  ],
  threadLost: [
    'The message it replies to was deleted.',
    'Le message auquel il répond a été supprimé.',
    todoPt('The message it replies to was deleted.'),
  ],
  failed: ['It couldn’t be sent.', 'Il n’a pas pu être envoyé.', todoPt('It couldn’t be sent.')],
  goneRoom: ['A chat you’re no longer in', 'Une discussion dont vous ne faites plus partie', todoPt('A chat you’re no longer in')],
  inThread: ['Reply in a thread', 'Réponse dans un fil', todoPt('Reply in a thread')],
  past: ['That time has passed.', 'Cette heure est déjà passée.', todoPt('That time has passed.')],
  couldNot: [
    'Couldn’t schedule the message. Try again.',
    'Impossible de programmer le message. Réessayez.',
    todoPt('Couldn’t schedule the message. Try again.'),
  ],
  couldNotSend: [
    'Couldn’t send the message. Try again.',
    'Impossible d’envoyer le message. Réessayez.',
    todoPt('Couldn’t send the message. Try again.'),
  ],
})
