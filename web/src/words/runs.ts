import { one, say } from '../data/words.js'
import { ordinal } from './repeat.js'

/** An agent's runs on a task, and its runner — `ui/taskDetail/runs.tsx`. */
export const RUNS = say({
  head: ['Runs', 'Exécutions'],
  /* What the run is doing now, at the head of the block. */
  queued: ['Waiting for its runner', 'En attente de son runner'],
  heldBudget: ['Waiting: this project’s AI budget for the month is used up', 'En attente : le budget IA du projet pour ce mois est épuisé'],
  running: [(time: string) => `Working · ${time}`, (time: string) => `Au travail · ${time}`],
  stopping: ['Stopping…', 'Arrêt en cours…'],
  done: [(time: string) => `Done in ${time}`, (time: string) => `Terminé en ${time}`],
  failed: ['Failed', 'Échec'],
  stopped: ['Stopped', 'Arrêté'],
  /* The outcome, short, in the list of runs. */
  outcomeQueued: ['Waiting', 'En attente'],
  outcomeRunning: ['Working', 'Au travail'],
  outcomeDone: ['Done', 'Terminé'],
  outcomeFailed: ['Failed', 'Échec'],
  outcomeStopped: ['Stopped', 'Arrêté'],
  stop: ['Stop', 'Arrêter'],
  stopOf: [(name: string) => `Stop ${name}`, (name: string) => `Arrêter ${name}`],
  couldntStop: ['Couldn’t stop it. Try again.', 'Impossible de l’arrêter. Réessayez.'],
  stoppedBy: [(name: string) => `Stopped by ${name}`, (name: string) => `Arrêté par ${name}`],
  /* Pausing a run, and letting it go on. */
  pause: ['Pause', 'Mettre en pause'],
  pauseOf: [(name: string) => `Pause ${name}`, (name: string) => `Mettre ${name} en pause`],
  continue: ['Continue', 'Reprendre'],
  continueOf: [(name: string) => `Let ${name} continue`, (name: string) => `Faire reprendre ${name}`],
  paused: ['Paused', 'En pause'],
  outcomePaused: ['Paused', 'En pause'],
  pausedBy: [
    (name: string, time: string) => `Paused by ${name} · ${time}`,
    (name: string, time: string) => `Mis en pause par ${name} · ${time}`,
  ],
  couldntPause: ['Couldn’t pause it. Try again.', 'Impossible de le mettre en pause. Réessayez.'],
  couldntContinue: ['Couldn’t let it continue. Try again.', 'Impossible de le faire reprendre. Réessayez.'],
  tooMuchWaiting: [
    'It has too much work waiting. It stays paused; try again later.',
    'Il a trop de travail en attente. Il reste en pause ; réessayez plus tard.',
  ],
  continuedBy: [(name: string) => `Continued by ${name}`, (name: string) => `Repris par ${name}`],
  /* Why it ran. */
  assigned: [(name: string) => `Given the task by ${name}`, (name: string) => `Tâche attribuée par ${name}`],
  mentioned: [(name: string) => `Mentioned by ${name}`, (name: string) => `Mentionné par ${name}`],
  answered: [(name: string) => `Answered by ${name}`, (name: string) => `Réponse de ${name}`],
  /* Nobody woke it: somebody started it in a terminal, and its CLI's hooks said its work. */
  inTerminal: ['Started in a terminal', 'Lancé dans un terminal'],
  inTerminalOn: [(machine: string) => `Started in a terminal on ${machine}`, (machine: string) => `Lancé dans un terminal sur ${machine}`],
  /* Why it failed, when Tuff knows. */
  runnerLost: ['Its runner stopped answering', 'Son runner ne répond plus'],
  reachChanged: ['It’s no longer reached by a runner', 'Il n’est plus joint par un runner'],
  nowRunner: ['It’s reached by a runner now', 'Il est maintenant joint par un runner'],
  disconnected: ['It was disconnected', 'Il a été déconnecté'],
  tooOld: ['Its CLI is too old to run', 'Sa CLI est trop ancienne pour s’exécuter'],
  /* The person's own Tuff is in its CLI's MCP settings, and the run could not keep it out. */
  yourTuffServer: [
    'Its CLI has another Tuff connection the run couldn’t keep out',
    'Sa CLI a une autre connexion Tuff que l’exécution ne pouvait pas écarter',
  ],
  unaskedTool: [
    'Its CLI used a tool without asking, so the run was stopped',
    'Sa CLI a utilisé un outil sans demander, l’exécution a donc été arrêtée',
  ],
  otherMcp: [
    'Its CLI connected another MCP server, so the run was stopped',
    'Sa CLI a connecté un autre serveur MCP, l’exécution a donc été arrêtée',
  ],
  /* Grok Build under careful: it runs only with “Run commands without asking” on, for now. */
  needsTrusted: [
    'Grok Build runs only with “Run commands without asking” on. Turn it on for this agent on the computer it runs on.',
    'Grok Build ne s’exécute qu’avec « Exécuter des commandes sans demander » activé. Activez-le pour cet agent sur l’ordinateur où il s’exécute.',
  ],
  /* Careful, and a setting of the person's lets the CLI run tools without asking. */
  autoAllowed: [
    'Its CLI is set to use tools without asking, so the run didn’t start',
    'Sa CLI est réglée pour utiliser des outils sans demander, l’exécution n’a donc pas démarré',
  ],
  escapedRun: [
    'Its CLI tried to start work outside the run, so the run was stopped',
    'Sa CLI a voulu lancer un travail hors de l’exécution, l’exécution a donc été arrêtée',
  ],
  notSignedIn: ['Its CLI isn’t signed in on that computer', 'Sa CLI n’est pas connectée sur cet ordinateur'],
  /* An earlier careful run changed a file that runs things by itself in its folder, and the runner holds it. */
  folderHeld: [
    'An earlier run changed a file in its folder that runs things by itself. Check it on that computer',
    'Une exécution précédente a modifié dans son dossier un fichier qui lance des choses tout seul. Vérifiez-le sur cet ordinateur',
  ],
  /* The person's git config pushes past the runner's lock, under a CLI with no hook. */
  pushUnlocked: [
    'Its git config on that computer pushes past the runner’s lock, so the run didn’t start. Remove the pushInsteadOf or pushurl there, or approve the push',
    'Sa configuration git sur cet ordinateur contourne le verrou de l’exécuteur, l’exécution n’a donc pas démarré. Retirez-y le pushInsteadOf ou le pushurl, ou approuvez le push',
  ],
  /* The CLI its manager chose is not on the machine that took the run. */
  cliMissing: [
    (cli: string, machine: string | null) => (machine ? `${cli} isn’t installed on ${machine}` : `${cli} isn’t installed`),
    (cli: string, machine: string | null) => (machine ? `${cli} n’est pas installé sur ${machine}` : `${cli} n’est pas installé`),
  ],
  /* There, and the system would not start it. */
  cliBroken: [
    (cli: string, machine: string | null) =>
      machine ? `${cli} is installed on ${machine} but won’t start` : `${cli} is installed but won’t start`,
    (cli: string, machine: string | null) =>
      machine ? `${cli} est installé sur ${machine} mais ne démarre pas` : `${cli} est installé mais ne démarre pas`,
  ],
  /* A finished run's session, copied to continue it in a terminal.
     The button says what it is for; the pointer says the exact text it copies and where to run it. */
  resumeButton: ['Continue in terminal', 'Continuer dans le terminal'],
  resumeIdButton: ['Copy session ID', 'Copier l’ID de session'],
  resume: [
    (text: string, machine: string | null) =>
      machine ? `Copies ${text} to run in a terminal on ${machine}` : `Copies ${text} to run in a terminal`,
    (text: string, machine: string | null) =>
      machine ? `Copie ${text} à lancer dans un terminal sur ${machine}` : `Copie ${text} à lancer dans un terminal`,
  ],
  resumeId: [
    (machine: string | null) => (machine ? `Copies this run’s session ID, to continue it on ${machine}` : 'Copies this run’s session ID'),
    (machine: string | null) =>
      machine ? `Copie l’ID de session de ce passage, pour le reprendre sur ${machine}` : 'Copie l’ID de session de ce passage',
  ],
  copied: ['Copied', 'Copié'],
  steps: [(n: number) => (one(n) ? `${n} step` : `${n} steps`), (n: number) => (one(n) ? `${n} étape` : `${n} étapes`)],
  showSteps: ['Show steps', 'Afficher les étapes'],
  hideSteps: ['Hide steps', 'Masquer les étapes'],
  noSteps: ['Nothing yet.', 'Rien pour l’instant.'],
  /* A run started in a terminal with no steps: its computer has them off, since one that sends them sends the bind's own. */
  stepsOff: [
    'That computer sends no steps. To send them, run this there:',
    'Cet ordinateur n’envoie pas d’étapes. Pour les envoyer, lancez ceci dessus :',
  ],
  stepsKept: ['Steps are kept for 30 days.', 'Les étapes sont conservées 30 jours.'],
  showMore: ['Show more', 'Afficher plus'],
  seconds: [(n: number) => `${n} s`, (n: number) => `${n} s`],
  minutes: [(n: number) => `${n} min`, (n: number) => `${n} min`],
  hours: [(h: number, m: number) => (m ? `${h} h ${m} min` : `${h} h`), (h: number, m: number) => (m ? `${h} h ${m} min` : `${h} h`)],
  tokens: [(n: string) => `${n} tokens`, (n: string) => `${n} jetons`],
  /* The agent's page. */
  agentRuns: ['Runs', 'Exécutions'],
  noRuns: ['No runs yet.', 'Aucune exécution pour l’instant.'],
  onTask: [(handle: string) => `on ${handle}`, (handle: string) => `sur ${handle}`],
  /* Under a room's line, while it works on a message there — `ui/chat/roomRuns.tsx`. */
  roomQueued: [(name: string) => `${name} will start soon`, (name: string) => `${name} va bientôt commencer`],
  /* A message handed to the run under way: its CLI reads it between steps. */
  roomHanded: [
    (name: string) => `${name} will read the message between steps`,
    (name: string) => `${name} lira le message entre deux étapes`,
  ],
  /* A message waiting behind the run under way, for a CLI that takes none while it works. */
  roomBehind: [
    (name: string) => `${name} will read the message when it’s done`,
    (name: string) => `${name} lira le message une fois qu’il aura terminé`,
  ],
  /* Waiting behind as many runs as its agent may run at once: its place in line — 1 the next to start. */
  roomInLine: [
    (name: string, place: number) => (place <= 1 ? `${name} is next in line` : `${name} is ${ordinal(place)} in line`),
    (name: string, place: number) => (place <= 1 ? `${name} est le prochain dans la file` : `${name} est ${place}e dans la file`),
  ],
  roomWorking: [
    (name: string, time: string | null) => (time ? `${name} is working… · ${time}` : `${name} is working…`),
    (name: string, time: string | null) => (time ? `${name} travaille… · ${time}` : `${name} travaille…`),
  ],
  roomStopping: [(name: string) => `${name} is stopping…`, (name: string) => `${name} s’arrête…`],
  roomStopped: [(name: string) => `${name} stopped`, (name: string) => `${name} s’est arrêté`],
  roomFailed: [
    (name: string, why: string | null) => (why ? `${name} couldn’t finish: ${why}` : `${name} couldn’t finish`),
    (name: string, why: string | null) => (why ? `${name} n’a pas pu terminer : ${why}` : `${name} n’a pas pu terminer`),
  ],
  roomSteps: [(name: string) => `What ${name} is doing`, (name: string) => `Ce que fait ${name}`],
  /* Under a task's title on the board and the list — `ui/tasks/runLine.tsx`. Joined with " · ". */
  lineQueued: ['will start soon', 'va bientôt commencer'],
  lineWorking: ['working…', 'au travail…'],
  lineStopped: ['stopped', 'arrêté'],
  linePaused: ['paused', 'en pause'],
  lineFailed: ['couldn’t finish', 'n’a pas pu terminer'],
})
