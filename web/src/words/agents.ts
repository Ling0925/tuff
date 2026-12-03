import { one, orList, say } from '../data/words.js'

/** Agents — `ui/Agents.tsx`. */
export const AGENTS = say({
  head: ['Agents', 'Agents', '代理'],
  message: ['Message', 'Envoyer un message', '消息'],
  about: [
    'Give a task to an agent, or mention it, and it gets to work. It can only work in the projects you choose, with your permissions there.',
    'Attribuez une tâche à un agent, ou mentionnez-le, et il se met au travail. Il ne travaille que dans les projets que vous choisissez, avec vos autorisations.',
    '把任务交给代理，或提及它，它就会开始工作。它只能在你选择且你拥有相应权限的项目中工作。',
  ],
  connect: ['Connect an agent', 'Connecter un agent', '连接代理'],
  connecting: ['Connecting…', 'Connexion…', '正在连接…'],
  connectShort: ['Connect', 'Connecter', '连接'],
  defaultName: ['AI Agent', 'Agent IA', 'AI 代理'],
  namePlaceholder: ['What it’s called here', 'Son nom ici', '它在这里的名称'],
  findProject: ['Find a project', 'Trouver un projet', '查找项目'],
  setUp: ['Setting it up', 'Mise en place', '正在设置'],
  reachMcp: ['MCP', 'MCP', 'MCP'],
  /* One short line under each way it is reached — the picker in the
     connect window and on its page. */
  reachMcpLine: ['It comes for its tasks', 'Il prend ses tâches', '它主动来领取任务'],
  otherClient: ['Other', 'Autre', '其他'],
  stepServer: [
    'Add Tuff to your agent as an MCP server, with the token above.',
    'Ajoutez Tuff à votre agent comme serveur MCP, avec le jeton ci-dessus.',
    '将 Tuff 作为 MCP 服务器添加到你的代理，使用上面的令牌。',
  ],
  stepServerLater: [
    'Add Tuff to your agent as an MCP server, with the token Tuff showed when it was connected.',
    'Ajoutez Tuff à votre agent comme serveur MCP, avec le jeton affiché par Tuff à la connexion.',
    '将 Tuff 作为 MCP 服务器添加到你的代理，使用连接时 Tuff 显示的令牌。',
  ],
  stepPrompt: [
    'Tell it how to work on its tasks — the prompt below.',
    'Dites-lui comment travailler sur ses tâches — le prompt ci-dessous.',
    '告诉它如何处理任务——见下方提示词。',
  ],
  stepWakeClaude: [
    'Run it when you like, or keep it going: in Claude Code, /loop 15m followed by the prompt.',
    'Lancez-le quand vous voulez, ou laissez-le tourner : dans Claude Code, /loop 15m suivi du prompt.',
    '随意运行，或保持运行：在 Claude Code 中使用 /loop 15m 加提示词。',
  ],
  stepWake: [
    'Run it when you like, or on a schedule. It takes what was given to it since.',
    'Lancez-le quand vous voulez, ou à intervalles réguliers. Il prend ce qui lui a été attribué entre-temps.',
    '随意运行，或按计划运行。它会领取期间分配给它的任务。',
  ],
  serverLabel: ['MCP server', 'Serveur MCP', 'MCP 服务器'],
  promptLabel: ['Prompt', 'Prompt', '提示词'],
  copyToken: [
    'Copy the token now — it won’t be shown again. It’s already in the setup below.',
    'Copiez le jeton maintenant : il ne sera plus affiché. Il figure déjà dans la configuration ci-dessous.',
    '请立即复制令牌，之后将不再显示。它已包含在下方配置中。',
  ],
  reachWebhookLine: ['Tuff calls its address', 'Tuff appelle son adresse', 'Tuff 调用它的地址'],
  /* Short enough for a third of the connect window; the line says whose. */
  reachRoutine: ['Routine', 'Routine', '例行运行'],
  reachRoutineLine: ['Tuff wakes Claude Code', 'Tuff réveille Claude Code', 'Tuff 唤醒 Claude Code'],
  /* What happens after Connect, for an agent through MCP. */
  mcpHow: ['How it connects', 'Comment il se connecte', '连接方式'],
  mcpStepConnect: ['Connect', 'Connectez-le', '连接'],
  mcpStepToken: [
    'You get its token, shown once, and a ready setup.',
    'Vous recevez son jeton, affiché une seule fois, et une configuration prête.',
    '你会获得只显示一次的令牌，以及一份现成的配置。',
  ],
  mcpStepServerHead: ['Add Tuff as an MCP server', 'Ajoutez Tuff comme serveur MCP', '将 Tuff 添加为 MCP 服务器'],
  mcpStepServer: ['In your agent, with that token.', 'Dans votre agent, avec ce jeton.', '在你的代理中，使用该令牌。'],
  mcpStepRunHead: ['Run it with the prompt', 'Lancez-le avec le prompt', '用提示词运行它'],
  mcpStepRun: [
    'It takes its tasks and reports back. Tuff sends it nothing.',
    'Il prend ses tâches et en rend compte. Tuff ne lui envoie rien.',
    '它会领取任务并回报。Tuff 不会主动向它发送任何内容。',
  ],
  /* Changing it on its page. */
  reachSave: ['Save', 'Enregistrer', '保存'],
  reachCancel: ['Cancel', 'Annuler', '取消'],
  reachSaving: ['Saving…', 'Enregistrement…', '保存中…'],
  reachKeyCleared: [
    'Saving removes the saved Authorization header.',
    'L’enregistrement retire l’en-tête Authorization enregistré.',
    '保存后将移除已保存的 Authorization 请求头。',
  ],
  reachNewSecretAhead: [
    'You’ll get a new webhook secret, and the old one stops working.',
    'Vous recevrez un nouveau secret de webhook, et l’ancien cessera de fonctionner.',
    '你将获得新的 Webhook 密钥，旧密钥将失效。',
  ],
  reachToMcp: [
    'Tuff stops calling it, and removes its URL and Authorization header.',
    'Tuff cesse de l’appeler, et retire son URL et son en-tête Authorization.',
    'Tuff 将停止调用它，并移除其 URL 和 Authorization 请求头。',
  ],
  reachNewSecret: [
    'Copy the secret now — it won’t be shown again. It checks that a webhook came from Tuff.',
    'Copiez le secret maintenant\u00a0: il ne sera plus affiché. Il vérifie qu’un webhook vient bien de Tuff.',
    '请立即复制密钥，之后将不再显示。它用于验证 Webhook 确实来自 Tuff。',
  ],
  reachSecretFor: [
    (name: string) => `Webhook secret for ${name}`,
    (name: string) => `Secret du webhook de ${name}`,
    (name: string) => `${name} 的 Webhook 密钥`,
  ],
  couldntReach: [
    'Couldn’t change how it’s reached. Try again.',
    'Impossible de changer la façon de le joindre. Réessayez.',
    '无法更改连接方式，请重试。',
  ],
  projectsWebhook: [
    'Where it works. It can do there what you can.',
    'Là où il travaille. Il peut y faire ce que vous pouvez.',
    '它工作的地方。它在那里可以执行你能执行的操作。',
  ],
  name: ['Name', 'Nom', '名称'],
  projects: ['Projects', 'Projets', '项目'],
  webhook: ['Webhook URL', 'URL du webhook', 'Webhook URL'],
  webhookHint: [
    'Where Tuff sends a task given to the agent, or a mention of it. Signed, like every webhook.',
    'L’adresse où Tuff envoie une tâche attribuée à l’agent, ou une mention. Signé, comme chaque webhook.',
    'Tuff 向此地址发送交给代理的任务或对它的提及。像所有 Webhook 一样会签名。',
  ],
  connectedBy: [(who: string) => `Connected by ${who}`, (who: string) => `Connecté par ${who}`, (who: string) => `由 ${who} 连接`],
  inProjects: [
    (n: number) => `${n} ${one(n) ? 'project' : 'projects'}`,
    (n: number) => `${n} ${one(n) ? 'projet' : 'projets'}`,
    (n: number) => `${n} 个项目`,
  ],
  activeAgo: [(when: string) => `active ${when}`, (when: string) => `actif ${when}`, (when: string) => `${when}活跃`],
  neverActive: ['not active yet', 'pas encore actif', '尚未活跃'],
  disconnect: ['Disconnect', 'Déconnecter', '断开连接'],
  disconnectName: [(name: string) => `Disconnect ${name}?`, (name: string) => `Déconnecter ${name} ?`, (name: string) => `断开 ${name}？`],
  disconnectSays: [
    'It comes off its open tasks right away, and its token and webhook stop working.',
    'Il est retiré de ses tâches en cours immédiatement, et son jeton et son webhook cessent de fonctionner.',
    '它会立即从正在进行的任务中移除，其令牌和 Webhook 将失效。',
  ],
  noneYet: ['No agents yet.', 'Aucun agent pour l’instant.', '还没有代理。'],
  ready: [(name: string) => `${name} is connected`, (name: string) => `${name} est connecté`, (name: string) => `${name} 已连接`],
  copyBoth: [
    'Copy these now — they won’t be shown again. The token lets the agent read and write in its projects through MCP; the secret checks that a webhook came from Tuff.',
    'Copiez-les maintenant\u00a0: ils ne seront plus affichés. Le jeton permet à l’agent de lire et d’écrire dans ses projets via MCP\u00a0; le secret vérifie qu’un webhook vient bien de Tuff.',
    '请立即复制，之后将不再显示。令牌让代理通过 MCP 在其项目中读写；密钥用于验证 Webhook 来自 Tuff。',
  ],
  token: ['Token', 'Jeton', '令牌'],
  secret: ['Webhook secret', 'Secret du webhook', 'Webhook 密钥'],
  done: ['Done', 'Terminé', '完成'],
  reachWebhook: ['Webhook', 'Webhook', 'Webhook'],
  reachedHead: ['How it’s reached', 'Comment il est joint', '连接方式'],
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
  cliNotThere: [(machine: string) => `Not on ${machine}`, (machine: string) => `Absent de ${machine}`],
  /* Grok Build runs only with the Mac's “Run commands without asking” on, for now. */
  cliNeedsTrusted: [
    'Grok Build needs “Run commands without asking”.',
    'Grok Build a besoin de « Exécuter des commandes sans demander ».',
    'Grok Build 需要开启“Run commands without asking”。',
  ],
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
  onThisMac: ['On this Mac', 'Sur ce Mac'],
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
  people: ['People', 'Personnes', '成员'],
  copy: ['Copy', 'Copier', '复制'],
  copied: ['Copied', 'Copié', '已复制'],
  couldntConnect: ['Couldn’t connect the agent. Try again.', 'Impossible de connecter l’agent. Réessayez.', '无法连接代理，请重试。'],
  couldntDisconnect: ['Couldn’t disconnect. Try again.', 'Impossible de déconnecter. Réessayez.', '无法断开连接，请重试。'],
  nameLabel: ['Agent name', 'Nom de l’agent', '代理名称'],
  couldntRename: ['Couldn’t rename it. Try again.', 'Impossible de le renommer. Réessayez.', '无法重命名，请重试。'],
  newToken: ['New token', 'Nouveau jeton', '新令牌'],
  stopped: ['Stopped', 'Arrêté', '已停止'],
  /** Its webhook, turned off when its account changed hands. */
  reachStopped: [
    'Nothing is sent to this agent. Its address was set before your account changed hands. Enter the address again to start sending, with a new secret.',
    'Rien n’est envoyé à cet agent. Son adresse a été définie avant que votre compte change de main. Saisissez de nouveau l’adresse pour reprendre les envois, avec un nouveau secret.',
    '不会向此代理发送任何内容。它的地址是在你的账户易主之前设置的。重新输入地址即可恢复发送，并使用新密钥。',
  ],
  newTokenAsk: [
    (name: string) => `Make a new token for ${name}?`,
    (name: string) => `Créer un nouveau jeton pour ${name} ?`,
    (name: string) => `为 ${name} 创建新令牌？`,
  ],
  newTokenFor: [
    (name: string) => `New token for ${name}`,
    (name: string) => `Nouveau jeton pour ${name}`,
    (name: string) => `为 ${name} 创建新令牌`,
  ],
  /** Its tokens ended and its webhook off: a new token starts it again. */
  newTokenSays: [
    'The old token stops working now. The agent keeps its projects and tasks, and works again once you give it the new token.',
    'L’ancien jeton cesse de fonctionner tout de suite. L’agent garde ses projets et ses tâches, et fonctionne à nouveau dès que vous lui donnez le nouveau jeton.',
    '旧令牌立即失效。代理会保留其项目和任务，获得新令牌后即可恢复工作。',
  ],
  newTokenGo: ['Make new token', 'Créer le jeton', '创建新令牌'],
  couldntNewToken: [
    'Couldn’t make a new token. Try again.',
    'Impossible de créer un nouveau jeton. Réessayez.',
    '无法创建新令牌，请重试。',
  ],
  /* Its page. */
  pictureOf: [(name: string) => `Picture for ${name}`, (name: string) => `Photo de ${name}`, (name: string) => `${name} 的图片`],
  uploadPicture: ['Upload picture', 'Importer une photo', '上传图片'],
  changePicture: ['Change picture', 'Changer la photo', '更改图片'],
  removePicture: ['Remove picture', 'Retirer la photo', '移除图片'],
  avatar: ['Avatar', 'Avatar', '头像'],
  robot: [(n: number) => `Robot ${n}`, (n: number) => `Robot ${n}`, (n: number) => `机器人 ${n}`],
  initials: ['Initials', 'Initiales', '首字母'],
  couldntChangeAvatar: ['Couldn’t change the avatar. Try again.', 'Impossible de changer l’avatar. Réessayez.', '无法更改头像，请重试。'],
  uploading: ['Uploading…', 'Importation…', '上传中…'],
  couldntUpload: ['Couldn’t upload. Try again.', 'Impossible d’importer. Réessayez.', '上传失败，请重试。'],
  noProjects: ['Not in any projects.', 'Dans aucun projet.', '不在任何项目中。'],
  addToProject: ['Add to a project', 'Ajouter à un projet', '加入项目'],
  removeFrom: [
    (project: string) => `Remove from ${project}`,
    (project: string) => `Retirer de ${project}`,
    (project: string) => `从 ${project} 移除`,
  ],
  couldntAdd: ['Couldn’t add it to the project. Try again.', 'Impossible de l’ajouter au projet. Réessayez.', '无法将其加入项目，请重试。'],
  couldntRemove: [
    'Couldn’t remove it from the project. Try again.',
    'Impossible de le retirer du projet. Réessayez.',
    '无法将其从项目中移除，请重试。',
  ],
  /* Tuff's connector signed in as it. */
  signedInHead: ['Signed in through Tuff’s connector', 'Connecté via le connecteur de Tuff', '通过 Tuff 连接器登录'],
  signedInBy: [
    (who: string, when: string) => `By ${who} · ${when}`,
    (who: string, when: string) => `Par ${who} · ${when}`,
    (who: string, when: string) => `由 ${who} · ${when}`,
  ],
  endConnection: ['Disconnect', 'Déconnecter', '断开连接'],
  endConnectionOf: [
    (client: string) => `Disconnect ${client}`,
    (client: string) => `Déconnecter ${client}`,
    (client: string) => `断开 ${client}`,
  ],
  couldntEndConnection: ['Couldn’t disconnect it. Try again.', 'Impossible de le déconnecter. Réessayez.', '无法断开连接，请重试。'],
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
    '它会等待任务。需要安装 Claude Code、Codex、Grok Build 或 Antigravity。',
  ],
  runnerStepGiveHead: ['Give it a task', 'Attribuez-lui une tâche'],
  runnerStepGive: [
    'It starts its CLI for each one, and you see the steps on the task.',
    'Il lance sa CLI pour chacune, et vous voyez les étapes sur la tâche.',
    '它会为每个任务启动其 CLI，你可以在任务中看到步骤。',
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
  /* The CLIs a person is offered, named — `offeredNames` in `ui/agentCli.ts`. */
  runnerNoCli: [
    (names: string[]) => `No AI to run agents is on that computer yet. Install ${orList(names, 'or')}.`,
    (names: string[]) => `Aucune IA pour exécuter les agents sur cet ordinateur pour l’instant. Installez ${orList(names, 'ou')}.`,
    (names: string[]) => `那台电脑上还没有可运行代理的 AI。请安装 ${orList(names, '或')}。`,
  ],
  runnerNoCliHelp: ['How to install one', 'Comment en installer une'],
  reachToRunner: [
    'Tuff stops calling it. Its work waits for the runner on your computer.',
    'Tuff cesse de l’appeler. Son travail attend le runner de votre ordinateur.',
  ],
})
