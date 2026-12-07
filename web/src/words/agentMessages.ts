import { say } from '../data/words.js'

/** Writing to an agent while it works — `ui/agentMessages.tsx`. */
export const AGENT_MESSAGES = say({
  /* The choice beside the send button, and the line under each. */
  now: ['Add to current work', 'Ajouter au travail en cours', 'Adicionar ao trabalho atual'],
  nowHint: [
    (name: string) => `${name} reads it between steps`,
    (name: string) => `${name} le lit entre deux étapes`,
    (name: string) => `${name} lê entre uma etapa e outra`,
  ],
  next: ['Next run', 'Prochaine exécution', 'Próxima execução'],
  nextHint: [
    (name: string) => `${name} reads it when this run ends`,
    (name: string) => `${name} le lit quand cette exécution se termine`,
    (name: string) => `${name} lê quando esta execução terminar`,
  ],
  restart: ['Restart', 'Redémarrer', 'Reiniciar'],
  restartHint: [
    'Stops this run and starts again with your message',
    'Arrête cette exécution et recommence avec votre message',
    'Interrompe esta execução e recomeça com sua mensagem',
  ],
  /* A task's comment, until somebody picks: it reaches no agent it does not name. */
  notSent: [
    (name: string) => `Not sent to ${name}`,
    (name: string) => `Non envoyé à ${name}`,
    (name: string) => `Não enviado para ${name}`,
  ],
  notSentHint: [
    'Just a comment. It doesn’t reach the agent unless you mention it.',
    'Un simple commentaire. Il n’atteint l’agent que si vous le mentionnez.',
    'Só um comentário. Ele só chega ao agente se você o mencionar.',
  ],
  /* What the pill is called, for a screen reader. */
  how: [(name: string) => `How ${name} gets it`, (name: string) => `Comment ${name} le reçoit`, (name: string) => `Como ${name} recebe`],
  /* The list over the field. */
  waitingFor: [
    (name: string) => `Waiting for ${name}’s next run`,
    (name: string) => `En attente de la prochaine exécution de ${name}`,
    (name: string) => `Aguardando a próxima execução de ${name}`,
  ],
  /* Over the field while the agent is paused: they go with the run Continue starts. */
  sentWhenContinues: ['Sent when it continues', 'Envoyé à la reprise', 'Enviado quando continuar'],
  edit: ['Edit', 'Modifier', 'Editar'],
  remove: ['Remove', 'Retirer', 'Remover'],
  couldntRemove: ['Couldn’t remove it. Try again.', 'Impossible de le retirer. Réessayez.', 'Não foi possível remover. Tente novamente.'],
  /* The line under a message. */
  sent: [(name: string) => `Sent to ${name}`, (name: string) => `Envoyé à ${name}`, (name: string) => `Enviado para ${name}`],
  waits: [
    (name: string) => `Waits for ${name}’s next run`,
    (name: string) => `Attend la prochaine exécution de ${name}`,
    (name: string) => `Aguarda a próxima execução de ${name}`,
  ],
  restarting: [
    (name: string) => `${name} will restart with it`,
    (name: string) => `${name} va redémarrer avec`,
    (name: string) => `${name} vai reiniciar com ela`,
  ],
  got: [(name: string) => `${name} got it`, (name: string) => `${name} l’a reçu`, (name: string) => `${name} recebeu`],
  removed: [
    (name: string) => `Removed from ${name}’s queue`,
    (name: string) => `Retiré de la file de ${name}`,
    (name: string) => `Removido da fila de ${name}`,
  ],
})
