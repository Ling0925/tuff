import { one, say, todoPt } from '../data/words.js'
import { ordinal } from './repeat.js'

/** An agent's runs on a task, and its runner — `ui/taskDetail/runs.tsx`. */
export const RUNS = say({
  head: ['Runs', 'Exécutions', todoPt('Runs')],
  /* What the run is doing now, at the head of the block. */
  queued: ['Waiting for its runner', 'En attente de son runner', todoPt('Waiting for its runner')],
  heldBudget: [
    'Waiting: this project’s AI budget for the month is used up',
    'En attente : le budget IA du projet pour ce mois est épuisé',
    todoPt('Waiting: this project’s AI budget for the month is used up'),
  ],
  running: [(time: string) => `Working · ${time}`, (time: string) => `Au travail · ${time}`, todoPt((time: string) => `Working · ${time}`)],
  stopping: ['Stopping…', 'Arrêt en cours…', todoPt('Stopping…')],
  done: [(time: string) => `Done in ${time}`, (time: string) => `Terminé en ${time}`, todoPt((time: string) => `Done in ${time}`)],
  failed: ['Failed', 'Échec', todoPt('Failed')],
  stopped: ['Stopped', 'Arrêté', todoPt('Stopped')],
  /* The outcome, short, in the list of runs. */
  outcomeQueued: ['Waiting', 'En attente', todoPt('Waiting')],
  outcomeRunning: ['Working', 'Au travail', todoPt('Working')],
  outcomeDone: ['Done', 'Terminé', todoPt('Done')],
  outcomeFailed: ['Failed', 'Échec', todoPt('Failed')],
  outcomeStopped: ['Stopped', 'Arrêté', todoPt('Stopped')],
  stop: ['Stop', 'Arrêter', todoPt('Stop')],
  stopOf: [(name: string) => `Stop ${name}`, (name: string) => `Arrêter ${name}`, todoPt((name: string) => `Stop ${name}`)],
  couldntStop: ['Couldn’t stop it. Try again.', 'Impossible de l’arrêter. Réessayez.', todoPt('Couldn’t stop it. Try again.')],
  stoppedBy: [
    (name: string) => `Stopped by ${name}`,
    (name: string) => `Arrêté par ${name}`,
    todoPt((name: string) => `Stopped by ${name}`),
  ],
  /* Pausing a run, and letting it go on. */
  pause: ['Pause', 'Mettre en pause', todoPt('Pause')],
  pauseOf: [(name: string) => `Pause ${name}`, (name: string) => `Mettre ${name} en pause`, todoPt((name: string) => `Pause ${name}`)],
  continue: ['Continue', 'Reprendre', todoPt('Continue')],
  continueOf: [
    (name: string) => `Let ${name} continue`,
    (name: string) => `Faire reprendre ${name}`,
    todoPt((name: string) => `Let ${name} continue`),
  ],
  paused: ['Paused', 'En pause', todoPt('Paused')],
  outcomePaused: ['Paused', 'En pause', todoPt('Paused')],
  pausedBy: [
    (name: string, time: string) => `Paused by ${name} · ${time}`,
    (name: string, time: string) => `Mis en pause par ${name} · ${time}`,
    todoPt((name: string, time: string) => `Paused by ${name} · ${time}`),
  ],
  couldntPause: ['Couldn’t pause it. Try again.', 'Impossible de le mettre en pause. Réessayez.', todoPt('Couldn’t pause it. Try again.')],
  couldntContinue: [
    'Couldn’t let it continue. Try again.',
    'Impossible de le faire reprendre. Réessayez.',
    todoPt('Couldn’t let it continue. Try again.'),
  ],
  tooMuchWaiting: [
    'It has too much work waiting. It stays paused; try again later.',
    'Il a trop de travail en attente. Il reste en pause ; réessayez plus tard.',
    todoPt('It has too much work waiting. It stays paused; try again later.'),
  ],
  continuedBy: [
    (name: string) => `Continued by ${name}`,
    (name: string) => `Repris par ${name}`,
    todoPt((name: string) => `Continued by ${name}`),
  ],
  /* Why it ran. */
  assigned: [
    (name: string) => `Given the task by ${name}`,
    (name: string) => `Tâche attribuée par ${name}`,
    todoPt((name: string) => `Given the task by ${name}`),
  ],
  mentioned: [
    (name: string) => `Mentioned by ${name}`,
    (name: string) => `Mentionné par ${name}`,
    todoPt((name: string) => `Mentioned by ${name}`),
  ],
  answered: [
    (name: string) => `Answered by ${name}`,
    (name: string) => `Réponse de ${name}`,
    todoPt((name: string) => `Answered by ${name}`),
  ],
  /* Nobody woke it: somebody started it in a terminal, and its CLI's hooks said its work. */
  inTerminal: ['Started in a terminal', 'Lancé dans un terminal', todoPt('Started in a terminal')],
  inTerminalOn: [
    (machine: string) => `Started in a terminal on ${machine}`,
    (machine: string) => `Lancé dans un terminal sur ${machine}`,
    todoPt((machine: string) => `Started in a terminal on ${machine}`),
  ],
  /* Why it failed, when Tuff knows. */
  runnerLost: ['Its runner stopped answering', 'Son runner ne répond plus', todoPt('Its runner stopped answering')],
  reachChanged: ['It’s no longer reached by a runner', 'Il n’est plus joint par un runner', todoPt('It’s no longer reached by a runner')],
  nowRunner: ['It’s reached by a runner now', 'Il est maintenant joint par un runner', todoPt('It’s reached by a runner now')],
  disconnected: ['It was disconnected', 'Il a été déconnecté', todoPt('It was disconnected')],
  tooOld: ['Its CLI is too old to run', 'Sa CLI est trop ancienne pour s’exécuter', todoPt('Its CLI is too old to run')],
  /* The person's own Tuff is in its CLI's MCP settings, and the run could not keep it out. */
  yourTuffServer: [
    'Its CLI has another Tuff connection the run couldn’t keep out',
    'Sa CLI a une autre connexion Tuff que l’exécution ne pouvait pas écarter',
    todoPt('Its CLI has another Tuff connection the run couldn’t keep out'),
  ],
  unaskedTool: [
    'Its CLI used a tool without asking, so the run was stopped',
    'Sa CLI a utilisé un outil sans demander, l’exécution a donc été arrêtée',
    todoPt('Its CLI used a tool without asking, so the run was stopped'),
  ],
  otherMcp: [
    'Its CLI connected another MCP server, so the run was stopped',
    'Sa CLI a connecté un autre serveur MCP, l’exécution a donc été arrêtée',
    todoPt('Its CLI connected another MCP server, so the run was stopped'),
  ],
  /* Grok Build under careful: it runs only with “Run commands without asking” on, for now. */
  needsTrusted: [
    'Grok Build runs only with “Run commands without asking” on. Turn it on for this agent on the computer it runs on.',
    'Grok Build ne s’exécute qu’avec « Exécuter des commandes sans demander » activé. Activez-le pour cet agent sur l’ordinateur où il s’exécute.',
    todoPt('Grok Build runs only with “Run commands without asking” on. Turn it on for this agent on the computer it runs on.'),
  ],
  /* Careful, and a setting of the person's lets the CLI run tools without asking. */
  autoAllowed: [
    'Its CLI is set to use tools without asking, so the run didn’t start',
    'Sa CLI est réglée pour utiliser des outils sans demander, l’exécution n’a donc pas démarré',
    todoPt('Its CLI is set to use tools without asking, so the run didn’t start'),
  ],
  escapedRun: [
    'Its CLI tried to start work outside the run, so the run was stopped',
    'Sa CLI a voulu lancer un travail hors de l’exécution, l’exécution a donc été arrêtée',
    todoPt('Its CLI tried to start work outside the run, so the run was stopped'),
  ],
  notSignedIn: [
    'Its CLI isn’t signed in on that computer',
    'Sa CLI n’est pas connectée sur cet ordinateur',
    todoPt('Its CLI isn’t signed in on that computer'),
  ],
  /* An earlier careful run changed a file that runs things by itself in its folder, and the runner holds it. */
  folderHeld: [
    'An earlier run changed a file in its folder that runs things by itself. Check it on that computer',
    'Une exécution précédente a modifié dans son dossier un fichier qui lance des choses tout seul. Vérifiez-le sur cet ordinateur',
    todoPt('An earlier run changed a file in its folder that runs things by itself. Check it on that computer'),
  ],
  /* The person's git config pushes past the runner's lock, under a CLI with no hook. */
  pushUnlocked: [
    'Its git config on that computer pushes past the runner’s lock, so the run didn’t start. Remove the pushInsteadOf or pushurl there, or approve the push',
    'Sa configuration git sur cet ordinateur contourne le verrou de l’exécuteur, l’exécution n’a donc pas démarré. Retirez-y le pushInsteadOf ou le pushurl, ou approuvez le push',
    todoPt(
      'Its git config on that computer pushes past the runner’s lock, so the run didn’t start. Remove the pushInsteadOf or pushurl there, or approve the push',
    ),
  ],
  /* The CLI its manager chose is not on the machine that took the run. */
  cliMissing: [
    (cli: string, machine: string | null) => (machine ? `${cli} isn’t installed on ${machine}` : `${cli} isn’t installed`),
    (cli: string, machine: string | null) => (machine ? `${cli} n’est pas installé sur ${machine}` : `${cli} n’est pas installé`),
    todoPt((cli: string, machine: string | null) => (machine ? `${cli} isn’t installed on ${machine}` : `${cli} isn’t installed`)),
  ],
  /* There, and the system would not start it. */
  cliBroken: [
    (cli: string, machine: string | null) =>
      machine ? `${cli} is installed on ${machine} but won’t start` : `${cli} is installed but won’t start`,
    (cli: string, machine: string | null) =>
      machine ? `${cli} est installé sur ${machine} mais ne démarre pas` : `${cli} est installé mais ne démarre pas`,
    todoPt((cli: string, machine: string | null) =>
      machine ? `${cli} is installed on ${machine} but won’t start` : `${cli} is installed but won’t start`,
    ),
  ],
  /* A finished run's session, copied to continue it in a terminal.
     The button says what it is for; the pointer says the exact text it copies and where to run it. */
  resumeButton: ['Continue in terminal', 'Continuer dans le terminal', todoPt('Continue in terminal')],
  resumeIdButton: ['Copy session ID', 'Copier l’ID de session', todoPt('Copy session ID')],
  resume: [
    (text: string, machine: string | null) =>
      machine ? `Copies ${text} to run in a terminal on ${machine}` : `Copies ${text} to run in a terminal`,
    (text: string, machine: string | null) =>
      machine ? `Copie ${text} à lancer dans un terminal sur ${machine}` : `Copie ${text} à lancer dans un terminal`,
    todoPt((text: string, machine: string | null) =>
      machine ? `Copies ${text} to run in a terminal on ${machine}` : `Copies ${text} to run in a terminal`,
    ),
  ],
  resumeId: [
    (machine: string | null) => (machine ? `Copies this run’s session ID, to continue it on ${machine}` : 'Copies this run’s session ID'),
    (machine: string | null) =>
      machine ? `Copie l’ID de session de ce passage, pour le reprendre sur ${machine}` : 'Copie l’ID de session de ce passage',
    todoPt((machine: string | null) =>
      machine ? `Copies this run’s session ID, to continue it on ${machine}` : 'Copies this run’s session ID',
    ),
  ],
  copied: ['Copied', 'Copié', todoPt('Copied')],
  steps: [
    (n: number) => (one(n) ? `${n} step` : `${n} steps`),
    (n: number) => (one(n) ? `${n} étape` : `${n} étapes`),
    todoPt((n: number) => (one(n) ? `${n} step` : `${n} steps`)),
  ],
  showSteps: ['Show steps', 'Afficher les étapes', todoPt('Show steps')],
  hideSteps: ['Hide steps', 'Masquer les étapes', todoPt('Hide steps')],
  noSteps: ['Nothing yet.', 'Rien pour l’instant.', todoPt('Nothing yet.')],
  /* A run started in a terminal with no steps: its computer has them off, since one that sends them sends the bind's own. */
  stepsOff: [
    'That computer sends no steps. To send them, run this there:',
    'Cet ordinateur n’envoie pas d’étapes. Pour les envoyer, lancez ceci dessus :',
    todoPt('That computer sends no steps. To send them, run this there:'),
  ],
  stepsKept: ['Steps are kept for 30 days.', 'Les étapes sont conservées 30 jours.', todoPt('Steps are kept for 30 days.')],
  showMore: ['Show more', 'Afficher plus', todoPt('Show more')],
  seconds: [(n: number) => `${n} s`, (n: number) => `${n} s`, todoPt((n: number) => `${n} s`)],
  minutes: [(n: number) => `${n} min`, (n: number) => `${n} min`, todoPt((n: number) => `${n} min`)],
  hours: [
    (h: number, m: number) => (m ? `${h} h ${m} min` : `${h} h`),
    (h: number, m: number) => (m ? `${h} h ${m} min` : `${h} h`),
    todoPt((h: number, m: number) => (m ? `${h} h ${m} min` : `${h} h`)),
  ],
  tokens: [(n: string) => `${n} tokens`, (n: string) => `${n} jetons`, todoPt((n: string) => `${n} tokens`)],
  /* The agent's page. */
  agentRuns: ['Runs', 'Exécutions', todoPt('Runs')],
  noRuns: ['No runs yet.', 'Aucune exécution pour l’instant.', todoPt('No runs yet.')],
  onTask: [(handle: string) => `on ${handle}`, (handle: string) => `sur ${handle}`, todoPt((handle: string) => `on ${handle}`)],
  /* Under a room's line, while it works on a message there — `ui/chat/roomRuns.tsx`. */
  roomQueued: [
    (name: string) => `${name} will start soon`,
    (name: string) => `${name} va bientôt commencer`,
    todoPt((name: string) => `${name} will start soon`),
  ],
  /* A message handed to the run under way: its CLI reads it between steps. */
  roomHanded: [
    (name: string) => `${name} will read the message between steps`,
    (name: string) => `${name} lira le message entre deux étapes`,
    todoPt((name: string) => `${name} will read the message between steps`),
  ],
  /* A message waiting behind the run under way, for a CLI that takes none while it works. */
  roomBehind: [
    (name: string) => `${name} will read the message when it’s done`,
    (name: string) => `${name} lira le message une fois qu’il aura terminé`,
    todoPt((name: string) => `${name} will read the message when it’s done`),
  ],
  /* Waiting behind as many runs as its agent may run at once: its place in line — 1 the next to start. */
  roomInLine: [
    (name: string, place: number) => (place <= 1 ? `${name} is next in line` : `${name} is ${ordinal(place)} in line`),
    (name: string, place: number) => (place <= 1 ? `${name} est le prochain dans la file` : `${name} est ${place}e dans la file`),
    todoPt((name: string, place: number) => (place <= 1 ? `${name} is next in line` : `${name} is ${ordinal(place)} in line`)),
  ],
  roomWorking: [
    (name: string, time: string | null) => (time ? `${name} is working… · ${time}` : `${name} is working…`),
    (name: string, time: string | null) => (time ? `${name} travaille… · ${time}` : `${name} travaille…`),
    todoPt((name: string, time: string | null) => (time ? `${name} is working… · ${time}` : `${name} is working…`)),
  ],
  roomStopping: [
    (name: string) => `${name} is stopping…`,
    (name: string) => `${name} s’arrête…`,
    todoPt((name: string) => `${name} is stopping…`),
  ],
  roomStopped: [(name: string) => `${name} stopped`, (name: string) => `${name} s’est arrêté`, todoPt((name: string) => `${name} stopped`)],
  roomFailed: [
    (name: string, why: string | null) => (why ? `${name} couldn’t finish: ${why}` : `${name} couldn’t finish`),
    (name: string, why: string | null) => (why ? `${name} n’a pas pu terminer : ${why}` : `${name} n’a pas pu terminer`),
    todoPt((name: string, why: string | null) => (why ? `${name} couldn’t finish: ${why}` : `${name} couldn’t finish`)),
  ],
  roomSteps: [
    (name: string) => `What ${name} is doing`,
    (name: string) => `Ce que fait ${name}`,
    todoPt((name: string) => `What ${name} is doing`),
  ],
  /* Under a task's title on the board and the list — `ui/tasks/runLine.tsx`. Joined with " · ". */
  lineQueued: ['will start soon', 'va bientôt commencer', todoPt('will start soon')],
  lineWorking: ['working…', 'au travail…', todoPt('working…')],
  lineStopped: ['stopped', 'arrêté', todoPt('stopped')],
  linePaused: ['paused', 'en pause', todoPt('paused')],
  lineFailed: ['couldn’t finish', 'n’a pas pu terminer', todoPt('couldn’t finish')],
})
