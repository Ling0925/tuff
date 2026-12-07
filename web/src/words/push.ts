import { say, todoPt } from '../data/words.js'

/** Notifications on this browser — `data/push.ts`: what it calls this machine, and the test notification. */
export const PUSH = say({
  unknownSystem: ['an unknown system', 'un système inconnu', todoPt('an unknown system')],
  aBrowser: ['A browser', 'Un navigateur', todoPt('A browser')],
  browserOn: [
    (what: string, where: string) => `${what} on ${where}`,
    (what: string, where: string) => `${what} sur ${where}`,
    todoPt((what: string, where: string) => `${what} on ${where}`),
  ],
  probeTitle: ['Notifications are on', 'Les notifications sont activées', todoPt('Notifications are on')],
  probeBody: ['This is a test notification.', 'Ceci est une notification de test.', todoPt('This is a test notification.')],
})
