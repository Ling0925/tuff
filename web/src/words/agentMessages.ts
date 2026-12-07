import { say, todoPt } from '../data/words.js'

/** Writing to an agent while it works — `ui/agentMessages.tsx`. */
export const AGENT_MESSAGES = say({
  /* The choice beside the send button, and the line under each. */
  now: ['Add to current work', 'Ajouter au travail en cours', todoPt('Add to current work')],
  nowHint: [
    (name: string) => `${name} reads it between steps`,
    (name: string) => `${name} le lit entre deux étapes`,
    todoPt((name: string) => `${name} reads it between steps`),
  ],
  next: ['Next run', 'Prochaine exécution', todoPt('Next run')],
  nextHint: [
    (name: string) => `${name} reads it when this run ends`,
    (name: string) => `${name} le lit quand cette exécution se termine`,
    todoPt((name: string) => `${name} reads it when this run ends`),
  ],
  restart: ['Restart', 'Redémarrer', todoPt('Restart')],
  restartHint: [
    'Stops this run and starts again with your message',
    'Arrête cette exécution et recommence avec votre message',
    todoPt('Stops this run and starts again with your message'),
  ],
  /* A task's comment, until somebody picks: it reaches no agent it does not name. */
  notSent: [
    (name: string) => `Not sent to ${name}`,
    (name: string) => `Non envoyé à ${name}`,
    todoPt((name: string) => `Not sent to ${name}`),
  ],
  notSentHint: [
    'Just a comment. It doesn’t reach the agent unless you mention it.',
    'Un simple commentaire. Il n’atteint l’agent que si vous le mentionnez.',
    todoPt('Just a comment. It doesn’t reach the agent unless you mention it.'),
  ],
  /* What the pill is called, for a screen reader. */
  how: [
    (name: string) => `How ${name} gets it`,
    (name: string) => `Comment ${name} le reçoit`,
    todoPt((name: string) => `How ${name} gets it`),
  ],
  /* The list over the field. */
  waitingFor: [
    (name: string) => `Waiting for ${name}’s next run`,
    (name: string) => `En attente de la prochaine exécution de ${name}`,
    todoPt((name: string) => `Waiting for ${name}’s next run`),
  ],
  /* Over the field while the agent is paused: they go with the run Continue starts. */
  sentWhenContinues: ['Sent when it continues', 'Envoyé à la reprise', todoPt('Sent when it continues')],
  edit: ['Edit', 'Modifier', todoPt('Edit')],
  remove: ['Remove', 'Retirer', todoPt('Remove')],
  couldntRemove: ['Couldn’t remove it. Try again.', 'Impossible de le retirer. Réessayez.', todoPt('Couldn’t remove it. Try again.')],
  /* The line under a message. */
  sent: [(name: string) => `Sent to ${name}`, (name: string) => `Envoyé à ${name}`, todoPt((name: string) => `Sent to ${name}`)],
  waits: [
    (name: string) => `Waits for ${name}’s next run`,
    (name: string) => `Attend la prochaine exécution de ${name}`,
    todoPt((name: string) => `Waits for ${name}’s next run`),
  ],
  restarting: [
    (name: string) => `${name} will restart with it`,
    (name: string) => `${name} va redémarrer avec`,
    todoPt((name: string) => `${name} will restart with it`),
  ],
  got: [(name: string) => `${name} got it`, (name: string) => `${name} l’a reçu`, todoPt((name: string) => `${name} got it`)],
  removed: [
    (name: string) => `Removed from ${name}’s queue`,
    (name: string) => `Retiré de la file de ${name}`,
    todoPt((name: string) => `Removed from ${name}’s queue`),
  ],
})
