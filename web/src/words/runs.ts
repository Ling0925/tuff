import { one, say } from '../data/words.js'
import { ordinal } from './repeat.js'

/** An agent's runs on a task, and its runner — `ui/taskDetail/runs.tsx`. */
export const RUNS = say({
  head: ['Runs', 'Exécutions', 'Execuções'],
  /* What the run is doing now, at the head of the block. */
  queued: ['Waiting for its runner', 'En attente de son runner', 'Aguardando o runner'],
  heldBudget: [
    'Waiting: this project’s AI budget for the month is used up',
    'En attente : le budget IA du projet pour ce mois est épuisé',
    'Aguardando: o orçamento de IA deste projeto para o mês acabou',
  ],
  running: [(time: string) => `Working · ${time}`, (time: string) => `Au travail · ${time}`, (time: string) => `Trabalhando · ${time}`],
  stopping: ['Stopping…', 'Arrêt en cours…', 'Parando…'],
  done: [(time: string) => `Done in ${time}`, (time: string) => `Terminé en ${time}`, (time: string) => `Concluída em ${time}`],
  failed: ['Failed', 'Échec', 'Falhou'],
  stopped: ['Stopped', 'Arrêté', 'Interrompida'],
  /* The outcome, short, in the list of runs. */
  outcomeQueued: ['Waiting', 'En attente', 'Aguardando'],
  outcomeRunning: ['Working', 'Au travail', 'Trabalhando'],
  outcomeDone: ['Done', 'Terminé', 'Concluída'],
  outcomeFailed: ['Failed', 'Échec', 'Falhou'],
  outcomeStopped: ['Stopped', 'Arrêté', 'Interrompida'],
  stop: ['Stop', 'Arrêter', 'Parar'],
  stopOf: [(name: string) => `Stop ${name}`, (name: string) => `Arrêter ${name}`, (name: string) => `Parar ${name}`],
  couldntStop: ['Couldn’t stop it. Try again.', 'Impossible de l’arrêter. Réessayez.', 'Não foi possível parar. Tente novamente.'],
  stoppedBy: [(name: string) => `Stopped by ${name}`, (name: string) => `Arrêté par ${name}`, (name: string) => `Interrompida por ${name}`],
  /* Pausing a run, and letting it go on. */
  pause: ['Pause', 'Mettre en pause', 'Pausar'],
  pauseOf: [(name: string) => `Pause ${name}`, (name: string) => `Mettre ${name} en pause`, (name: string) => `Pausar ${name}`],
  continue: ['Continue', 'Reprendre', 'Continuar'],
  continueOf: [
    (name: string) => `Let ${name} continue`,
    (name: string) => `Faire reprendre ${name}`,
    (name: string) => `Deixar ${name} continuar`,
  ],
  paused: ['Paused', 'En pause', 'Pausada'],
  outcomePaused: ['Paused', 'En pause', 'Pausada'],
  pausedBy: [
    (name: string, time: string) => `Paused by ${name} · ${time}`,
    (name: string, time: string) => `Mis en pause par ${name} · ${time}`,
    (name: string, time: string) => `Pausada por ${name} · ${time}`,
  ],
  couldntPause: [
    'Couldn’t pause it. Try again.',
    'Impossible de le mettre en pause. Réessayez.',
    'Não foi possível pausar. Tente novamente.',
  ],
  couldntContinue: [
    'Couldn’t let it continue. Try again.',
    'Impossible de le faire reprendre. Réessayez.',
    'Não foi possível retomar. Tente novamente.',
  ],
  tooMuchWaiting: [
    'It has too much work waiting. It stays paused; try again later.',
    'Il a trop de travail en attente. Il reste en pause ; réessayez plus tard.',
    'Ele tem trabalho demais esperando. Continua pausado; tente novamente mais tarde.',
  ],
  continuedBy: [(name: string) => `Continued by ${name}`, (name: string) => `Repris par ${name}`, (name: string) => `Retomada por ${name}`],
  /* Why it ran. */
  assigned: [
    (name: string) => `Given the task by ${name}`,
    (name: string) => `Tâche attribuée par ${name}`,
    (name: string) => `Tarefa atribuída por ${name}`,
  ],
  mentioned: [
    (name: string) => `Mentioned by ${name}`,
    (name: string) => `Mentionné par ${name}`,
    (name: string) => `Mencionado por ${name}`,
  ],
  answered: [(name: string) => `Answered by ${name}`, (name: string) => `Réponse de ${name}`, (name: string) => `Resposta de ${name}`],
  /* Nobody woke it: somebody started it in a terminal, and its CLI's hooks said its work. */
  inTerminal: ['Started in a terminal', 'Lancé dans un terminal', 'Iniciada em um terminal'],
  inTerminalOn: [
    (machine: string) => `Started in a terminal on ${machine}`,
    (machine: string) => `Lancé dans un terminal sur ${machine}`,
    (machine: string) => `Iniciada em um terminal em ${machine}`,
  ],
  /* Why it failed, when Tuff knows. */
  runnerLost: ['Its runner stopped answering', 'Son runner ne répond plus', 'O runner parou de responder'],
  reachChanged: ['It’s no longer reached by a runner', 'Il n’est plus joint par un runner', 'Ele não é mais acionado por um runner'],
  nowRunner: ['It’s reached by a runner now', 'Il est maintenant joint par un runner', 'Agora ele é acionado por um runner'],
  disconnected: ['It was disconnected', 'Il a été déconnecté', 'Ele foi desconectado'],
  tooOld: ['Its CLI is too old to run', 'Sa CLI est trop ancienne pour s’exécuter', 'A CLI dele é antiga demais para executar'],
  /* The person's own Tuff is in its CLI's MCP settings, and the run could not keep it out. */
  yourTuffServer: [
    'Its CLI has another Tuff connection the run couldn’t keep out',
    'Sa CLI a une autre connexion Tuff que l’exécution ne pouvait pas écarter',
    'A CLI dele tem outra conexão com o Tuff que a execução não conseguiu bloquear',
    '它的 CLI 中有一个此次运行无法排除的其他 Tuff 连接',
  ],
  unaskedTool: [
    'Its CLI used a tool without asking, so the run was stopped',
    'Sa CLI a utilisé un outil sans demander, l’exécution a donc été arrêtée',
    'A CLI dele usou uma ferramenta sem pedir, então a execução foi interrompida',
    '它的 CLI 未经询问使用了工具，因此此次运行已停止',
  ],
  otherMcp: [
    'Its CLI connected another MCP server, so the run was stopped',
    'Sa CLI a connecté un autre serveur MCP, l’exécution a donc été arrêtée',
    'A CLI dele conectou outro servidor MCP, então a execução foi interrompida',
    '它的 CLI 连接了另一个 MCP 服务器，因此此次运行已停止',
  ],
  /* Grok Build under careful: it runs only with “Run commands without asking” on, for now. */
  needsTrusted: [
    'Grok Build runs only with “Run commands without asking” on. Turn it on for this agent on the computer it runs on.',
    'Grok Build ne s’exécute qu’avec « Exécuter des commandes sans demander » activé. Activez-le pour cet agent sur l’ordinateur où il s’exécute.',
    'O Grok Build só funciona com “Executar comandos sem perguntar” ativado. Ative isso para este agente no computador em que ele roda.',
    'Grok Build 仅在开启“Run commands without asking”时运行。请在这台 Mac 上为此代理开启。',
  ],
  /* Careful, and a setting of the person's lets the CLI run tools without asking. */
  autoAllowed: [
    'Its CLI is set to use tools without asking, so the run didn’t start',
    'Sa CLI est réglée pour utiliser des outils sans demander, l’exécution n’a donc pas démarré',
    'A CLI dele está configurada para usar ferramentas sem pedir, então a execução não começou',
    '它的 CLI 被设置为未经询问使用工具，因此此次运行未开始',
  ],
  escapedRun: [
    'Its CLI tried to start work outside the run, so the run was stopped',
    'Sa CLI a voulu lancer un travail hors de l’exécution, l’exécution a donc été arrêtée',
    'A CLI dele tentou iniciar um trabalho fora da execução, então a execução foi interrompida',
    '它的 CLI 试图在此次运行之外启动工作，因此此次运行已停止',
  ],
  notSignedIn: [
    'Its CLI isn’t signed in on that computer',
    'Sa CLI n’est pas connectée sur cet ordinateur',
    'A CLI dele não está conectada nesse computador',
    '它的 CLI 未在该电脑上登录',
  ],
  /* An earlier careful run changed a file that runs things by itself in its folder, and the runner holds it. */
  folderHeld: [
    'An earlier run changed a file in its folder that runs things by itself. Check it on that computer',
    'Une exécution précédente a modifié dans son dossier un fichier qui lance des choses tout seul. Vérifiez-le sur cet ordinateur',
    'Uma execução anterior alterou um arquivo na pasta dele que executa coisas sozinho. Verifique nesse computador',
    '之前的运行更改了其文件夹中会自动执行操作的文件。请在那台电脑上检查',
  ],
  /* The person's git config pushes past the runner's lock, under a CLI with no hook. */
  pushUnlocked: [
    'Its git config on that computer pushes past the runner’s lock, so the run didn’t start. Remove the pushInsteadOf or pushurl there, or approve the push',
    'Sa configuration git sur cet ordinateur contourne le verrou de l’exécuteur, l’exécution n’a donc pas démarré. Retirez-y le pushInsteadOf ou le pushurl, ou approuvez le push',
    'A configuração do git nesse computador faz push contornando o bloqueio do runner, então a execução não começou. Remova o pushInsteadOf ou o pushurl de lá, ou aprove o push',
  ],
  /* The CLI its manager chose is not on the machine that took the run. */
  cliMissing: [
    (cli: string, machine: string | null) => (machine ? `${cli} isn’t installed on ${machine}` : `${cli} isn’t installed`),
    (cli: string, machine: string | null) => (machine ? `${cli} n’est pas installé sur ${machine}` : `${cli} n’est pas installé`),
    (cli: string, machine: string | null) => (machine ? `${cli} não está instalado em ${machine}` : `${cli} não está instalado`),
  ],
  /* There, and the system would not start it. */
  cliBroken: [
    (cli: string, machine: string | null) =>
      machine ? `${cli} is installed on ${machine} but won’t start` : `${cli} is installed but won’t start`,
    (cli: string, machine: string | null) =>
      machine ? `${cli} est installé sur ${machine} mais ne démarre pas` : `${cli} est installé mais ne démarre pas`,
    (cli: string, machine: string | null) =>
      machine ? `${cli} está instalado em ${machine}, mas não inicia` : `${cli} está instalado, mas não inicia`,
  ],
  /* A finished run's session, copied to continue it in a terminal.
     The button says what it is for; the pointer says the exact text it copies and where to run it. */
  resumeButton: ['Continue in terminal', 'Continuer dans le terminal', 'Continuar no terminal'],
  resumeIdButton: ['Copy session ID', 'Copier l’ID de session', 'Copiar ID da sessão'],
  resume: [
    (text: string, machine: string | null) =>
      machine ? `Copies ${text} to run in a terminal on ${machine}` : `Copies ${text} to run in a terminal`,
    (text: string, machine: string | null) =>
      machine ? `Copie ${text} à lancer dans un terminal sur ${machine}` : `Copie ${text} à lancer dans un terminal`,
    (text: string, machine: string | null) =>
      machine ? `Copia ${text} para executar em um terminal em ${machine}` : `Copia ${text} para executar em um terminal`,
  ],
  resumeId: [
    (machine: string | null) => (machine ? `Copies this run’s session ID, to continue it on ${machine}` : 'Copies this run’s session ID'),
    (machine: string | null) =>
      machine ? `Copie l’ID de session de ce passage, pour le reprendre sur ${machine}` : 'Copie l’ID de session de ce passage',
    (machine: string | null) =>
      machine ? `Copia o ID da sessão desta execução, para continuá-la em ${machine}` : 'Copia o ID da sessão desta execução',
  ],
  copied: ['Copied', 'Copié', 'Copiado'],
  steps: [
    (n: number) => (one(n) ? `${n} step` : `${n} steps`),
    (n: number) => (one(n) ? `${n} étape` : `${n} étapes`),
    (n: number) => (one(n) ? `${n} etapa` : `${n} etapas`),
  ],
  showSteps: ['Show steps', 'Afficher les étapes', 'Mostrar etapas'],
  hideSteps: ['Hide steps', 'Masquer les étapes', 'Ocultar etapas'],
  noSteps: ['Nothing yet.', 'Rien pour l’instant.', 'Nada ainda.'],
  /* A run started in a terminal with no steps: its computer has them off, since one that sends them sends the bind's own. */
  stepsOff: [
    'That computer sends no steps. To send them, run this there:',
    'Cet ordinateur n’envoie pas d’étapes. Pour les envoyer, lancez ceci dessus :',
    'Esse computador não envia etapas. Para enviá-las, execute isto lá:',
  ],
  stepsKept: ['Steps are kept for 30 days.', 'Les étapes sont conservées 30 jours.', 'As etapas ficam guardadas por 30 dias.'],
  showMore: ['Show more', 'Afficher plus', 'Mostrar mais'],
  /* Scheduled runs in a row that left no comment, as one line. */
  quietRuns: [
    (n: number) => `${n} runs with nothing to report`,
    (n: number) => `${n} exécutions sans rien à signaler`,
    (n: number) => `${n} execuções sem nada a relatar`,
  ],
  seconds: [(n: number) => `${n} s`, (n: number) => `${n} s`, (n: number) => `${n} s`],
  minutes: [(n: number) => `${n} min`, (n: number) => `${n} min`, (n: number) => `${n} min`],
  hours: [
    (h: number, m: number) => (m ? `${h} h ${m} min` : `${h} h`),
    (h: number, m: number) => (m ? `${h} h ${m} min` : `${h} h`),
    (h: number, m: number) => (m ? `${h} h ${m} min` : `${h} h`),
  ],
  tokens: [(n: string) => `${n} tokens`, (n: string) => `${n} jetons`, (n: string) => `${n} tokens`],
  /* The agent's page. */
  agentRuns: ['Runs', 'Exécutions', 'Execuções'],
  noRuns: ['No runs yet.', 'Aucune exécution pour l’instant.', 'Nenhuma execução ainda.'],
  onTask: [(handle: string) => `on ${handle}`, (handle: string) => `sur ${handle}`, (handle: string) => `em ${handle}`],
  /* Under a room's line, while it works on a message there — `ui/chat/roomRuns.tsx`. */
  roomQueued: [
    (name: string) => `${name} will start soon`,
    (name: string) => `${name} va bientôt commencer`,
    (name: string) => `${name} vai começar em breve`,
  ],
  /* A message handed to the run under way: its CLI reads it between steps. */
  roomHanded: [
    (name: string) => `${name} will read the message between steps`,
    (name: string) => `${name} lira le message entre deux étapes`,
    (name: string) => `${name} vai ler a mensagem entre uma etapa e outra`,
  ],
  /* A message waiting behind the run under way, for a CLI that takes none while it works. */
  roomBehind: [
    (name: string) => `${name} will read the message when it’s done`,
    (name: string) => `${name} lira le message une fois qu’il aura terminé`,
    (name: string) => `${name} vai ler a mensagem quando terminar`,
  ],
  /* Waiting behind as many runs as its agent may run at once: its place in line — 1 the next to start. */
  roomInLine: [
    (name: string, place: number) => (place <= 1 ? `${name} is next in line` : `${name} is ${ordinal(place)} in line`),
    (name: string, place: number) => (place <= 1 ? `${name} est le prochain dans la file` : `${name} est ${place}e dans la file`),
    (name: string, place: number) => (place <= 1 ? `${name} é o próximo da fila` : `${name} é o ${place}º da fila`),
  ],
  roomWorking: [
    (name: string, time: string | null) => (time ? `${name} is working… · ${time}` : `${name} is working…`),
    (name: string, time: string | null) => (time ? `${name} travaille… · ${time}` : `${name} travaille…`),
    (name: string, time: string | null) => (time ? `${name} está trabalhando… · ${time}` : `${name} está trabalhando…`),
  ],
  roomStopping: [
    (name: string) => `${name} is stopping…`,
    (name: string) => `${name} s’arrête…`,
    (name: string) => `${name} está parando…`,
  ],
  roomStopped: [(name: string) => `${name} stopped`, (name: string) => `${name} s’est arrêté`, (name: string) => `${name} parou`],
  roomFailed: [
    (name: string, why: string | null) => (why ? `${name} couldn’t finish: ${why}` : `${name} couldn’t finish`),
    (name: string, why: string | null) => (why ? `${name} n’a pas pu terminer : ${why}` : `${name} n’a pas pu terminer`),
    (name: string, why: string | null) => (why ? `${name} não conseguiu terminar: ${why}` : `${name} não conseguiu terminar`),
  ],
  roomSteps: [
    (name: string) => `What ${name} is doing`,
    (name: string) => `Ce que fait ${name}`,
    (name: string) => `O que ${name} está fazendo`,
  ],
  /* Under a task's title on the board and the list — `ui/tasks/runLine.tsx`. Joined with " · ". */
  lineQueued: ['will start soon', 'va bientôt commencer', 'vai começar em breve'],
  lineWorking: ['working…', 'au travail…', 'trabalhando…'],
  lineStopped: ['stopped', 'arrêté', 'parado'],
  linePaused: ['paused', 'en pause', 'pausado'],
  lineFailed: ['couldn’t finish', 'n’a pas pu terminer', 'não conseguiu terminar'],
})
