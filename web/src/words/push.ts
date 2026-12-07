import { say } from '../data/words.js'

/** Notifications on this browser — `data/push.ts`: what it calls this machine, and the test notification. */
export const PUSH = say({
  unknownSystem: ['an unknown system', 'un système inconnu', 'um sistema desconhecido'],
  aBrowser: ['A browser', 'Un navigateur', 'Um navegador'],
  browserOn: [
    (what: string, where: string) => `${what} on ${where}`,
    (what: string, where: string) => `${what} sur ${where}`,
    (what: string, where: string) => `${what} no ${where}`,
  ],
  probeTitle: ['Notifications are on', 'Les notifications sont activées', 'As notificações estão ativadas'],
  probeBody: ['This is a test notification.', 'Ceci est une notification de test.', 'Esta é uma notificação de teste.'],
})
