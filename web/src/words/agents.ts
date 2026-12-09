import { one, onLinuxApp, orList, say } from '../data/words.js'

/** Agents — `ui/Agents.tsx`. */
export const AGENTS = say({
  head: ['Agents', 'Agents', 'Agentes', '代理'],
  message: ['Message', 'Envoyer un message', 'Enviar mensagem', '消息'],
  about: [
    'Give a task to an agent, or mention it, and it gets to work. It can only work in the projects you choose, with your permissions there.',
    'Attribuez une tâche à un agent, ou mentionnez-le, et il se met au travail. Il ne travaille que dans les projets que vous choisissez, avec vos autorisations.',
    'Atribua uma tarefa a um agente, ou mencione-o, e ele começa a trabalhar. Ele só trabalha nos projetos que você escolher, com as suas permissões neles.',
    '把任务交给代理，或提及它，它就会开始工作。它只能在你选择且你拥有相应权限的项目中工作。',
  ],
  connect: ['Connect an agent', 'Connecter un agent', 'Conectar um agente', '连接代理'],
  connecting: ['Connecting…', 'Connexion…', 'Conectando…', '正在连接…'],
  connectShort: ['Connect', 'Connecter', 'Conectar', '连接'],
  defaultName: ['AI Agent', 'Agent IA', 'Agente de IA', 'AI 代理'],
  namePlaceholder: ['What it’s called here', 'Son nom ici', 'Como ele se chama aqui', '它在这里的名称'],
  findProject: ['Find a project', 'Trouver un projet', 'Encontrar um projeto', '查找项目'],
  setUp: ['Setting it up', 'Mise en place', 'Configuração', '正在设置'],
  reachMcp: ['MCP', 'MCP', 'MCP', 'MCP'],
  /* One short line under each way it is reached — the picker in the
     connect window and on its page. */
  reachMcpLine: ['It comes for its tasks', 'Il prend ses tâches', 'Ele vem buscar as tarefas', '它主动来领取任务'],
  otherClient: ['Other', 'Autre', 'Outro', '其他'],
  stepServer: [
    'Add Tuff to your agent as an MCP server, with the token above.',
    'Ajoutez Tuff à votre agent comme serveur MCP, avec le jeton ci-dessus.',
    'Adicione o Tuff ao seu agente como servidor MCP, com o token acima.',
    '将 Tuff 作为 MCP 服务器添加到你的代理，使用上面的令牌。',
  ],
  stepServerLater: [
    'Add Tuff to your agent as an MCP server, with the token Tuff showed when it was connected.',
    'Ajoutez Tuff à votre agent comme serveur MCP, avec le jeton affiché par Tuff à la connexion.',
    'Adicione o Tuff ao seu agente como servidor MCP, com o token que o Tuff mostrou quando ele foi conectado.',
    '将 Tuff 作为 MCP 服务器添加到你的代理，使用连接时 Tuff 显示的令牌。',
  ],
  stepPrompt: [
    'Tell it how to work on its tasks — the prompt below.',
    'Dites-lui comment travailler sur ses tâches — le prompt ci-dessous.',
    'Diga a ele como trabalhar nas tarefas — o prompt abaixo.',
    '告诉它如何处理任务——见下方提示词。',
  ],
  stepWakeClaude: [
    'Run it when you like, or keep it going: in Claude Code, /loop 15m followed by the prompt.',
    'Lancez-le quand vous voulez, ou laissez-le tourner : dans Claude Code, /loop 15m suivi du prompt.',
    'Rode-o quando quiser ou deixe-o rodando: no Claude Code, /loop 15m seguido do prompt.',
    '随意运行，或保持运行：在 Claude Code 中使用 /loop 15m 加提示词。',
  ],
  stepWake: [
    'Run it when you like, or on a schedule. It takes what was given to it since.',
    'Lancez-le quand vous voulez, ou à intervalles réguliers. Il prend ce qui lui a été attribué entre-temps.',
    'Rode-o quando quiser ou em um agendamento. Ele pega o que foi atribuído a ele desde então.',
    '随意运行，或按计划运行。它会领取期间分配给它的任务。',
  ],
  serverLabel: ['MCP server', 'Serveur MCP', 'Servidor MCP', 'MCP 服务器'],
  promptLabel: ['Prompt', 'Prompt', 'Prompt', '提示词'],
  pluginLabel: [
    'Or the Tuff plugin, in place of the MCP server',
    'Ou le plugin Tuff, à la place du serveur MCP',
    'Ou o plugin do Tuff, no lugar do servidor MCP',
  ],
  pluginLine: [
    'It also shows the agent’s steps on its task, and stops it when someone presses Stop.',
    'Il affiche aussi les étapes de l’agent sur sa tâche, et l’arrête quand quelqu’un appuie sur Arrêter.',
    'Ele também mostra as etapas do agente na tarefa e o interrompe quando alguém clica em Parar.',
  ],
  pluginAlone: [
    'If Tuff is already connected to this agent another way, by hand or through claude.ai, remove that connection first. Otherwise the agent may use it and work under its name.',
    'Si Tuff est déjà connecté à cet agent d’une autre façon, à la main ou via claude.ai, supprimez d’abord cette connexion. Sinon l’agent risque de l’utiliser et de travailler sous son nom.',
    'Se o Tuff já estiver conectado a este agente de outra forma, manualmente ou pelo claude.ai, remova essa conexão primeiro. Caso contrário, o agente pode usá-la e trabalhar com o nome dela.',
  ],
  codexEnvLine: [
    'Every program your shell starts can read this variable, and the token in it.',
    'Tous les programmes que lance votre shell peuvent lire cette variable, et le jeton qu’elle contient.',
    'Qualquer programa que o seu shell iniciar pode ler esta variável e o token que ela contém.',
  ],
  stepsLabel: ['Show its steps on the task', 'Afficher ses étapes sur la tâche', 'Mostrar as etapas na tarefa'],
  stepsLine: [
    'Off until you turn it on, on your computer. Tuff then shows the steps it takes, the files it changes and the commands it runs. Nothing it reads leaves your computer.',
    'Désactivé tant que vous ne l’activez pas sur votre ordinateur. Tuff affiche alors ses étapes, les fichiers qu’il modifie et les commandes qu’il lance. Rien de ce qu’il lit ne quitte votre ordinateur.',
    'Desativado até você ativar no seu computador. Aí o Tuff mostra as etapas que ele executa, os arquivos que altera e os comandos que roda. Nada do que ele lê sai do seu computador.',
  ],
  copyToken: [
    'Copy the token now — it won’t be shown again. It’s already in the setup below.',
    'Copiez le jeton maintenant : il ne sera plus affiché. Il figure déjà dans la configuration ci-dessous.',
    'Copie o token agora — ele não será mostrado de novo. Ele já está na configuração abaixo.',
    '请立即复制令牌，之后将不再显示。它已包含在下方配置中。',
  ],
  reachWebhookLine: ['Tuff calls its address', 'Tuff appelle son adresse', 'O Tuff chama o endereço dele', 'Tuff 调用它的地址'],
  /* Short enough for a third of the connect window; the line says whose. */
  reachRoutine: ['Routine', 'Routine', 'Rotina', '例行运行'],
  reachRoutineLine: ['Tuff wakes Claude Code', 'Tuff réveille Claude Code', 'O Tuff aciona o Claude Code', 'Tuff 唤醒 Claude Code'],
  /* What happens after Connect, for an agent through MCP. */
  mcpHow: ['How it connects', 'Comment il se connecte', 'Como ele se conecta', '连接方式'],
  mcpStepConnect: ['Connect', 'Connectez-le', 'Conecte', '连接'],
  mcpStepToken: [
    'You get its token, shown once, and a ready setup.',
    'Vous recevez son jeton, affiché une seule fois, et une configuration prête.',
    'Você recebe o token dele, mostrado uma única vez, e uma configuração pronta.',
    '你会获得只显示一次的令牌，以及一份现成的配置。',
  ],
  mcpStepServerHead: [
    'Add Tuff as an MCP server',
    'Ajoutez Tuff comme serveur MCP',
    'Adicione o Tuff como servidor MCP',
    '将 Tuff 添加为 MCP 服务器',
  ],
  mcpStepServer: [
    'In your agent, with that token.',
    'Dans votre agent, avec ce jeton.',
    'No seu agente, com esse token.',
    '在你的代理中，使用该令牌。',
  ],
  mcpStepRunHead: ['Run it with the prompt', 'Lancez-le avec le prompt', 'Rode-o com o prompt', '用提示词运行它'],
  mcpStepRun: [
    'It takes its tasks and reports back. Tuff sends it nothing.',
    'Il prend ses tâches et en rend compte. Tuff ne lui envoie rien.',
    'Ele pega as tarefas e informa o resultado. O Tuff não envia nada a ele.',
    '它会领取任务并回报。Tuff 不会主动向它发送任何内容。',
  ],
  /* Changing it on its page. */
  reachSave: ['Save', 'Enregistrer', 'Salvar', '保存'],
  reachCancel: ['Cancel', 'Annuler', 'Cancelar', '取消'],
  reachSaving: ['Saving…', 'Enregistrement…', 'Salvando…', '保存中…'],
  reachKeyCleared: [
    'Saving removes the saved Authorization header.',
    'L’enregistrement retire l’en-tête Authorization enregistré.',
    'Salvar remove o cabeçalho Authorization salvo.',
    '保存后将移除已保存的 Authorization 请求头。',
  ],
  reachNewSecretAhead: [
    'You’ll get a new webhook secret, and the old one stops working.',
    'Vous recevrez un nouveau secret de webhook, et l’ancien cessera de fonctionner.',
    'Você vai receber um novo segredo de webhook, e o antigo para de funcionar.',
    '你将获得新的 Webhook 密钥，旧密钥将失效。',
  ],
  reachToMcp: [
    'Tuff stops calling it, and removes its URL and Authorization header.',
    'Tuff cesse de l’appeler, et retire son URL et son en-tête Authorization.',
    'O Tuff para de chamá-lo e remove a URL e o cabeçalho Authorization dele.',
    'Tuff 将停止调用它，并移除其 URL 和 Authorization 请求头。',
  ],
  reachNewSecret: [
    'Copy the secret now — it won’t be shown again. It checks that a webhook came from Tuff.',
    'Copiez le secret maintenant\u00a0: il ne sera plus affiché. Il vérifie qu’un webhook vient bien de Tuff.',
    'Copie o segredo agora — ele não será mostrado de novo. Ele confirma que um webhook veio do Tuff.',
    '请立即复制密钥，之后将不再显示。它用于验证 Webhook 确实来自 Tuff。',
  ],
  reachSecretFor: [
    (name: string) => `Webhook secret for ${name}`,
    (name: string) => `Secret du webhook de ${name}`,
    (name: string) => `Segredo do webhook de ${name}`,
    (name: string) => `${name} 的 Webhook 密钥`,
  ],
  couldntReach: [
    'Couldn’t change how it’s reached. Try again.',
    'Impossible de changer la façon de le joindre. Réessayez.',
    'Não foi possível mudar como ele é acionado. Tente novamente.',
    '无法更改连接方式，请重试。',
  ],
  projectsWebhook: [
    'Where it works. It can do there what you can.',
    'Là où il travaille. Il peut y faire ce que vous pouvez.',
    'Onde ele trabalha. Lá, ele pode fazer o que você pode.',
    '它工作的地方。它在那里可以执行你能执行的操作。',
  ],
  name: ['Name', 'Nom', 'Nome', '名称'],
  projects: ['Projects', 'Projets', 'Projetos', '项目'],
  webhook: ['Webhook URL', 'URL du webhook', 'URL do webhook', 'Webhook URL'],
  webhookHint: [
    'Where Tuff sends a task given to the agent, or a mention of it. Signed, like every webhook.',
    'L’adresse où Tuff envoie une tâche attribuée à l’agent, ou une mention. Signé, comme chaque webhook.',
    'Para onde o Tuff envia uma tarefa atribuída ao agente ou uma menção a ele. Assinado, como todo webhook.',
    'Tuff 向此地址发送交给代理的任务或对它的提及。像所有 Webhook 一样会签名。',
  ],
  connectedBy: [
    (who: string) => `Connected by ${who}`,
    (who: string) => `Connecté par ${who}`,
    (who: string) => `Conectado por ${who}`,
    (who: string) => `由 ${who} 连接`,
  ],
  inProjects: [
    (n: number) => `${n} ${one(n) ? 'project' : 'projects'}`,
    (n: number) => `${n} ${one(n) ? 'projet' : 'projets'}`,
    (n: number) => `${n} ${one(n) ? 'projeto' : 'projetos'}`,
    (n: number) => `${n} 个项目`,
  ],
  activeAgo: [
    (when: string) => `active ${when}`,
    (when: string) => `actif ${when}`,
    (when: string) => `ativo ${when}`,
    (when: string) => `${when}活跃`,
  ],
  neverActive: ['not active yet', 'pas encore actif', 'ainda não ativo', '尚未活跃'],
  disconnect: ['Disconnect', 'Déconnecter', 'Desconectar', '断开连接'],
  disconnectName: [
    (name: string) => `Disconnect ${name}?`,
    (name: string) => `Déconnecter ${name} ?`,
    (name: string) => `Desconectar ${name}?`,
    (name: string) => `断开 ${name}？`,
  ],
  disconnectSays: [
    'It comes off its open tasks right away, and its token and webhook stop working.',
    'Il est retiré de ses tâches en cours immédiatement, et son jeton et son webhook cessent de fonctionner.',
    'Ele sai das tarefas abertas na hora, e o token e o webhook dele param de funcionar.',
    '它会立即从正在进行的任务中移除，其令牌和 Webhook 将失效。',
  ],
  noneYet: ['No agents yet.', 'Aucun agent pour l’instant.', 'Nenhum agente ainda.', '还没有代理。'],
  ready: [
    (name: string) => `${name} is connected`,
    (name: string) => `${name} est connecté`,
    (name: string) => `${name} está conectado`,
    (name: string) => `${name} 已连接`,
  ],
  copyBoth: [
    'Copy these now — they won’t be shown again. The token lets the agent read and write in its projects through MCP; the secret checks that a webhook came from Tuff.',
    'Copiez-les maintenant\u00a0: ils ne seront plus affichés. Le jeton permet à l’agent de lire et d’écrire dans ses projets via MCP\u00a0; le secret vérifie qu’un webhook vient bien de Tuff.',
    'Copie agora — eles não serão mostrados de novo. O token permite que o agente leia e escreva nos projetos dele via MCP; o segredo confirma que um webhook veio do Tuff.',
    '请立即复制，之后将不再显示。令牌让代理通过 MCP 在其项目中读写；密钥用于验证 Webhook 来自 Tuff。',
  ],
  token: ['Token', 'Jeton', 'Token', '令牌'],
  secret: ['Webhook secret', 'Secret du webhook', 'Segredo do webhook', 'Webhook 密钥'],
  done: ['Done', 'Terminé', 'Concluído', '完成'],
  reachWebhook: ['Webhook', 'Webhook', 'Webhook', 'Webhook'],
  reachedHead: ['How it’s reached', 'Comment il est joint', 'Como ele é acionado', '连接方式'],
  /* Read only or full access. */
  accessHead: ['Access', 'Accès', 'Acesso'],
  fullAccess: ['Full access', 'Accès complet', 'Acesso total'],
  readOnly: ['Read only', 'Lecture seule', 'Somente leitura'],
  fullAccessHint: [
    'It can read and change what its projects hold, with the permissions it has there.',
    'Il peut lire et modifier ce que contiennent ses projets, avec les autorisations qu’il y a.',
    'Ele pode ler e alterar o que os projetos dele contêm, com as permissões que tem neles.',
  ],
  readOnlyHint: [
    'It can read its projects and can’t change anything: no tasks, comments, files or messages.',
    'Il peut lire ses projets et ne peut rien modifier : ni tâches, ni commentaires, ni fichiers, ni messages.',
    'Ele pode ler os projetos dele e não pode alterar nada: nem tarefas, comentários, arquivos ou mensagens.',
  ],
  makeReadOnly: ['Make read only', 'Passer en lecture seule', 'Tornar somente leitura'],
  onlyConnectorWidens: [
    (name: string) => `Only ${name} can give it full access again.`,
    (name: string) => `Seul ${name} peut lui redonner l’accès complet.`,
    (name: string) => `Só ${name} pode dar acesso total a ele de novo.`,
  ],
  accessFailed: [
    'Couldn’t change its access. Try again.',
    'Impossible de modifier son accès. Réessayez.',
    'Não foi possível alterar o acesso dele. Tente novamente.',
  ],
  /* Standing approvals. */
  allowsHead: ['Allowed without asking', 'Autorisé sans demander', 'Permitido sem perguntar'],
  allowsBy: [
    (project: string, who: string, when: string) => `${project} · allowed by ${who}, ${when}`,
    (project: string, who: string, when: string) => `${project} · autorisé par ${who}, ${when}`,
    (project: string, who: string, when: string) => `${project} · permitido por ${who}, ${when}`,
  ],
  allowsTakeBack: ['Take back', 'Retirer', 'Revogar'],
  allowsTakeBackOf: [(kind: string) => `Take back ${kind}`, (kind: string) => `Retirer ${kind}`, (kind: string) => `Revogar ${kind}`],
  couldntTakeBack: [
    'Couldn’t take it back. Try again.',
    'Impossible de le retirer. Réessayez.',
    'Não foi possível revogar. Tente novamente.',
  ],
  allowsNone: [
    'Nothing yet. Approve always on a request adds it here.',
    'Rien pour l’instant. « Toujours approuver » sur une demande l’ajoute ici.',
    'Nada ainda. “Sempre aprovar” em uma solicitação adiciona o item aqui.',
  ],
  holdsRunner: [
    'Its runner refuses pushing, merging and deleting branches until someone approves.',
    'Son exécuteur refuse les push, les fusions et la suppression de branches tant que personne n’a approuvé.',
    'O runner dele recusa push, merge e exclusão de branches até alguém aprovar.',
  ],
  holdsNot: [
    'Tuff records approvals. The agent’s own setup decides whether it waits for them.',
    'Tuff enregistre les autorisations. C’est la configuration de l’agent qui décide s’il les attend.',
    'O Tuff registra as aprovações. É a configuração do próprio agente que decide se ele espera por elas.',
  ],
  /* Whom it takes work from. */
  givesHead: ['Who can give it work', 'Qui peut lui confier du travail', 'Quem pode passar trabalho a ele'],
  givesMe: ['Only me', 'Moi seulement', 'Só eu'],
  givesMeLine: [
    'Others can’t assign or mention it',
    'Les autres ne peuvent ni l’attribuer ni le mentionner',
    'Outras pessoas não podem atribuir tarefas a ele nem mencioná-lo',
  ],
  givesOnly: [(name: string) => `Only ${name}`, (name: string) => `Seulement ${name}`, (name: string) => `Só ${name}`],
  givesOnlyLine: [
    (name: string) => `Only ${name} can assign or mention it`,
    (name: string) => `Seul ${name} peut l’attribuer ou le mentionner`,
    (name: string) => `Só ${name} pode atribuir tarefas a ele ou mencioná-lo`,
  ],
  givesProject: ['Everyone on its projects', 'Tout le monde sur ses projets', 'Todos nos projetos dele'],
  givesProjectLine: [
    'Anyone who can assign tasks there',
    'Toute personne pouvant y attribuer des tâches',
    'Qualquer pessoa que possa atribuir tarefas lá',
  ],
  givesHint: [
    'It runs where you run it, with your access there. Tasks it already has stay on it.',
    'Il s’exécute là où vous le lancez, avec vos accès. Les tâches qu’il a déjà lui restent attribuées.',
    'Ele roda onde você o executa, com o seu acesso. As tarefas que ele já tem continuam com ele.',
  ],
  /* Under the choice while it runs Antigravity and anybody but its connector may give it work. */
  givesAgyShared: [
    'Google’s terms don’t allow one Antigravity subscription to be shared between people.',
    'Les conditions de Google n’autorisent pas le partage d’un abonnement Antigravity entre plusieurs personnes.',
    'Os termos do Google não permitem que uma assinatura do Antigravity seja compartilhada entre pessoas.',
  ],
  couldntChangeGives: [
    'Couldn’t change who can give it work. Try again.',
    'Impossible de modifier qui peut lui confier du travail. Réessayez.',
    'Não foi possível alterar quem pode passar trabalho a ele. Tente novamente.',
  ],
  /* Chosen people. */
  givesChosen: ['Chosen people', 'Personnes choisies', 'Pessoas escolhidas'],
  givesChosenLine: ['You and the people you pick', 'Vous et les personnes que vous choisissez', 'Você e as pessoas que escolher'],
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
    (names: string[]) =>
      names.length > 3
        ? `${names[0]} e mais ${names.length - 1}`
        : names.length > 1
          ? `${names.slice(0, -1).join(', ')} e ${names.at(-1)}`
          : (names[0] ?? ''),
  ],
  givesChosenOfLine: [
    'They can assign or mention it',
    'Ces personnes peuvent l’attribuer ou le mentionner',
    'Essas pessoas podem atribuir tarefas a ele ou mencioná-lo',
  ],
  chosenFind: ['Find a person', 'Trouver une personne', 'Encontrar uma pessoa'],
  chosenNoneFound: [
    'Nobody on its projects by that name.',
    'Personne de ce nom sur ses projets.',
    'Ninguém com esse nome nos projetos dele.',
  ],
  /** Beside its connector in the picker, ticked and not to be unticked. */
  chosenAlways: ['Always', 'Toujours', 'Sempre'],
  chosenTick: [
    (name: string) => `Can give it work: ${name}`,
    (name: string) => `Peut lui confier du travail : ${name}`,
    (name: string) => `Pode passar trabalho a ele: ${name}`,
  ],
  couldntChangePeople: [
    'Couldn’t change the people. Try again.',
    'Impossible de modifier les personnes. Réessayez.',
    'Não foi possível alterar as pessoas. Tente novamente.',
  ],
  /* Its page in tabs. */
  tabs: ['Agent', 'Agent', 'Agente'],
  tabOverview: ['Overview', 'Aperçu', 'Visão geral'],
  tabSettings: ['Settings', 'Paramètres', 'Configurações'],
  tabCapabilities: ['Capabilities', 'Capacités', 'Capacidades'],
  descriptionLabel: ['Description', 'Description', 'Descrição'],
  descriptionPlaceholder: ['What it’s for', 'À quoi il sert', 'Para que ele serve'],
  couldntSaveDescription: [
    'Couldn’t save the description. Try again.',
    'Impossible d’enregistrer la description. Réessayez.',
    'Não foi possível salvar a descrição. Tente novamente.',
  ],
  /* Its own instructions, on Settings. */
  instructionsHead: ['Instructions', 'Instructions', 'Instruções'],
  instructionsPlaceholder: [
    'How this agent works: its role, what it checks, what it leaves alone',
    'Comment travaille cet agent : son rôle, ce qu’il vérifie, ce qu’il ne touche pas',
    'Como este agente trabalha: o papel dele, o que ele verifica, o que ele não toca',
  ],
  instructionsHint: [
    'Sent to the agent with every task, after the task itself and the project’s instructions for agents. Up to 4,000 characters. Everyone in the workspace can read these. Don’t put keys or passwords here.',
    'Envoyées à l’agent avec chaque tâche, après la tâche elle-même et les instructions du projet pour les agents. Jusqu’à 4 000 caractères. Tout le monde dans l’espace de travail peut les lire. N’y mettez ni clés ni mots de passe.',
    'Enviadas ao agente com cada tarefa, depois da própria tarefa e das instruções do projeto para agentes. Até 4.000 caracteres. Todos no espaço de trabalho podem lê-las. Não coloque chaves nem senhas aqui.',
  ],
  noInstructions: ['No instructions yet.', 'Pas encore d’instructions.', 'Nenhuma instrução ainda.'],
  couldntSaveInstructions: [
    'Couldn’t save the instructions. Try again.',
    'Impossible d’enregistrer les instructions. Réessayez.',
    'Não foi possível salvar as instruções. Tente novamente.',
  ],
  /* Its memory, on Settings under Instructions. */
  memoryHead: ['Memory', 'Mémoire', 'Memória'],
  memoryHint: [
    'Notes the agent keeps between runs, one document in each project. Anyone on the project can read and correct them.',
    'Les notes que l’agent garde d’une exécution à l’autre, un document par projet. Tout le monde sur le projet peut les lire et les corriger.',
    'Anotações que o agente guarda entre uma execução e outra, um documento em cada projeto. Qualquer pessoa no projeto pode lê-las e corrigi-las.',
  ],
  memoryNone: ['None yet', 'Aucune pour l’instant', 'Nenhuma ainda'],
  memoryNoProjects: [
    'It isn’t on any of your projects.',
    'Il n’est sur aucun de vos projets.',
    'Ele não está em nenhum dos seus projetos.',
  ],
  memoryOpen: [(name: string) => `Open ${name}`, (name: string) => `Ouvrir ${name}`, (name: string) => `Abrir ${name}`],
  /* How it runs, for an agent reached by a runner. */
  runtimeHead: ['Runtime', 'Exécution', 'Execução'],
  cliLabel: ['CLI', 'CLI', 'CLI'],
  cliHint: ['What it starts for each task', 'Ce qu’il lance pour chaque tâche', 'O que ele inicia para cada tarefa'],
  cliNotHeard: [
    'What it starts for each task. Its runner hasn’t said yet what’s on its computer.',
    'Ce qu’il lance pour chaque tâche. Son runner n’a pas encore indiqué ce qu’il y a sur son ordinateur.',
    'O que ele inicia para cada tarefa. O runner dele ainda não informou o que há no computador.',
  ],
  /* No restart: the runner looks again every minute while one is missing (`runner.js`, `recheck`). */
  cliInstall: [
    (name: string, how: string) => `${name} isn’t on its computer yet. Install it with ${how}.`,
    (name: string, how: string) => `${name} n’est pas encore sur son ordinateur. Installez-le avec ${how}.`,
    (name: string, how: string) => `${name} ainda não está no computador dele. Instale com ${how}.`,
  ],
  cliInstallHelp: ['How to install', 'Comment l’installer', 'Como instalar'],
  /* There and not starting — a self-update cut off halfway. Its installer won't write over it, so the fix moves it aside first. */
  cliBroken: [
    (name: string, fix: string) => `${name} is installed but won’t start. Reinstall it with ${fix}.`,
    (name: string, fix: string) => `${name} est installé mais ne démarre pas. Réinstallez-le avec ${fix}.`,
    (name: string, fix: string) => `${name} está instalado, mas não inicia. Reinstale com ${fix}.`,
  ],
  cliFixHelp: ['How to fix', 'Comment le réparer', 'Como corrigir'],
  cliWontStart: [
    (machine: string) => `Won’t start on ${machine}`,
    (machine: string) => `Ne démarre pas sur ${machine}`,
    (machine: string) => `Não inicia em ${machine}`,
  ],
  cliNotThere: [
    (machine: string) => `Not on ${machine}`,
    (machine: string) => `Absent de ${machine}`,
    (machine: string) => `Não está em ${machine}`,
  ],
  /* Grok Build runs only with the Mac's “Run commands without asking” on, for now. */
  cliNeedsTrusted: [
    'Grok Build needs “Run commands without asking”.',
    'Grok Build a besoin de « Exécuter des commandes sans demander ».',
    'O Grok Build precisa de “Executar comandos sem perguntar”.',
    'Grok Build 需要开启“Run commands without asking”。',
  ],
  cliNotSeen: ['Not found yet', 'Pas encore trouvé', 'Ainda não encontrado'],
  modelLabel: ['Model', 'Modèle', 'Modelo'],
  modelHint: ['Leave empty for its default', 'Laissez vide pour le modèle par défaut', 'Deixe em branco para usar o padrão'],
  modelDefault: [(cli: string) => `${cli} default`, (cli: string) => `Par défaut de ${cli}`, (cli: string) => `Padrão do ${cli}`],
  modelBad: ['Letters, digits and . _ : / - only', 'Lettres, chiffres et . _ : / - uniquement', 'Apenas letras, números e . _ : / -'],
  modelFromList: [
    (cli: string, machine: string) => `The models ${cli} offers on ${machine}`,
    (cli: string, machine: string) => `Les modèles que propose ${cli} sur ${machine}`,
    (cli: string, machine: string) => `Os modelos que o ${cli} oferece em ${machine}`,
  ],
  modelNotInList: [
    (cli: string) => `Not in ${cli}’s list`,
    (cli: string) => `Absent de la liste de ${cli}`,
    (cli: string) => `Não está na lista do ${cli}`,
  ],
  modelOther: ['Other…', 'Autre…', 'Outro…'],
  modelOtherHint: ['Type the model’s ID', 'Saisissez l’ID du modèle', 'Digite o ID do modelo'],
  modelIdPlaceholder: ['Model ID', 'ID du modèle', 'ID do modelo'],
  thinkingLabel: ['Thinking', 'Réflexion', 'Raciocínio'],
  thinkingHint: ['How hard it thinks', 'Avec quelle intensité il réfléchit', 'Quanto ele raciocina'],
  thinkingDefault: ['Default', 'Par défaut', 'Padrão'],
  thinkingLow: ['Low', 'Faible', 'Baixo'],
  thinkingMedium: ['Medium', 'Moyenne', 'Médio'],
  thinkingHigh: ['High', 'Élevée', 'Alto'],
  thinkingMax: ['Max', 'Max', 'Máximo'],
  atOnceLabel: ['At once', 'En parallèle', 'Ao mesmo tempo'],
  atOnceHint: [
    'How many tasks it works on at the same time',
    'Combien de tâches il traite en même temps',
    'Em quantas tarefas ele trabalha ao mesmo tempo',
  ],
  atOnceFewer: ['Fewer', 'Moins', 'Menos'],
  atOnceMore: ['More', 'Plus', 'Mais'],
  couldntSaveRuntime: ['Couldn’t save it. Try again.', 'Impossible d’enregistrer. Réessayez.', 'Não foi possível salvar. Tente novamente.'],
  /* The group of what the desktop app keeps for the agent: this Mac, or on Linux this computer. */
  onThisMac: onLinuxApp() ? ['On this computer', 'Sur cet ordinateur', 'Neste computador'] : ['On this Mac', 'Sur ce Mac', 'Neste Mac'],
  /* What its CLI has on the machine — Capabilities. */
  capsHint: [
    'What its runner last said it found. Names only.',
    'Ce que son runner a trouvé lors de son dernier signalement. Les noms seulement.',
    'O que o runner dele encontrou da última vez que informou. Só os nomes.',
  ],
  capsNotYet: ['Its runner hasn’t said yet.', 'Son runner ne l’a pas encore indiqué.', 'O runner dele ainda não informou.'],
  skillsHead: ['Skills', 'Compétences', 'Skills'],
  mcpHead: ['MCP servers', 'Serveurs MCP', 'Servidores MCP'],
  capsNone: ['None', 'Aucun', 'Nenhum'],
  mcpOurs: [
    'Turned off for runs: it is this Tuff',
    'Désactivé pour les exécutions : c’est ce Tuff',
    'Desativado nas execuções: é este Tuff',
  ],
  people: ['People', 'Personnes', 'Pessoas', '成员'],
  copy: ['Copy', 'Copier', 'Copiar', '复制'],
  copied: ['Copied', 'Copié', 'Copiado', '已复制'],
  couldntConnect: [
    'Couldn’t connect the agent. Try again.',
    'Impossible de connecter l’agent. Réessayez.',
    'Não foi possível conectar o agente. Tente novamente.',
    '无法连接代理，请重试。',
  ],
  couldntDisconnect: [
    'Couldn’t disconnect. Try again.',
    'Impossible de déconnecter. Réessayez.',
    'Não foi possível desconectar. Tente novamente.',
    '无法断开连接，请重试。',
  ],
  nameLabel: ['Agent name', 'Nom de l’agent', 'Nome do agente', '代理名称'],
  couldntRename: [
    'Couldn’t rename it. Try again.',
    'Impossible de le renommer. Réessayez.',
    'Não foi possível renomeá-lo. Tente novamente.',
    '无法重命名，请重试。',
  ],
  newToken: ['New token', 'Nouveau jeton', 'Novo token', '新令牌'],
  /** Its tokens ended and its webhook off: a new token starts it again. */
  stopped: ['Stopped', 'Arrêté', 'Parado', '已停止'],
  /** Its webhook, turned off when its account changed hands. */
  reachStopped: [
    'Nothing is sent to this agent. Its address was set before your account changed hands. Enter the address again to start sending, with a new secret.',
    'Rien n’est envoyé à cet agent. Son adresse a été définie avant que votre compte change de main. Saisissez de nouveau l’adresse pour reprendre les envois, avec un nouveau secret.',
    'Nada é enviado a este agente. O endereço dele foi definido antes de a sua conta mudar de dono. Digite o endereço de novo para voltar a enviar, com um novo segredo.',
    '不会向此代理发送任何内容。它的地址是在你的账户易主之前设置的。重新输入地址即可恢复发送，并使用新密钥。',
  ],
  newTokenAsk: [
    (name: string) => `Make a new token for ${name}?`,
    (name: string) => `Créer un nouveau jeton pour ${name} ?`,
    (name: string) => `Gerar um novo token para ${name}?`,
    (name: string) => `为 ${name} 创建新令牌？`,
  ],
  newTokenFor: [
    (name: string) => `New token for ${name}`,
    (name: string) => `Nouveau jeton pour ${name}`,
    (name: string) => `Novo token para ${name}`,
    (name: string) => `为 ${name} 创建新令牌`,
  ],
  newTokenSays: [
    'The old token stops working now. The agent keeps its projects and tasks, and works again once you give it the new token.',
    'L’ancien jeton cesse de fonctionner tout de suite. L’agent garde ses projets et ses tâches, et fonctionne à nouveau dès que vous lui donnez le nouveau jeton.',
    'O token antigo para de funcionar agora. O agente mantém os projetos e as tarefas dele e volta a funcionar assim que você der o novo token a ele.',
    '旧令牌立即失效。代理会保留其项目和任务，获得新令牌后即可恢复工作。',
  ],
  newTokenGo: ['Make new token', 'Créer le jeton', 'Gerar novo token', '创建新令牌'],
  couldntNewToken: [
    'Couldn’t make a new token. Try again.',
    'Impossible de créer un nouveau jeton. Réessayez.',
    'Não foi possível gerar um novo token. Tente novamente.',
    '无法创建新令牌，请重试。',
  ],
  /* Its page. */
  pictureOf: [
    (name: string) => `Picture for ${name}`,
    (name: string) => `Photo de ${name}`,
    (name: string) => `Foto de ${name}`,
    (name: string) => `${name} 的图片`,
  ],
  uploadPicture: ['Upload picture', 'Importer une photo', 'Fazer upload de foto', '上传图片'],
  changePicture: ['Change picture', 'Changer la photo', 'Trocar foto', '更改图片'],
  removePicture: ['Remove picture', 'Retirer la photo', 'Remover foto', '移除图片'],
  avatar: ['Avatar', 'Avatar', 'Avatar', '头像'],
  robot: [(n: number) => `Robot ${n}`, (n: number) => `Robot ${n}`, (n: number) => `Robô ${n}`, (n: number) => `机器人 ${n}`],
  initials: ['Initials', 'Initiales', 'Iniciais', '首字母'],
  couldntChangeAvatar: [
    'Couldn’t change the avatar. Try again.',
    'Impossible de changer l’avatar. Réessayez.',
    'Não foi possível trocar o avatar. Tente novamente.',
    '无法更改头像，请重试。',
  ],
  uploading: ['Uploading…', 'Importation…', 'Enviando…', '上传中…'],
  couldntUpload: [
    'Couldn’t upload. Try again.',
    'Impossible d’importer. Réessayez.',
    'Não foi possível fazer o upload. Tente novamente.',
    '上传失败，请重试。',
  ],
  noProjects: ['Not in any projects.', 'Dans aucun projet.', 'Não está em nenhum projeto.', '不在任何项目中。'],
  addToProject: ['Add to a project', 'Ajouter à un projet', 'Adicionar a um projeto', '加入项目'],
  removeFrom: [
    (project: string) => `Remove from ${project}`,
    (project: string) => `Retirer de ${project}`,
    (project: string) => `Remover de ${project}`,
    (project: string) => `从 ${project} 移除`,
  ],
  couldntAdd: [
    'Couldn’t add it to the project. Try again.',
    'Impossible de l’ajouter au projet. Réessayez.',
    'Não foi possível adicioná-lo ao projeto. Tente novamente.',
    '无法将其加入项目，请重试。',
  ],
  couldntRemove: [
    'Couldn’t remove it from the project. Try again.',
    'Impossible de le retirer du projet. Réessayez.',
    'Não foi possível removê-lo do projeto. Tente novamente.',
    '无法将其从项目中移除，请重试。',
  ],
  /* Tuff's connector signed in as it. */
  signedInHead: [
    'Signed in through Tuff’s connector',
    'Connecté via le connecteur de Tuff',
    'Conectado pelo conector do Tuff',
    '通过 Tuff 连接器登录',
  ],
  signedInBy: [
    (who: string, when: string) => `By ${who} · ${when}`,
    (who: string, when: string) => `Par ${who} · ${when}`,
    (who: string, when: string) => `Por ${who} · ${when}`,
    (who: string, when: string) => `由 ${who} · ${when}`,
  ],
  endConnection: ['Disconnect', 'Déconnecter', 'Desconectar', '断开连接'],
  endConnectionOf: [
    (client: string) => `Disconnect ${client}`,
    (client: string) => `Déconnecter ${client}`,
    (client: string) => `Desconectar ${client}`,
    (client: string) => `断开 ${client}`,
  ],
  couldntEndConnection: [
    'Couldn’t disconnect it. Try again.',
    'Impossible de le déconnecter. Réessayez.',
    'Não foi possível desconectá-lo. Tente novamente.',
    '无法断开连接，请重试。',
  ],
  /* A runner on its connector's computer. */
  reachRunner: ['Runner', 'Runner', 'Runner'],
  reachRunnerLine: ['Runs on your computer', 'Tourne sur votre ordinateur', 'Roda no seu computador'],
  runnerHow: ['How it runs', 'Comment il tourne', 'Como ele roda'],
  runnerStepConnect: ['Connect', 'Connectez-le', 'Conecte'],
  runnerStepToken: [
    'You get its token, shown once, and the command to run.',
    'Vous recevez son jeton, affiché une seule fois, et la commande à lancer.',
    'Você recebe o token dele, mostrado uma única vez, e o comando a executar.',
  ],
  runnerStepRunHead: ['Run the command on your computer', 'Lancez la commande sur votre ordinateur', 'Execute o comando no seu computador'],
  runnerStepRun: [
    'It waits for work. Claude Code, Codex, Grok Build or Antigravity needs to be installed.',
    'Il attend du travail. Claude Code, Codex, Grok Build ou Antigravity doit être installé.',
    'Ele fica esperando trabalho. É preciso ter Claude Code, Codex, Grok Build ou Antigravity instalado.',
    '它会等待任务。需要安装 Claude Code、Codex、Grok Build 或 Antigravity。',
  ],
  runnerStepGiveHead: ['Give it a task', 'Attribuez-lui une tâche', 'Atribua uma tarefa a ele'],
  runnerStepGive: [
    'It starts its CLI for each one, and you see the steps on the task.',
    'Il lance sa CLI pour chacune, et vous voyez les étapes sur la tâche.',
    'Ele inicia a CLI dele para cada uma, e você vê as etapas na tarefa.',
    '它会为每个任务启动其 CLI，你可以在任务中看到步骤。',
  ],
  runnerCommand: ['Run this on your computer', 'Lancez ceci sur votre ordinateur', 'Execute isto no seu computador'],
  /** Beside New token in the runner's section, where the command has no token in it. */
  runnerTokenOnce: [
    'The command needs the agent’s token. Tuff shows a token only once. If you don’t have it, make a new one. The old one stops working.',
    'La commande a besoin du jeton de l’agent. Tuff n’affiche un jeton qu’une seule fois. Si vous ne l’avez plus, créez-en un nouveau. L’ancien cesse de fonctionner.',
    'O comando precisa do token do agente. O Tuff mostra um token só uma vez. Se você não o tiver, gere um novo. O antigo para de funcionar.',
  ],
  runnerCopyToken: [
    'Copy the token now — it won’t be shown again. It’s already in the command below.',
    'Copiez le jeton maintenant : il ne sera plus affiché. Il figure déjà dans la commande ci-dessous.',
    'Copie o token agora — ele não será mostrado de novo. Ele já está no comando abaixo.',
  ],
  runnerService: [
    'Or, to start it whenever you sign in to your computer, run this once',
    'Ou, pour le lancer à chaque connexion à votre ordinateur, lancez ceci une fois',
    'Ou, para iniciá-lo sempre que você entrar no computador, execute isto uma vez',
  ],
  runnerOnAir: [
    (machine: string, cli: string | null) => `Connected · ${machine}${cli ? ` · ${cli}` : ''}`,
    (machine: string, cli: string | null) => `Connecté · ${machine}${cli ? ` · ${cli}` : ''}`,
    (machine: string, cli: string | null) => `Conectado · ${machine}${cli ? ` · ${cli}` : ''}`,
  ],
  runnerOff: [
    (when: string) => `Not connected · last seen ${when}`,
    (when: string) => `Non connecté · vu pour la dernière fois ${when}`,
    (when: string) => `Não conectado · visto por último ${when}`,
  ],
  runnerNever: ['Not connected yet', 'Pas encore connecté', 'Ainda não conectado'],
  runnerOutdated: [
    (cli: string) => `${cli} is too old to run tasks. Update it:`,
    (cli: string) => `${cli} est trop ancien pour exécuter des tâches. Mettez-le à jour :`,
    (cli: string) => `${cli} é antigo demais para executar tarefas. Atualize:`,
  ],
  runnerBroken: [
    (cli: string) => `${cli} is installed but won’t start. Reinstall it:`,
    (cli: string) => `${cli} est installé mais ne démarre pas. Réinstallez-le :`,
    (cli: string) => `${cli} está instalado, mas não inicia. Reinstale:`,
  ],
  /* The CLIs a person is offered, named — `offeredNames` in `ui/agentCli.ts`. */
  runnerNoCli: [
    (names: string[]) => `No AI to run agents is on that computer yet. Install ${orList(names, 'or')}.`,
    (names: string[]) => `Aucune IA pour exécuter les agents sur cet ordinateur pour l’instant. Installez ${orList(names, 'ou')}.`,
    (names: string[]) => `Ainda não há nenhuma IA para rodar agentes nesse computador. Instale ${orList(names, 'ou')}.`,
    (names: string[]) => `那台电脑上还没有可运行代理的 AI。请安装 ${orList(names, '或')}。`,
  ],
  runnerNoCliHelp: ['How to install one', 'Comment en installer une', 'Como instalar uma'],
  reachToRunner: [
    'Tuff stops calling it. Its work waits for the runner on your computer.',
    'Tuff cesse de l’appeler. Son travail attend le runner de votre ordinateur.',
    'O Tuff para de chamá-lo. O trabalho dele espera o runner no seu computador.',
  ],
})
