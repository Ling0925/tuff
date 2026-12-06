import { one, onLinuxApp, orList, say } from '../data/words.js'

/** Agents — `ui/Agents.tsx`. */
export const AGENTS = say({
  head: ['Agents', 'Agents'],
  message: ['Message', 'Envoyer un message'],
  about: [
    'Give a task to an agent, or mention it, and it gets to work. It can only work in the projects you choose, with your permissions there.',
    'Attribuez une tâche à un agent, ou mentionnez-le, et il se met au travail. Il ne travaille que dans les projets que vous choisissez, avec vos autorisations.',
  ],
  connect: ['Connect an agent', 'Connecter un agent'],
  connecting: ['Connecting…', 'Connexion…'],
  connectShort: ['Connect', 'Connecter'],
  defaultName: ['AI Agent', 'Agent IA'],
  namePlaceholder: ['What it’s called here', 'Son nom ici'],
  findProject: ['Find a project', 'Trouver un projet'],
  setUp: ['Setting it up', 'Mise en place'],
  reachMcp: ['MCP', 'MCP'],
  /* One short line under each way it is reached — the picker in the
     connect window and on its page. */
  reachMcpLine: ['It comes for its tasks', 'Il prend ses tâches'],
  otherClient: ['Other', 'Autre'],
  stepServer: [
    'Add Tuff to your agent as an MCP server, with the token above.',
    'Ajoutez Tuff à votre agent comme serveur MCP, avec le jeton ci-dessus.',
  ],
  stepServerLater: [
    'Add Tuff to your agent as an MCP server, with the token Tuff showed when it was connected.',
    'Ajoutez Tuff à votre agent comme serveur MCP, avec le jeton affiché par Tuff à la connexion.',
  ],
  stepPrompt: [
    'Tell it how to work on its tasks — the prompt below.',
    'Dites-lui comment travailler sur ses tâches — le prompt ci-dessous.',
  ],
  stepWakeClaude: [
    'Run it when you like, or keep it going: in Claude Code, /loop 15m followed by the prompt.',
    'Lancez-le quand vous voulez, ou laissez-le tourner : dans Claude Code, /loop 15m suivi du prompt.',
  ],
  stepWake: [
    'Run it when you like, or on a schedule. It takes what was given to it since.',
    'Lancez-le quand vous voulez, ou à intervalles réguliers. Il prend ce qui lui a été attribué entre-temps.',
  ],
  serverLabel: ['MCP server', 'Serveur MCP'],
  promptLabel: ['Prompt', 'Prompt'],
  pluginLabel: ['Or the Tuff plugin, in place of the MCP server', 'Ou le plugin Tuff, à la place du serveur MCP'],
  pluginLine: [
    'It also shows the agent’s steps on its task, and stops it when someone presses Stop.',
    'Il affiche aussi les étapes de l’agent sur sa tâche, et l’arrête quand quelqu’un appuie sur Arrêter.',
  ],
  pluginAlone: [
    'If Tuff is already connected to this agent another way, by hand or through claude.ai, remove that connection first. Otherwise the agent may use it and work under its name.',
    'Si Tuff est déjà connecté à cet agent d’une autre façon, à la main ou via claude.ai, supprimez d’abord cette connexion. Sinon l’agent risque de l’utiliser et de travailler sous son nom.',
  ],
  codexEnvLine: [
    'Every program your shell starts can read this variable, and the token in it.',
    'Tous les programmes que lance votre shell peuvent lire cette variable, et le jeton qu’elle contient.',
  ],
  stepsLabel: ['Show its steps on the task', 'Afficher ses étapes sur la tâche'],
  stepsLine: [
    'Off until you turn it on, on your computer. Tuff then shows the steps it takes, the files it changes and the commands it runs. Nothing it reads leaves your computer.',
    'Désactivé tant que vous ne l’activez pas sur votre ordinateur. Tuff affiche alors ses étapes, les fichiers qu’il modifie et les commandes qu’il lance. Rien de ce qu’il lit ne quitte votre ordinateur.',
  ],
  copyToken: [
    'Copy the token now — it won’t be shown again. It’s already in the setup below.',
    'Copiez le jeton maintenant : il ne sera plus affiché. Il figure déjà dans la configuration ci-dessous.',
  ],
  reachWebhookLine: ['Tuff calls its address', 'Tuff appelle son adresse'],
  /* Short enough for a third of the connect window; the line says whose. */
  reachRoutine: ['Routine', 'Routine'],
  reachRoutineLine: ['Tuff wakes Claude Code', 'Tuff réveille Claude Code'],
  /* What happens after Connect, for an agent through MCP. */
  mcpHow: ['How it connects', 'Comment il se connecte'],
  mcpStepConnect: ['Connect', 'Connectez-le'],
  mcpStepToken: [
    'You get its token, shown once, and a ready setup.',
    'Vous recevez son jeton, affiché une seule fois, et une configuration prête.',
  ],
  mcpStepServerHead: ['Add Tuff as an MCP server', 'Ajoutez Tuff comme serveur MCP'],
  mcpStepServer: ['In your agent, with that token.', 'Dans votre agent, avec ce jeton.'],
  mcpStepRunHead: ['Run it with the prompt', 'Lancez-le avec le prompt'],
  mcpStepRun: [
    'It takes its tasks and reports back. Tuff sends it nothing.',
    'Il prend ses tâches et en rend compte. Tuff ne lui envoie rien.',
  ],
  /* Changing it on its page. */
  reachSave: ['Save', 'Enregistrer'],
  reachCancel: ['Cancel', 'Annuler'],
  reachSaving: ['Saving…', 'Enregistrement…'],
  reachKeyCleared: ['Saving removes the saved Authorization header.', 'L’enregistrement retire l’en-tête Authorization enregistré.'],
  reachNewSecretAhead: [
    'You’ll get a new webhook secret, and the old one stops working.',
    'Vous recevrez un nouveau secret de webhook, et l’ancien cessera de fonctionner.',
  ],
  reachToMcp: [
    'Tuff stops calling it, and removes its URL and Authorization header.',
    'Tuff cesse de l’appeler, et retire son URL et son en-tête Authorization.',
  ],
  reachNewSecret: [
    'Copy the secret now — it won’t be shown again. It checks that a webhook came from Tuff.',
    'Copiez le secret maintenant\u00a0: il ne sera plus affiché. Il vérifie qu’un webhook vient bien de Tuff.',
  ],
  reachSecretFor: [(name: string) => `Webhook secret for ${name}`, (name: string) => `Secret du webhook de ${name}`],
  couldntReach: ['Couldn’t change how it’s reached. Try again.', 'Impossible de changer la façon de le joindre. Réessayez.'],
  projectsWebhook: ['Where it works. It can do there what you can.', 'Là où il travaille. Il peut y faire ce que vous pouvez.'],
  name: ['Name', 'Nom'],
  projects: ['Projects', 'Projets'],
  webhook: ['Webhook URL', 'URL du webhook'],
  webhookHint: [
    'Where Tuff sends a task given to the agent, or a mention of it. Signed, like every webhook.',
    'L’adresse où Tuff envoie une tâche attribuée à l’agent, ou une mention. Signé, comme chaque webhook.',
  ],
  connectedBy: [(who: string) => `Connected by ${who}`, (who: string) => `Connecté par ${who}`],
  inProjects: [(n: number) => `${n} ${one(n) ? 'project' : 'projects'}`, (n: number) => `${n} ${one(n) ? 'projet' : 'projets'}`],
  activeAgo: [(when: string) => `active ${when}`, (when: string) => `actif ${when}`],
  neverActive: ['not active yet', 'pas encore actif'],
  disconnect: ['Disconnect', 'Déconnecter'],
  disconnectName: [(name: string) => `Disconnect ${name}?`, (name: string) => `Déconnecter ${name} ?`],
  disconnectSays: [
    'It comes off its open tasks right away, and its token and webhook stop working.',
    'Il est retiré de ses tâches en cours immédiatement, et son jeton et son webhook cessent de fonctionner.',
  ],
  noneYet: ['No agents yet.', 'Aucun agent pour l’instant.'],
  ready: [(name: string) => `${name} is connected`, (name: string) => `${name} est connecté`],
  copyBoth: [
    'Copy these now — they won’t be shown again. The token lets the agent read and write in its projects through MCP; the secret checks that a webhook came from Tuff.',
    'Copiez-les maintenant\u00a0: ils ne seront plus affichés. Le jeton permet à l’agent de lire et d’écrire dans ses projets via MCP\u00a0; le secret vérifie qu’un webhook vient bien de Tuff.',
  ],
  token: ['Token', 'Jeton'],
  secret: ['Webhook secret', 'Secret du webhook'],
  done: ['Done', 'Terminé'],
  reachWebhook: ['Webhook', 'Webhook'],
  reachedHead: ['How it’s reached', 'Comment il est joint'],
  /* Read only or full access. */
  accessHead: ['Access', 'Accès'],
  fullAccess: ['Full access', 'Accès complet'],
  readOnly: ['Read only', 'Lecture seule'],
  fullAccessHint: [
    'It can read and change what its projects hold, with the permissions it has there.',
    'Il peut lire et modifier ce que contiennent ses projets, avec les autorisations qu’il y a.',
  ],
  readOnlyHint: [
    'It can read its projects and can’t change anything: no tasks, comments, files or messages.',
    'Il peut lire ses projets et ne peut rien modifier : ni tâches, ni commentaires, ni fichiers, ni messages.',
  ],
  makeReadOnly: ['Make read only', 'Passer en lecture seule'],
  onlyConnectorWidens: [
    (name: string) => `Only ${name} can give it full access again.`,
    (name: string) => `Seul ${name} peut lui redonner l’accès complet.`,
  ],
  accessFailed: ['Couldn’t change its access. Try again.', 'Impossible de modifier son accès. Réessayez.'],
  /* Standing approvals. */
  allowsHead: ['Allowed without asking', 'Autorisé sans demander'],
  allowsBy: [
    (project: string, who: string, when: string) => `${project} · allowed by ${who}, ${when}`,
    (project: string, who: string, when: string) => `${project} · autorisé par ${who}, ${when}`,
  ],
  allowsTakeBack: ['Take back', 'Retirer'],
  allowsTakeBackOf: [(kind: string) => `Take back ${kind}`, (kind: string) => `Retirer ${kind}`],
  couldntTakeBack: ['Couldn’t take it back. Try again.', 'Impossible de le retirer. Réessayez.'],
  allowsNone: [
    'Nothing yet. Approve always on a request adds it here.',
    'Rien pour l’instant. « Toujours approuver » sur une demande l’ajoute ici.',
  ],
  holdsRunner: [
    'Its runner refuses pushing, merging and deleting branches until someone approves.',
    'Son exécuteur refuse les push, les fusions et la suppression de branches tant que personne n’a approuvé.',
  ],
  holdsNot: [
    'Tuff records approvals. The agent’s own setup decides whether it waits for them.',
    'Tuff enregistre les autorisations. C’est la configuration de l’agent qui décide s’il les attend.',
  ],
  /* Whom it takes work from. */
  givesHead: ['Who can give it work', 'Qui peut lui confier du travail'],
  givesMe: ['Only me', 'Moi seulement'],
  givesMeLine: ['Others can’t assign or mention it', 'Les autres ne peuvent ni l’attribuer ni le mentionner'],
  givesOnly: [(name: string) => `Only ${name}`, (name: string) => `Seulement ${name}`],
  givesOnlyLine: [
    (name: string) => `Only ${name} can assign or mention it`,
    (name: string) => `Seul ${name} peut l’attribuer ou le mentionner`,
  ],
  givesProject: ['Everyone on its projects', 'Tout le monde sur ses projets'],
  givesProjectLine: ['Anyone who can assign tasks there', 'Toute personne pouvant y attribuer des tâches'],
  givesHint: [
    'It runs where you run it, with your access there. Tasks it already has stay on it.',
    'Il s’exécute là où vous le lancez, avec vos accès. Les tâches qu’il a déjà lui restent attribuées.',
  ],
  /* Under the choice while it runs Antigravity and anybody but its connector may give it work. */
  givesAgyShared: [
    'Google’s terms don’t allow one Antigravity subscription to be shared between people.',
    'Les conditions de Google n’autorisent pas le partage d’un abonnement Antigravity entre plusieurs personnes.',
  ],
  couldntChangeGives: [
    'Couldn’t change who can give it work. Try again.',
    'Impossible de modifier qui peut lui confier du travail. Réessayez.',
  ],
  /* Chosen people. */
  givesChosen: ['Chosen people', 'Personnes choisies'],
  givesChosenLine: ['You and the people you pick', 'Vous et les personnes que vous choisissez'],
  /** Who it takes work from, its connector first: *Yuri, Sam and Ana*, or *Yuri and 4 others* past three. */
  chosenSummary: [
    (names: string[]) =>
      names.length > 3
        ? `${names[0]} and ${names.length - 1} others`
        : names.length > 1
          ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
          : (names[0] ?? ''),
    (names: string[]) =>
      names.length > 3
        ? `${names[0]} et ${names.length - 1} autres personnes`
        : names.length > 1
          ? `${names.slice(0, -1).join(', ')} et ${names.at(-1)}`
          : (names[0] ?? ''),
  ],
  givesChosenOfLine: ['They can assign or mention it', 'Ces personnes peuvent l’attribuer ou le mentionner'],
  chosenFind: ['Find a person', 'Trouver une personne'],
  chosenNoneFound: ['Nobody on its projects by that name.', 'Personne de ce nom sur ses projets.'],
  /** Beside its connector in the picker, ticked and not to be unticked. */
  chosenAlways: ['Always', 'Toujours'],
  chosenTick: [(name: string) => `Can give it work: ${name}`, (name: string) => `Peut lui confier du travail : ${name}`],
  couldntChangePeople: ['Couldn’t change the people. Try again.', 'Impossible de modifier les personnes. Réessayez.'],
  /* Its page in tabs. */
  tabs: ['Agent', 'Agent'],
  tabOverview: ['Overview', 'Aperçu'],
  tabSettings: ['Settings', 'Paramètres'],
  tabCapabilities: ['Capabilities', 'Capacités'],
  descriptionLabel: ['Description', 'Description'],
  descriptionPlaceholder: ['What it’s for', 'À quoi il sert'],
  couldntSaveDescription: ['Couldn’t save the description. Try again.', 'Impossible d’enregistrer la description. Réessayez.'],
  /* Its own instructions, on Settings. */
  instructionsHead: ['Instructions', 'Instructions'],
  instructionsPlaceholder: [
    'How this agent works: its role, what it checks, what it leaves alone',
    'Comment travaille cet agent : son rôle, ce qu’il vérifie, ce qu’il ne touche pas',
  ],
  instructionsHint: [
    'Sent to the agent with every task, after the task itself and the project’s instructions for agents. Up to 4,000 characters. Everyone in the workspace can read these. Don’t put keys or passwords here.',
    'Envoyées à l’agent avec chaque tâche, après la tâche elle-même et les instructions du projet pour les agents. Jusqu’à 4 000 caractères. Tout le monde dans l’espace de travail peut les lire. N’y mettez ni clés ni mots de passe.',
  ],
  noInstructions: ['No instructions yet.', 'Pas encore d’instructions.'],
  couldntSaveInstructions: ['Couldn’t save the instructions. Try again.', 'Impossible d’enregistrer les instructions. Réessayez.'],
  /* Its memory, on Settings under Instructions. */
  memoryHead: ['Memory', 'Mémoire'],
  memoryHint: [
    'Notes the agent keeps between runs, one document in each project. Anyone on the project can read and correct them.',
    'Les notes que l’agent garde d’une exécution à l’autre, un document par projet. Tout le monde sur le projet peut les lire et les corriger.',
  ],
  memoryNone: ['None yet', 'Aucune pour l’instant'],
  memoryNoProjects: ['It isn’t on any of your projects.', 'Il n’est sur aucun de vos projets.'],
  memoryOpen: [(name: string) => `Open ${name}`, (name: string) => `Ouvrir ${name}`],
  /* How it runs, for an agent reached by a runner. */
  runtimeHead: ['Runtime', 'Exécution'],
  cliLabel: ['CLI', 'CLI'],
  cliHint: ['What it starts for each task', 'Ce qu’il lance pour chaque tâche'],
  cliNotHeard: [
    'What it starts for each task. Its runner hasn’t said yet what’s on its computer.',
    'Ce qu’il lance pour chaque tâche. Son runner n’a pas encore indiqué ce qu’il y a sur son ordinateur.',
  ],
  /* No restart: the runner looks again every minute while one is missing (`runner.js`, `recheck`). */
  cliInstall: [
    (name: string, how: string) => `${name} isn’t on its computer yet. Install it with ${how}.`,
    (name: string, how: string) => `${name} n’est pas encore sur son ordinateur. Installez-le avec ${how}.`,
  ],
  cliInstallHelp: ['How to install', 'Comment l’installer'],
  /* There and not starting — a self-update cut off halfway. Its installer won't write over it, so the fix moves it aside first. */
  cliBroken: [
    (name: string, fix: string) => `${name} is installed but won’t start. Reinstall it with ${fix}.`,
    (name: string, fix: string) => `${name} est installé mais ne démarre pas. Réinstallez-le avec ${fix}.`,
  ],
  cliFixHelp: ['How to fix', 'Comment le réparer'],
  cliWontStart: [(machine: string) => `Won’t start on ${machine}`, (machine: string) => `Ne démarre pas sur ${machine}`],
  cliNotThere: [(machine: string) => `Not on ${machine}`, (machine: string) => `Absent de ${machine}`],
  /* Grok Build runs only with the Mac's “Run commands without asking” on, for now. */
  cliNeedsTrusted: ['Grok Build needs “Run commands without asking”.', 'Grok Build a besoin de « Exécuter des commandes sans demander ».'],
  cliNotSeen: ['Not found yet', 'Pas encore trouvé'],
  modelLabel: ['Model', 'Modèle'],
  modelHint: ['Leave empty for its default', 'Laissez vide pour le modèle par défaut'],
  modelDefault: [(cli: string) => `${cli} default`, (cli: string) => `Par défaut de ${cli}`],
  modelBad: ['Letters, digits and . _ : / - only', 'Lettres, chiffres et . _ : / - uniquement'],
  modelFromList: [
    (cli: string, machine: string) => `The models ${cli} offers on ${machine}`,
    (cli: string, machine: string) => `Les modèles que propose ${cli} sur ${machine}`,
  ],
  modelNotInList: [(cli: string) => `Not in ${cli}’s list`, (cli: string) => `Absent de la liste de ${cli}`],
  modelOther: ['Other…', 'Autre…'],
  modelOtherHint: ['Type the model’s ID', 'Saisissez l’ID du modèle'],
  modelIdPlaceholder: ['Model ID', 'ID du modèle'],
  thinkingLabel: ['Thinking', 'Réflexion'],
  thinkingHint: ['How hard it thinks', 'Avec quelle intensité il réfléchit'],
  thinkingDefault: ['Default', 'Par défaut'],
  thinkingLow: ['Low', 'Faible'],
  thinkingMedium: ['Medium', 'Moyenne'],
  thinkingHigh: ['High', 'Élevée'],
  thinkingMax: ['Max', 'Max'],
  atOnceLabel: ['At once', 'En parallèle'],
  atOnceHint: ['How many tasks it works on at the same time', 'Combien de tâches il traite en même temps'],
  atOnceFewer: ['Fewer', 'Moins'],
  atOnceMore: ['More', 'Plus'],
  couldntSaveRuntime: ['Couldn’t save it. Try again.', 'Impossible d’enregistrer. Réessayez.'],
  /* The group of what the desktop app keeps for the agent: this Mac, or on Linux this computer. */
  onThisMac: onLinuxApp() ? ['On this computer', 'Sur cet ordinateur'] : ['On this Mac', 'Sur ce Mac'],
  /* What its CLI has on the machine — Capabilities. */
  capsHint: [
    'What its runner last said it found. Names only.',
    'Ce que son runner a trouvé lors de son dernier signalement. Les noms seulement.',
  ],
  capsNotYet: ['Its runner hasn’t said yet.', 'Son runner ne l’a pas encore indiqué.'],
  skillsHead: ['Skills', 'Compétences'],
  mcpHead: ['MCP servers', 'Serveurs MCP'],
  capsNone: ['None', 'Aucun'],
  mcpOurs: ['Turned off for runs: it is this Tuff', 'Désactivé pour les exécutions : c’est ce Tuff'],
  people: ['People', 'Personnes'],
  copy: ['Copy', 'Copier'],
  copied: ['Copied', 'Copié'],
  couldntConnect: ['Couldn’t connect the agent. Try again.', 'Impossible de connecter l’agent. Réessayez.'],
  couldntDisconnect: ['Couldn’t disconnect. Try again.', 'Impossible de déconnecter. Réessayez.'],
  nameLabel: ['Agent name', 'Nom de l’agent'],
  couldntRename: ['Couldn’t rename it. Try again.', 'Impossible de le renommer. Réessayez.'],
  newToken: ['New token', 'Nouveau jeton'],
  /** Its tokens ended and its webhook off: a new token starts it again. */
  stopped: ['Stopped', 'Arrêté'],
  /** Its webhook, turned off when its account changed hands. */
  reachStopped: [
    'Nothing is sent to this agent. Its address was set before your account changed hands. Enter the address again to start sending, with a new secret.',
    'Rien n’est envoyé à cet agent. Son adresse a été définie avant que votre compte change de main. Saisissez de nouveau l’adresse pour reprendre les envois, avec un nouveau secret.',
  ],
  newTokenAsk: [(name: string) => `Make a new token for ${name}?`, (name: string) => `Créer un nouveau jeton pour ${name} ?`],
  newTokenFor: [(name: string) => `New token for ${name}`, (name: string) => `Nouveau jeton pour ${name}`],
  newTokenSays: [
    'The old token stops working now. The agent keeps its projects and tasks, and works again once you give it the new token.',
    'L’ancien jeton cesse de fonctionner tout de suite. L’agent garde ses projets et ses tâches, et fonctionne à nouveau dès que vous lui donnez le nouveau jeton.',
  ],
  newTokenGo: ['Make new token', 'Créer le jeton'],
  couldntNewToken: ['Couldn’t make a new token. Try again.', 'Impossible de créer un nouveau jeton. Réessayez.'],
  /* Its page. */
  pictureOf: [(name: string) => `Picture for ${name}`, (name: string) => `Photo de ${name}`],
  uploadPicture: ['Upload picture', 'Importer une photo'],
  changePicture: ['Change picture', 'Changer la photo'],
  removePicture: ['Remove picture', 'Retirer la photo'],
  avatar: ['Avatar', 'Avatar'],
  robot: [(n: number) => `Robot ${n}`, (n: number) => `Robot ${n}`],
  initials: ['Initials', 'Initiales'],
  couldntChangeAvatar: ['Couldn’t change the avatar. Try again.', 'Impossible de changer l’avatar. Réessayez.'],
  uploading: ['Uploading…', 'Importation…'],
  couldntUpload: ['Couldn’t upload. Try again.', 'Impossible d’importer. Réessayez.'],
  noProjects: ['Not in any projects.', 'Dans aucun projet.'],
  addToProject: ['Add to a project', 'Ajouter à un projet'],
  removeFrom: [(project: string) => `Remove from ${project}`, (project: string) => `Retirer de ${project}`],
  couldntAdd: ['Couldn’t add it to the project. Try again.', 'Impossible de l’ajouter au projet. Réessayez.'],
  couldntRemove: ['Couldn’t remove it from the project. Try again.', 'Impossible de le retirer du projet. Réessayez.'],
  /* Tuff's connector signed in as it. */
  signedInHead: ['Signed in through Tuff’s connector', 'Connecté via le connecteur de Tuff'],
  signedInBy: [(who: string, when: string) => `By ${who} · ${when}`, (who: string, when: string) => `Par ${who} · ${when}`],
  endConnection: ['Disconnect', 'Déconnecter'],
  endConnectionOf: [(client: string) => `Disconnect ${client}`, (client: string) => `Déconnecter ${client}`],
  couldntEndConnection: ['Couldn’t disconnect it. Try again.', 'Impossible de le déconnecter. Réessayez.'],
  /* A runner on its connector's computer. */
  reachRunner: ['Runner', 'Runner'],
  reachRunnerLine: ['Runs on your computer', 'Tourne sur votre ordinateur'],
  runnerHow: ['How it runs', 'Comment il tourne'],
  runnerStepConnect: ['Connect', 'Connectez-le'],
  runnerStepToken: [
    'You get its token, shown once, and the command to run.',
    'Vous recevez son jeton, affiché une seule fois, et la commande à lancer.',
  ],
  runnerStepRunHead: ['Run the command on your computer', 'Lancez la commande sur votre ordinateur'],
  runnerStepRun: [
    'It waits for work. Claude Code, Codex, Grok Build or Antigravity needs to be installed.',
    'Il attend du travail. Claude Code, Codex, Grok Build ou Antigravity doit être installé.',
  ],
  runnerStepGiveHead: ['Give it a task', 'Attribuez-lui une tâche'],
  runnerStepGive: [
    'It starts its CLI for each one, and you see the steps on the task.',
    'Il lance sa CLI pour chacune, et vous voyez les étapes sur la tâche.',
  ],
  runnerCommand: ['Run this on your computer', 'Lancez ceci sur votre ordinateur'],
  /** Beside New token in the runner's section, where the command has no token in it. */
  runnerTokenOnce: [
    'The command needs the agent’s token. Tuff shows a token only once. If you don’t have it, make a new one. The old one stops working.',
    'La commande a besoin du jeton de l’agent. Tuff n’affiche un jeton qu’une seule fois. Si vous ne l’avez plus, créez-en un nouveau. L’ancien cesse de fonctionner.',
  ],
  runnerCopyToken: [
    'Copy the token now — it won’t be shown again. It’s already in the command below.',
    'Copiez le jeton maintenant : il ne sera plus affiché. Il figure déjà dans la commande ci-dessous.',
  ],
  runnerService: [
    'Or, to start it whenever you sign in to your computer, run this once',
    'Ou, pour le lancer à chaque connexion à votre ordinateur, lancez ceci une fois',
  ],
  runnerOnAir: [
    (machine: string, cli: string | null) => `Connected · ${machine}${cli ? ` · ${cli}` : ''}`,
    (machine: string, cli: string | null) => `Connecté · ${machine}${cli ? ` · ${cli}` : ''}`,
  ],
  runnerOff: [(when: string) => `Not connected · last seen ${when}`, (when: string) => `Non connecté · vu pour la dernière fois ${when}`],
  runnerNever: ['Not connected yet', 'Pas encore connecté'],
  runnerOutdated: [
    (cli: string) => `${cli} is too old to run tasks. Update it:`,
    (cli: string) => `${cli} est trop ancien pour exécuter des tâches. Mettez-le à jour :`,
  ],
  runnerBroken: [
    (cli: string) => `${cli} is installed but won’t start. Reinstall it:`,
    (cli: string) => `${cli} est installé mais ne démarre pas. Réinstallez-le :`,
  ],
  /* The CLIs a person is offered, named — `offeredNames` in `ui/agentCli.ts`. */
  runnerNoCli: [
    (names: string[]) => `No AI to run agents is on that computer yet. Install ${orList(names, 'or')}.`,
    (names: string[]) => `Aucune IA pour exécuter les agents sur cet ordinateur pour l’instant. Installez ${orList(names, 'ou')}.`,
  ],
  runnerNoCliHelp: ['How to install one', 'Comment en installer une'],
  reachToRunner: [
    'Tuff stops calling it. Its work waits for the runner on your computer.',
    'Tuff cesse de l’appeler. Son travail attend le runner de votre ordinateur.',
  ],
})
