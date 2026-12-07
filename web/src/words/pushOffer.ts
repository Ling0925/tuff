import { say, todoPt } from '../data/words.js'

/** The offer of notifications over a room — `ui/PushOffer.tsx`. */
export const PUSH_OFFER = say({
  turnOnNotifications: ['Turn on notifications', 'Activer les notifications', todoPt('Turn on notifications')],
  getOne: [
    'Get a notification when somebody writes to you.',
    'Recevez une notification quand quelqu’un vous écrit.',
    todoPt('Get a notification when somebody writes to you.'),
  ],
  notNow: ['Not now', 'Plus tard', todoPt('Not now')],
  turnOn: ['Turn on', 'Activer', todoPt('Turn on')],
})
