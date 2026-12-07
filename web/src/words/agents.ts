import { one, onLinuxApp, orList, say, todoPt } from '../data/words.js'

/** Agents — `ui/Agents.tsx`. */
export const AGENTS = say({
  head: ['Agents', 'Agents', todoPt('Agents')],
  message: ['Message', 'Envoyer un message', todoPt('Message')],
  about: [
    'Give a task to an agent, or mention it, and it gets to work. It can only work in the projects you choose, with your permissions there.',
    'Attribuez une tâche à un agent, ou mentionnez-le, et il se met au travail. Il ne travaille que dans les projets que vous choisissez, avec vos autorisations.',
    todoPt(
      'Give a task to an agent, or mention it, and it gets to work. It can only work in the projects you choose, with your permissions there.',
    ),
  ],
  connect: ['Connect an agent', 'Connecter un agent', todoPt('Connect an agent')],
  connecting: ['Connecting…', 'Connexion…', todoPt('Connecting…')],
  connectShort: ['Connect', 'Connecter', todoPt('Connect')],
  defaultName: ['AI Agent', 'Agent IA', todoPt('AI Agent')],
  namePlaceholder: ['What it’s called here', 'Son nom ici', todoPt('What it’s called here')],
  findProject: ['Find a project', 'Trouver un projet', todoPt('Find a project')],
  setUp: ['Setting it up', 'Mise en place', todoPt('Setting it up')],
  reachMcp: ['MCP', 'MCP', todoPt('MCP')],
  /* One short line under each way it is reached — the picker in the
     connect window and on its page. */
  reachMcpLine: ['It comes for its tasks', 'Il prend ses tâches', todoPt('It comes for its tasks')],
  otherClient: ['Other', 'Autre', todoPt('Other')],
  stepServer: [
    'Add Tuff to your agent as an MCP server, with the token above.',
    'Ajoutez Tuff à votre agent comme serveur MCP, avec le jeton ci-dessus.',
    todoPt('Add Tuff to your agent as an MCP server, with the token above.'),
  ],
  stepServerLater: [
    'Add Tuff to your agent as an MCP server, with the token Tuff showed when it was connected.',
    'Ajoutez Tuff à votre agent comme serveur MCP, avec le jeton affiché par Tuff à la connexion.',
    todoPt('Add Tuff to your agent as an MCP server, with the token Tuff showed when it was connected.'),
  ],
  stepPrompt: [
    'Tell it how to work on its tasks — the prompt below.',
    'Dites-lui comment travailler sur ses tâches — le prompt ci-dessous.',
    todoPt('Tell it how to work on its tasks — the prompt below.'),
  ],
  stepWakeClaude: [
    'Run it when you like, or keep it going: in Claude Code, /loop 15m followed by the prompt.',
    'Lancez-le quand vous voulez, ou laissez-le tourner : dans Claude Code, /loop 15m suivi du prompt.',
    todoPt('Run it when you like, or keep it going: in Claude Code, /loop 15m followed by the prompt.'),
  ],
  stepWake: [
    'Run it when you like, or on a schedule. It takes what was given to it since.',
    'Lancez-le quand vous voulez, ou à intervalles réguliers. Il prend ce qui lui a été attribué entre-temps.',
    todoPt('Run it when you like, or on a schedule. It takes what was given to it since.'),
  ],
  serverLabel: ['MCP server', 'Serveur MCP', todoPt('MCP server')],
  promptLabel: ['Prompt', 'Prompt', todoPt('Prompt')],
  pluginLabel: [
    'Or the Tuff plugin, in place of the MCP server',
    'Ou le plugin Tuff, à la place du serveur MCP',
    todoPt('Or the Tuff plugin, in place of the MCP server'),
  ],
  pluginLine: [
    'It also shows the agent’s steps on its task, and stops it when someone presses Stop.',
    'Il affiche aussi les étapes de l’agent sur sa tâche, et l’arrête quand quelqu’un appuie sur Arrêter.',
    todoPt('It also shows the agent’s steps on its task, and stops it when someone presses Stop.'),
  ],
  pluginAlone: [
    'If Tuff is already connected to this agent another way, by hand or through claude.ai, remove that connection first. Otherwise the agent may use it and work under its name.',
    'Si Tuff est déjà connecté à cet agent d’une autre façon, à la main ou via claude.ai, supprimez d’abord cette connexion. Sinon l’agent risque de l’utiliser et de travailler sous son nom.',
    todoPt(
      'If Tuff is already connected to this agent another way, by hand or through claude.ai, remove that connection first. Otherwise the agent may use it and work under its name.',
    ),
  ],
  codexEnvLine: [
    'Every program your shell starts can read this variable, and the token in it.',
    'Tous les programmes que lance votre shell peuvent lire cette variable, et le jeton qu’elle contient.',
    todoPt('Every program your shell starts can read this variable, and the token in it.'),
  ],
  stepsLabel: ['Show its steps on the task', 'Afficher ses étapes sur la tâche', todoPt('Show its steps on the task')],
  stepsLine: [
    'Off until you turn it on, on your computer. Tuff then shows the steps it takes, the files it changes and the commands it runs. Nothing it reads leaves your computer.',
    'Désactivé tant que vous ne l’activez pas sur votre ordinateur. Tuff affiche alors ses étapes, les fichiers qu’il modifie et les commandes qu’il lance. Rien de ce qu’il lit ne quitte votre ordinateur.',
    todoPt(
      'Off until you turn it on, on your computer. Tuff then shows the steps it takes, the files it changes and the commands it runs. Nothing it reads leaves your computer.',
    ),
  ],
  copyToken: [
    'Copy the token now — it won’t be shown again. It’s already in the setup below.',
    'Copiez le jeton maintenant : il ne sera plus affiché. Il figure déjà dans la configuration ci-dessous.',
    todoPt('Copy the token now — it won’t be shown again. It’s already in the setup below.'),
  ],
  reachWebhookLine: ['Tuff calls its address', 'Tuff appelle son adresse', todoPt('Tuff calls its address')],
  /* Short enough for a third of the connect window; the line says whose. */
  reachRoutine: ['Routine', 'Routine', todoPt('Routine')],
  reachRoutineLine: ['Tuff wakes Claude Code', 'Tuff réveille Claude Code', todoPt('Tuff wakes Claude Code')],
  /* What happens after Connect, for an agent through MCP. */
  mcpHow: ['How it connects', 'Comment il se connecte', todoPt('How it connects')],
  mcpStepConnect: ['Connect', 'Connectez-le', todoPt('Connect')],
  mcpStepToken: [
    'You get its token, shown once, and a ready setup.',
    'Vous recevez son jeton, affiché une seule fois, et une configuration prête.',
    todoPt('You get its token, shown once, and a ready setup.'),
  ],
  mcpStepServerHead: ['Add Tuff as an MCP server', 'Ajoutez Tuff comme serveur MCP', todoPt('Add Tuff as an MCP server')],
  mcpStepServer: ['In your agent, with that token.', 'Dans votre agent, avec ce jeton.', todoPt('In your agent, with that token.')],
  mcpStepRunHead: ['Run it with the prompt', 'Lancez-le avec le prompt', todoPt('Run it with the prompt')],
  mcpStepRun: [
    'It takes its tasks and reports back. Tuff sends it nothing.',
    'Il prend ses tâches et en rend compte. Tuff ne lui envoie rien.',
    todoPt('It takes its tasks and reports back. Tuff sends it nothing.'),
  ],
  /* Changing it on its page. */
  reachSave: ['Save', 'Enregistrer', todoPt('Save')],
  reachCancel: ['Cancel', 'Annuler', todoPt('Cancel')],
  reachSaving: ['Saving…', 'Enregistrement…', todoPt('Saving…')],
  reachKeyCleared: [
    'Saving removes the saved Authorization header.',
    'L’enregistrement retire l’en-tête Authorization enregistré.',
    todoPt('Saving removes the saved Authorization header.'),
  ],
  reachNewSecretAhead: [
    'You’ll get a new webhook secret, and the old one stops working.',
    'Vous recevrez un nouveau secret de webhook, et l’ancien cessera de fonctionner.',
    todoPt('You’ll get a new webhook secret, and the old one stops working.'),
  ],
  reachToMcp: [
    'Tuff stops calling it, and removes its URL and Authorization header.',
    'Tuff cesse de l’appeler, et retire son URL et son en-tête Authorization.',
    todoPt('Tuff stops calling it, and removes its URL and Authorization header.'),
  ],
  reachNewSecret: [
    'Copy the secret now — it won’t be shown again. It checks that a webhook came from Tuff.',
    'Copiez le secret maintenant\u00a0: il ne sera plus affiché. Il vérifie qu’un webhook vient bien de Tuff.',
    todoPt('Copy the secret now — it won’t be shown again. It checks that a webhook came from Tuff.'),
  ],
  reachSecretFor: [
    (name: string) => `Webhook secret for ${name}`,
    (name: string) => `Secret du webhook de ${name}`,
    todoPt((name: string) => `Webhook secret for ${name}`),
  ],
  couldntReach: [
    'Couldn’t change how it’s reached. Try again.',
    'Impossible de changer la façon de le joindre. Réessayez.',
    todoPt('Couldn’t change how it’s reached. Try again.'),
  ],
  projectsWebhook: [
    'Where it works. It can do there what you can.',
    'Là où il travaille. Il peut y faire ce que vous pouvez.',
    todoPt('Where it works. It can do there what you can.'),
  ],
  name: ['Name', 'Nom', todoPt('Name')],
  projects: ['Projects', 'Projets', todoPt('Projects')],
  webhook: ['Webhook URL', 'URL du webhook', todoPt('Webhook URL')],
  webhookHint: [
    'Where Tuff sends a task given to the agent, or a mention of it. Signed, like every webhook.',
    'L’adresse où Tuff envoie une tâche attribuée à l’agent, ou une mention. Signé, comme chaque webhook.',
    todoPt('Where Tuff sends a task given to the agent, or a mention of it. Signed, like every webhook.'),
  ],
  connectedBy: [
    (who: string) => `Connected by ${who}`,
    (who: string) => `Connecté par ${who}`,
    todoPt((who: string) => `Connected by ${who}`),
  ],
  inProjects: [
    (n: number) => `${n} ${one(n) ? 'project' : 'projects'}`,
    (n: number) => `${n} ${one(n) ? 'projet' : 'projets'}`,
    todoPt((n: number) => `${n} ${one(n) ? 'project' : 'projects'}`),
  ],
  activeAgo: [(when: string) => `active ${when}`, (when: string) => `actif ${when}`, todoPt((when: string) => `active ${when}`)],
  neverActive: ['not active yet', 'pas encore actif', todoPt('not active yet')],
  disconnect: ['Disconnect', 'Déconnecter', todoPt('Disconnect')],
  disconnectName: [
    (name: string) => `Disconnect ${name}?`,
    (name: string) => `Déconnecter ${name} ?`,
    todoPt((name: string) => `Disconnect ${name}?`),
  ],
  disconnectSays: [
    'It comes off its open tasks right away, and its token and webhook stop working.',
    'Il est retiré de ses tâches en cours immédiatement, et son jeton et son webhook cessent de fonctionner.',
    todoPt('It comes off its open tasks right away, and its token and webhook stop working.'),
  ],
  noneYet: ['No agents yet.', 'Aucun agent pour l’instant.', todoPt('No agents yet.')],
  ready: [
    (name: string) => `${name} is connected`,
    (name: string) => `${name} est connecté`,
    todoPt((name: string) => `${name} is connected`),
  ],
  copyBoth: [
    'Copy these now — they won’t be shown again. The token lets the agent read and write in its projects through MCP; the secret checks that a webhook came from Tuff.',
    'Copiez-les maintenant\u00a0: ils ne seront plus affichés. Le jeton permet à l’agent de lire et d’écrire dans ses projets via MCP\u00a0; le secret vérifie qu’un webhook vient bien de Tuff.',
    todoPt(
      'Copy these now — they won’t be shown again. The token lets the agent read and write in its projects through MCP; the secret checks that a webhook came from Tuff.',
    ),
  ],
  token: ['Token', 'Jeton', todoPt('Token')],
  secret: ['Webhook secret', 'Secret du webhook', todoPt('Webhook secret')],
  done: ['Done', 'Terminé', todoPt('Done')],
  reachWebhook: ['Webhook', 'Webhook', todoPt('Webhook')],
  reachedHead: ['How it’s reached', 'Comment il est joint', todoPt('How it’s reached')],
  /* Read only or full access. */
  accessHead: ['Access', 'Accès', todoPt('Access')],
  fullAccess: ['Full access', 'Accès complet', todoPt('Full access')],
  readOnly: ['Read only', 'Lecture seule', todoPt('Read only')],
  fullAccessHint: [
    'It can read and change what its projects hold, with the permissions it has there.',
    'Il peut lire et modifier ce que contiennent ses projets, avec les autorisations qu’il y a.',
    todoPt('It can read and change what its projects hold, with the permissions it has there.'),
  ],
  readOnlyHint: [
    'It can read its projects and can’t change anything: no tasks, comments, files or messages.',
    'Il peut lire ses projets et ne peut rien modifier : ni tâches, ni commentaires, ni fichiers, ni messages.',
    todoPt('It can read its projects and can’t change anything: no tasks, comments, files or messages.'),
  ],
  makeReadOnly: ['Make read only', 'Passer en lecture seule', todoPt('Make read only')],
  onlyConnectorWidens: [
    (name: string) => `Only ${name} can give it full access again.`,
    (name: string) => `Seul ${name} peut lui redonner l’accès complet.`,
    todoPt((name: string) => `Only ${name} can give it full access again.`),
  ],
  accessFailed: [
    'Couldn’t change its access. Try again.',
    'Impossible de modifier son accès. Réessayez.',
    todoPt('Couldn’t change its access. Try again.'),
  ],
  /* Standing approvals. */
  allowsHead: ['Allowed without asking', 'Autorisé sans demander', todoPt('Allowed without asking')],
  allowsBy: [
    (project: string, who: string, when: string) => `${project} · allowed by ${who}, ${when}`,
    (project: string, who: string, when: string) => `${project} · autorisé par ${who}, ${when}`,
    todoPt((project: string, who: string, when: string) => `${project} · allowed by ${who}, ${when}`),
  ],
  allowsTakeBack: ['Take back', 'Retirer', todoPt('Take back')],
  allowsTakeBackOf: [
    (kind: string) => `Take back ${kind}`,
    (kind: string) => `Retirer ${kind}`,
    todoPt((kind: string) => `Take back ${kind}`),
  ],
  couldntTakeBack: [
    'Couldn’t take it back. Try again.',
    'Impossible de le retirer. Réessayez.',
    todoPt('Couldn’t take it back. Try again.'),
  ],
  allowsNone: [
    'Nothing yet. Approve always on a request adds it here.',
    'Rien pour l’instant. « Toujours approuver » sur une demande l’ajoute ici.',
    todoPt('Nothing yet. Approve always on a request adds it here.'),
  ],
  holdsRunner: [
    'Its runner refuses pushing, merging and deleting branches until someone approves.',
    'Son exécuteur refuse les push, les fusions et la suppression de branches tant que personne n’a approuvé.',
    todoPt('Its runner refuses pushing, merging and deleting branches until someone approves.'),
  ],
  holdsNot: [
    'Tuff records approvals. The agent’s own setup decides whether it waits for them.',
    'Tuff enregistre les autorisations. C’est la configuration de l’agent qui décide s’il les attend.',
    todoPt('Tuff records approvals. The agent’s own setup decides whether it waits for them.'),
  ],
  /* Whom it takes work from. */
  givesHead: ['Who can give it work', 'Qui peut lui confier du travail', todoPt('Who can give it work')],
  givesMe: ['Only me', 'Moi seulement', todoPt('Only me')],
  givesMeLine: [
    'Others can’t assign or mention it',
    'Les autres ne peuvent ni l’attribuer ni le mentionner',
    todoPt('Others can’t assign or mention it'),
  ],
  givesOnly: [(name: string) => `Only ${name}`, (name: string) => `Seulement ${name}`, todoPt((name: string) => `Only ${name}`)],
  givesOnlyLine: [
    (name: string) => `Only ${name} can assign or mention it`,
    (name: string) => `Seul ${name} peut l’attribuer ou le mentionner`,
    todoPt((name: string) => `Only ${name} can assign or mention it`),
  ],
  givesProject: ['Everyone on its projects', 'Tout le monde sur ses projets', todoPt('Everyone on its projects')],
  givesProjectLine: [
    'Anyone who can assign tasks there',
    'Toute personne pouvant y attribuer des tâches',
    todoPt('Anyone who can assign tasks there'),
  ],
  givesHint: [
    'It runs where you run it, with your access there. Tasks it already has stay on it.',
    'Il s’exécute là où vous le lancez, avec vos accès. Les tâches qu’il a déjà lui restent attribuées.',
    todoPt('It runs where you run it, with your access there. Tasks it already has stay on it.'),
  ],
  /* Under the choice while it runs Antigravity and anybody but its connector may give it work. */
  givesAgyShared: [
    'Google’s terms don’t allow one Antigravity subscription to be shared between people.',
    'Les conditions de Google n’autorisent pas le partage d’un abonnement Antigravity entre plusieurs personnes.',
    todoPt('Google’s terms don’t allow one Antigravity subscription to be shared between people.'),
  ],
  couldntChangeGives: [
    'Couldn’t change who can give it work. Try again.',
    'Impossible de modifier qui peut lui confier du travail. Réessayez.',
    todoPt('Couldn’t change who can give it work. Try again.'),
  ],
  /* Chosen people. */
  givesChosen: ['Chosen people', 'Personnes choisies', todoPt('Chosen people')],
  givesChosenLine: ['You and the people you pick', 'Vous et les personnes que vous choisissez', todoPt('You and the people you pick')],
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
    todoPt((names: string[]) =>
      names.length > 3
        ? `${names[0]} and ${names.length - 1} others`
        : names.length > 1
          ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
          : (names[0] ?? ''),
    ),
  ],
  givesChosenOfLine: [
    'They can assign or mention it',
    'Ces personnes peuvent l’attribuer ou le mentionner',
    todoPt('They can assign or mention it'),
  ],
  chosenFind: ['Find a person', 'Trouver une personne', todoPt('Find a person')],
  chosenNoneFound: [
    'Nobody on its projects by that name.',
    'Personne de ce nom sur ses projets.',
    todoPt('Nobody on its projects by that name.'),
  ],
  /** Beside its connector in the picker, ticked and not to be unticked. */
  chosenAlways: ['Always', 'Toujours', todoPt('Always')],
  chosenTick: [
    (name: string) => `Can give it work: ${name}`,
    (name: string) => `Peut lui confier du travail : ${name}`,
    todoPt((name: string) => `Can give it work: ${name}`),
  ],
  couldntChangePeople: [
    'Couldn’t change the people. Try again.',
    'Impossible de modifier les personnes. Réessayez.',
    todoPt('Couldn’t change the people. Try again.'),
  ],
  /* Its page in tabs. */
  tabs: ['Agent', 'Agent', todoPt('Agent')],
  tabOverview: ['Overview', 'Aperçu', todoPt('Overview')],
  tabSettings: ['Settings', 'Paramètres', todoPt('Settings')],
  tabCapabilities: ['Capabilities', 'Capacités', todoPt('Capabilities')],
  descriptionLabel: ['Description', 'Description', todoPt('Description')],
  descriptionPlaceholder: ['What it’s for', 'À quoi il sert', todoPt('What it’s for')],
  couldntSaveDescription: [
    'Couldn’t save the description. Try again.',
    'Impossible d’enregistrer la description. Réessayez.',
    todoPt('Couldn’t save the description. Try again.'),
  ],
  /* Its own instructions, on Settings. */
  instructionsHead: ['Instructions', 'Instructions', todoPt('Instructions')],
  instructionsPlaceholder: [
    'How this agent works: its role, what it checks, what it leaves alone',
    'Comment travaille cet agent : son rôle, ce qu’il vérifie, ce qu’il ne touche pas',
    todoPt('How this agent works: its role, what it checks, what it leaves alone'),
  ],
  instructionsHint: [
    'Sent to the agent with every task, after the task itself and the project’s instructions for agents. Up to 4,000 characters. Everyone in the workspace can read these. Don’t put keys or passwords here.',
    'Envoyées à l’agent avec chaque tâche, après la tâche elle-même et les instructions du projet pour les agents. Jusqu’à 4 000 caractères. Tout le monde dans l’espace de travail peut les lire. N’y mettez ni clés ni mots de passe.',
    todoPt(
      'Sent to the agent with every task, after the task itself and the project’s instructions for agents. Up to 4,000 characters. Everyone in the workspace can read these. Don’t put keys or passwords here.',
    ),
  ],
  noInstructions: ['No instructions yet.', 'Pas encore d’instructions.', todoPt('No instructions yet.')],
  couldntSaveInstructions: [
    'Couldn’t save the instructions. Try again.',
    'Impossible d’enregistrer les instructions. Réessayez.',
    todoPt('Couldn’t save the instructions. Try again.'),
  ],
  /* Its memory, on Settings under Instructions. */
  memoryHead: ['Memory', 'Mémoire', todoPt('Memory')],
  memoryHint: [
    'Notes the agent keeps between runs, one document in each project. Anyone on the project can read and correct them.',
    'Les notes que l’agent garde d’une exécution à l’autre, un document par projet. Tout le monde sur le projet peut les lire et les corriger.',
    todoPt('Notes the agent keeps between runs, one document in each project. Anyone on the project can read and correct them.'),
  ],
  memoryNone: ['None yet', 'Aucune pour l’instant', todoPt('None yet')],
  memoryNoProjects: [
    'It isn’t on any of your projects.',
    'Il n’est sur aucun de vos projets.',
    todoPt('It isn’t on any of your projects.'),
  ],
  memoryOpen: [(name: string) => `Open ${name}`, (name: string) => `Ouvrir ${name}`, todoPt((name: string) => `Open ${name}`)],
  /* How it runs, for an agent reached by a runner. */
  runtimeHead: ['Runtime', 'Exécution', todoPt('Runtime')],
  cliLabel: ['CLI', 'CLI', todoPt('CLI')],
  cliHint: ['What it starts for each task', 'Ce qu’il lance pour chaque tâche', todoPt('What it starts for each task')],
  cliNotHeard: [
    'What it starts for each task. Its runner hasn’t said yet what’s on its computer.',
    'Ce qu’il lance pour chaque tâche. Son runner n’a pas encore indiqué ce qu’il y a sur son ordinateur.',
    todoPt('What it starts for each task. Its runner hasn’t said yet what’s on its computer.'),
  ],
  /* No restart: the runner looks again every minute while one is missing (`runner.js`, `recheck`). */
  cliInstall: [
    (name: string, how: string) => `${name} isn’t on its computer yet. Install it with ${how}.`,
    (name: string, how: string) => `${name} n’est pas encore sur son ordinateur. Installez-le avec ${how}.`,
    todoPt((name: string, how: string) => `${name} isn’t on its computer yet. Install it with ${how}.`),
  ],
  cliInstallHelp: ['How to install', 'Comment l’installer', todoPt('How to install')],
  /* There and not starting — a self-update cut off halfway. Its installer won't write over it, so the fix moves it aside first. */
  cliBroken: [
    (name: string, fix: string) => `${name} is installed but won’t start. Reinstall it with ${fix}.`,
    (name: string, fix: string) => `${name} est installé mais ne démarre pas. Réinstallez-le avec ${fix}.`,
    todoPt((name: string, fix: string) => `${name} is installed but won’t start. Reinstall it with ${fix}.`),
  ],
  cliFixHelp: ['How to fix', 'Comment le réparer', todoPt('How to fix')],
  cliWontStart: [
    (machine: string) => `Won’t start on ${machine}`,
    (machine: string) => `Ne démarre pas sur ${machine}`,
    todoPt((machine: string) => `Won’t start on ${machine}`),
  ],
  cliNotThere: [
    (machine: string) => `Not on ${machine}`,
    (machine: string) => `Absent de ${machine}`,
    todoPt((machine: string) => `Not on ${machine}`),
  ],
  /* Grok Build runs only with the Mac's “Run commands without asking” on, for now. */
  cliNeedsTrusted: [
    'Grok Build needs “Run commands without asking”.',
    'Grok Build a besoin de « Exécuter des commandes sans demander ».',
    todoPt('Grok Build needs “Run commands without asking”.'),
  ],
  cliNotSeen: ['Not found yet', 'Pas encore trouvé', todoPt('Not found yet')],
  modelLabel: ['Model', 'Modèle', todoPt('Model')],
  modelHint: ['Leave empty for its default', 'Laissez vide pour le modèle par défaut', todoPt('Leave empty for its default')],
  modelDefault: [(cli: string) => `${cli} default`, (cli: string) => `Par défaut de ${cli}`, todoPt((cli: string) => `${cli} default`)],
  modelBad: [
    'Letters, digits and . _ : / - only',
    'Lettres, chiffres et . _ : / - uniquement',
    todoPt('Letters, digits and . _ : / - only'),
  ],
  modelFromList: [
    (cli: string, machine: string) => `The models ${cli} offers on ${machine}`,
    (cli: string, machine: string) => `Les modèles que propose ${cli} sur ${machine}`,
    todoPt((cli: string, machine: string) => `The models ${cli} offers on ${machine}`),
  ],
  modelNotInList: [
    (cli: string) => `Not in ${cli}’s list`,
    (cli: string) => `Absent de la liste de ${cli}`,
    todoPt((cli: string) => `Not in ${cli}’s list`),
  ],
  modelOther: ['Other…', 'Autre…', todoPt('Other…')],
  modelOtherHint: ['Type the model’s ID', 'Saisissez l’ID du modèle', todoPt('Type the model’s ID')],
  modelIdPlaceholder: ['Model ID', 'ID du modèle', todoPt('Model ID')],
  thinkingLabel: ['Thinking', 'Réflexion', todoPt('Thinking')],
  thinkingHint: ['How hard it thinks', 'Avec quelle intensité il réfléchit', todoPt('How hard it thinks')],
  thinkingDefault: ['Default', 'Par défaut', todoPt('Default')],
  thinkingLow: ['Low', 'Faible', todoPt('Low')],
  thinkingMedium: ['Medium', 'Moyenne', todoPt('Medium')],
  thinkingHigh: ['High', 'Élevée', todoPt('High')],
  thinkingMax: ['Max', 'Max', todoPt('Max')],
  atOnceLabel: ['At once', 'En parallèle', todoPt('At once')],
  atOnceHint: [
    'How many tasks it works on at the same time',
    'Combien de tâches il traite en même temps',
    todoPt('How many tasks it works on at the same time'),
  ],
  atOnceFewer: ['Fewer', 'Moins', todoPt('Fewer')],
  atOnceMore: ['More', 'Plus', todoPt('More')],
  couldntSaveRuntime: ['Couldn’t save it. Try again.', 'Impossible d’enregistrer. Réessayez.', todoPt('Couldn’t save it. Try again.')],
  /* The group of what the desktop app keeps for the agent: this Mac, or on Linux this computer. */
  onThisMac: onLinuxApp()
    ? ['On this computer', 'Sur cet ordinateur', todoPt('On this computer')]
    : ['On this Mac', 'Sur ce Mac', todoPt('On this Mac')],
  /* What its CLI has on the machine — Capabilities. */
  capsHint: [
    'What its runner last said it found. Names only.',
    'Ce que son runner a trouvé lors de son dernier signalement. Les noms seulement.',
    todoPt('What its runner last said it found. Names only.'),
  ],
  capsNotYet: ['Its runner hasn’t said yet.', 'Son runner ne l’a pas encore indiqué.', todoPt('Its runner hasn’t said yet.')],
  skillsHead: ['Skills', 'Compétences', todoPt('Skills')],
  mcpHead: ['MCP servers', 'Serveurs MCP', todoPt('MCP servers')],
  capsNone: ['None', 'Aucun', todoPt('None')],
  mcpOurs: [
    'Turned off for runs: it is this Tuff',
    'Désactivé pour les exécutions : c’est ce Tuff',
    todoPt('Turned off for runs: it is this Tuff'),
  ],
  people: ['People', 'Personnes', todoPt('People')],
  copy: ['Copy', 'Copier', todoPt('Copy')],
  copied: ['Copied', 'Copié', todoPt('Copied')],
  couldntConnect: [
    'Couldn’t connect the agent. Try again.',
    'Impossible de connecter l’agent. Réessayez.',
    todoPt('Couldn’t connect the agent. Try again.'),
  ],
  couldntDisconnect: [
    'Couldn’t disconnect. Try again.',
    'Impossible de déconnecter. Réessayez.',
    todoPt('Couldn’t disconnect. Try again.'),
  ],
  nameLabel: ['Agent name', 'Nom de l’agent', todoPt('Agent name')],
  couldntRename: ['Couldn’t rename it. Try again.', 'Impossible de le renommer. Réessayez.', todoPt('Couldn’t rename it. Try again.')],
  newToken: ['New token', 'Nouveau jeton', todoPt('New token')],
  /** Its tokens ended and its webhook off: a new token starts it again. */
  stopped: ['Stopped', 'Arrêté', todoPt('Stopped')],
  /** Its webhook, turned off when its account changed hands. */
  reachStopped: [
    'Nothing is sent to this agent. Its address was set before your account changed hands. Enter the address again to start sending, with a new secret.',
    'Rien n’est envoyé à cet agent. Son adresse a été définie avant que votre compte change de main. Saisissez de nouveau l’adresse pour reprendre les envois, avec un nouveau secret.',
    todoPt(
      'Nothing is sent to this agent. Its address was set before your account changed hands. Enter the address again to start sending, with a new secret.',
    ),
  ],
  newTokenAsk: [
    (name: string) => `Make a new token for ${name}?`,
    (name: string) => `Créer un nouveau jeton pour ${name} ?`,
    todoPt((name: string) => `Make a new token for ${name}?`),
  ],
  newTokenFor: [
    (name: string) => `New token for ${name}`,
    (name: string) => `Nouveau jeton pour ${name}`,
    todoPt((name: string) => `New token for ${name}`),
  ],
  newTokenSays: [
    'The old token stops working now. The agent keeps its projects and tasks, and works again once you give it the new token.',
    'L’ancien jeton cesse de fonctionner tout de suite. L’agent garde ses projets et ses tâches, et fonctionne à nouveau dès que vous lui donnez le nouveau jeton.',
    todoPt('The old token stops working now. The agent keeps its projects and tasks, and works again once you give it the new token.'),
  ],
  newTokenGo: ['Make new token', 'Créer le jeton', todoPt('Make new token')],
  couldntNewToken: [
    'Couldn’t make a new token. Try again.',
    'Impossible de créer un nouveau jeton. Réessayez.',
    todoPt('Couldn’t make a new token. Try again.'),
  ],
  /* Its page. */
  pictureOf: [
    (name: string) => `Picture for ${name}`,
    (name: string) => `Photo de ${name}`,
    todoPt((name: string) => `Picture for ${name}`),
  ],
  uploadPicture: ['Upload picture', 'Importer une photo', todoPt('Upload picture')],
  changePicture: ['Change picture', 'Changer la photo', todoPt('Change picture')],
  removePicture: ['Remove picture', 'Retirer la photo', todoPt('Remove picture')],
  avatar: ['Avatar', 'Avatar', todoPt('Avatar')],
  robot: [(n: number) => `Robot ${n}`, (n: number) => `Robot ${n}`, todoPt((n: number) => `Robot ${n}`)],
  initials: ['Initials', 'Initiales', todoPt('Initials')],
  couldntChangeAvatar: [
    'Couldn’t change the avatar. Try again.',
    'Impossible de changer l’avatar. Réessayez.',
    todoPt('Couldn’t change the avatar. Try again.'),
  ],
  uploading: ['Uploading…', 'Importation…', todoPt('Uploading…')],
  couldntUpload: ['Couldn’t upload. Try again.', 'Impossible d’importer. Réessayez.', todoPt('Couldn’t upload. Try again.')],
  noProjects: ['Not in any projects.', 'Dans aucun projet.', todoPt('Not in any projects.')],
  addToProject: ['Add to a project', 'Ajouter à un projet', todoPt('Add to a project')],
  removeFrom: [
    (project: string) => `Remove from ${project}`,
    (project: string) => `Retirer de ${project}`,
    todoPt((project: string) => `Remove from ${project}`),
  ],
  couldntAdd: [
    'Couldn’t add it to the project. Try again.',
    'Impossible de l’ajouter au projet. Réessayez.',
    todoPt('Couldn’t add it to the project. Try again.'),
  ],
  couldntRemove: [
    'Couldn’t remove it from the project. Try again.',
    'Impossible de le retirer du projet. Réessayez.',
    todoPt('Couldn’t remove it from the project. Try again.'),
  ],
  /* Tuff's connector signed in as it. */
  signedInHead: ['Signed in through Tuff’s connector', 'Connecté via le connecteur de Tuff', todoPt('Signed in through Tuff’s connector')],
  signedInBy: [
    (who: string, when: string) => `By ${who} · ${when}`,
    (who: string, when: string) => `Par ${who} · ${when}`,
    todoPt((who: string, when: string) => `By ${who} · ${when}`),
  ],
  endConnection: ['Disconnect', 'Déconnecter', todoPt('Disconnect')],
  endConnectionOf: [
    (client: string) => `Disconnect ${client}`,
    (client: string) => `Déconnecter ${client}`,
    todoPt((client: string) => `Disconnect ${client}`),
  ],
  couldntEndConnection: [
    'Couldn’t disconnect it. Try again.',
    'Impossible de le déconnecter. Réessayez.',
    todoPt('Couldn’t disconnect it. Try again.'),
  ],
  /* A runner on its connector's computer. */
  reachRunner: ['Runner', 'Runner', todoPt('Runner')],
  reachRunnerLine: ['Runs on your computer', 'Tourne sur votre ordinateur', todoPt('Runs on your computer')],
  runnerHow: ['How it runs', 'Comment il tourne', todoPt('How it runs')],
  runnerStepConnect: ['Connect', 'Connectez-le', todoPt('Connect')],
  runnerStepToken: [
    'You get its token, shown once, and the command to run.',
    'Vous recevez son jeton, affiché une seule fois, et la commande à lancer.',
    todoPt('You get its token, shown once, and the command to run.'),
  ],
  runnerStepRunHead: [
    'Run the command on your computer',
    'Lancez la commande sur votre ordinateur',
    todoPt('Run the command on your computer'),
  ],
  runnerStepRun: [
    'It waits for work. Claude Code, Codex, Grok Build or Antigravity needs to be installed.',
    'Il attend du travail. Claude Code, Codex, Grok Build ou Antigravity doit être installé.',
    todoPt('It waits for work. Claude Code, Codex, Grok Build or Antigravity needs to be installed.'),
  ],
  runnerStepGiveHead: ['Give it a task', 'Attribuez-lui une tâche', todoPt('Give it a task')],
  runnerStepGive: [
    'It starts its CLI for each one, and you see the steps on the task.',
    'Il lance sa CLI pour chacune, et vous voyez les étapes sur la tâche.',
    todoPt('It starts its CLI for each one, and you see the steps on the task.'),
  ],
  runnerCommand: ['Run this on your computer', 'Lancez ceci sur votre ordinateur', todoPt('Run this on your computer')],
  /** Beside New token in the runner's section, where the command has no token in it. */
  runnerTokenOnce: [
    'The command needs the agent’s token. Tuff shows a token only once. If you don’t have it, make a new one. The old one stops working.',
    'La commande a besoin du jeton de l’agent. Tuff n’affiche un jeton qu’une seule fois. Si vous ne l’avez plus, créez-en un nouveau. L’ancien cesse de fonctionner.',
    todoPt(
      'The command needs the agent’s token. Tuff shows a token only once. If you don’t have it, make a new one. The old one stops working.',
    ),
  ],
  runnerCopyToken: [
    'Copy the token now — it won’t be shown again. It’s already in the command below.',
    'Copiez le jeton maintenant : il ne sera plus affiché. Il figure déjà dans la commande ci-dessous.',
    todoPt('Copy the token now — it won’t be shown again. It’s already in the command below.'),
  ],
  runnerService: [
    'Or, to start it whenever you sign in to your computer, run this once',
    'Ou, pour le lancer à chaque connexion à votre ordinateur, lancez ceci une fois',
    todoPt('Or, to start it whenever you sign in to your computer, run this once'),
  ],
  runnerOnAir: [
    (machine: string, cli: string | null) => `Connected · ${machine}${cli ? ` · ${cli}` : ''}`,
    (machine: string, cli: string | null) => `Connecté · ${machine}${cli ? ` · ${cli}` : ''}`,
    todoPt((machine: string, cli: string | null) => `Connected · ${machine}${cli ? ` · ${cli}` : ''}`),
  ],
  runnerOff: [
    (when: string) => `Not connected · last seen ${when}`,
    (when: string) => `Non connecté · vu pour la dernière fois ${when}`,
    todoPt((when: string) => `Not connected · last seen ${when}`),
  ],
  runnerNever: ['Not connected yet', 'Pas encore connecté', todoPt('Not connected yet')],
  runnerOutdated: [
    (cli: string) => `${cli} is too old to run tasks. Update it:`,
    (cli: string) => `${cli} est trop ancien pour exécuter des tâches. Mettez-le à jour :`,
    todoPt((cli: string) => `${cli} is too old to run tasks. Update it:`),
  ],
  runnerBroken: [
    (cli: string) => `${cli} is installed but won’t start. Reinstall it:`,
    (cli: string) => `${cli} est installé mais ne démarre pas. Réinstallez-le :`,
    todoPt((cli: string) => `${cli} is installed but won’t start. Reinstall it:`),
  ],
  /* The CLIs a person is offered, named — `offeredNames` in `ui/agentCli.ts`. */
  runnerNoCli: [
    (names: string[]) => `No AI to run agents is on that computer yet. Install ${orList(names, 'or')}.`,
    (names: string[]) => `Aucune IA pour exécuter les agents sur cet ordinateur pour l’instant. Installez ${orList(names, 'ou')}.`,
    todoPt((names: string[]) => `No AI to run agents is on that computer yet. Install ${orList(names, 'or')}.`),
  ],
  runnerNoCliHelp: ['How to install one', 'Comment en installer une', todoPt('How to install one')],
  reachToRunner: [
    'Tuff stops calling it. Its work waits for the runner on your computer.',
    'Tuff cesse de l’appeler. Son travail attend le runner de votre ordinateur.',
    todoPt('Tuff stops calling it. Its work waits for the runner on your computer.'),
  ],
})
