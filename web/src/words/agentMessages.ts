import { say } from '../data/words.js'

/** Writing to an agent while it works — `ui/agentMessages.tsx`. */
export const AGENT_MESSAGES = say({
  /* The choice beside the send button, and the line under each. */
  now: ['Add to current work', 'Ajouter au travail en cours'],
  nowHint: [(name: string) => `${name} reads it between steps`, (name: string) => `${name} le lit entre deux étapes`],
  next: ['Next run', 'Prochaine exécution'],
  nextHint: [(name: string) => `${name} reads it when this run ends`, (name: string) => `${name} le lit quand cette exécution se termine`],
  restart: ['Restart', 'Redémarrer'],
  restartHint: ['Stops this run and starts again with your message', 'Arrête cette exécution et recommence avec votre message'],
  /* A task's comment, until somebody picks: it reaches no agent it does not name. */
  notSent: [(name: string) => `Not sent to ${name}`, (name: string) => `Non envoyé à ${name}`],
  notSentHint: [
    'Just a comment. It doesn’t reach the agent unless you mention it.',
    'Un simple commentaire. Il n’atteint l’agent que si vous le mentionnez.',
  ],
  /* What the pill is called, for a screen reader. */
  how: [(name: string) => `How ${name} gets it`, (name: string) => `Comment ${name} le reçoit`],
  /* The list over the field. */
  waitingFor: [(name: string) => `Waiting for ${name}’s next run`, (name: string) => `En attente de la prochaine exécution de ${name}`],
  /* Over the field while the agent is paused: they go with the run Continue starts. */
  sentWhenContinues: ['Sent when it continues', 'Envoyé à la reprise'],
  edit: ['Edit', 'Modifier'],
  remove: ['Remove', 'Retirer'],
  couldntRemove: ['Couldn’t remove it. Try again.', 'Impossible de le retirer. Réessayez.'],
  /* The line under a message. */
  sent: [(name: string) => `Sent to ${name}`, (name: string) => `Envoyé à ${name}`],
  waits: [(name: string) => `Waits for ${name}’s next run`, (name: string) => `Attend la prochaine exécution de ${name}`],
  restarting: [(name: string) => `${name} will restart with it`, (name: string) => `${name} va redémarrer avec`],
  got: [(name: string) => `${name} got it`, (name: string) => `${name} l’a reçu`],
  removed: [(name: string) => `Removed from ${name}’s queue`, (name: string) => `Retiré de la file de ${name}`],
})
