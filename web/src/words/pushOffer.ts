import { say } from '../data/words.js'

/** The offer of notifications over a room — `ui/PushOffer.tsx`. */
export const PUSH_OFFER = say({
  turnOnNotifications: ['Turn on notifications', 'Activer les notifications', 'Ativar notificações'],
  getOne: [
    'Get a notification when somebody writes to you.',
    'Recevez une notification quand quelqu’un vous écrit.',
    'Receba uma notificação quando alguém escrever para você.',
  ],
  notNow: ['Not now', 'Plus tard', 'Agora não'],
  turnOn: ['Turn on', 'Activer', 'Ativar'],
})
