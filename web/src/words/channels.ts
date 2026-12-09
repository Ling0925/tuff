import { say } from '../data/words.js'

/** Making a conversation, a channel's settings and how loud it is — `ui/Channels.tsx`. */
export const CHANNELS = say({
  pickAtLeastOne: ['Select at least one person', 'Sélectionnez au moins une personne', 'Selecione pelo menos uma pessoa', '至少选择一人'],
  pickedOf: [
    (n: number, of: number) => `${n} of ${of}`,
    (n: number, of: number) => `${n} sur ${of}`,
    (n: number, of: number) => `${n} de ${of}`,
    (n: number, of: number) => `已选 ${n}/${of}`,
  ],
  clear: ['Clear', 'Tout désélectionner', 'Limpar', '清除'],
  selectAll: ['Select all', 'Tout sélectionner', 'Selecionar tudo', '全选'],
  notYourself: ['You can’t remove yourself', 'Vous ne pouvez pas vous retirer', 'Você não pode remover a si mesmo', '不能移除你自己'],
  newConversation: ['New conversation', 'Nouvelle conversation', 'Nova conversa', '新建对话'],
  channel: ['Channel', 'Canal', 'Canal', '频道'],
  directMessage: ['Direct message', 'Message direct', 'Mensagem direta', '私信'],
  nameExample: ['e.g. general', 'p. ex. general', 'ex.: geral', '例如 general'],
  everyoneInWorkspace: [
    'Everyone in the workspace',
    'Toutes les personnes de l’espace de travail',
    'Todos no espaço de trabalho',
    '工作区中的所有成员',
  ],
  everyoneOnProject: ['Everyone on the project', 'Toutes les personnes du projet', 'Todos no projeto', '项目中的所有成员'],
  whoToMessage: ['Who to message', 'À qui écrire', 'Para quem enviar', '发给谁'],
  settingsFor: [
    (room: string) => `Channel settings for ${room}`,
    (room: string) => `Paramètres du canal ${room}`,
    (room: string) => `Configurações do canal ${room}`,
    (room: string) => `${room} 的频道设置`,
  ],
  channelName: ['Channel name', 'Nom du canal', 'Nome do canal', '频道名称'],
  deleteChannel: ['Delete channel', 'Supprimer le canal', 'Excluir canal', '删除频道'],
  /* Asked first, then offered back. */
  deleteChannelAsk: [
    (room: string) => `Delete #${room} for everyone? Its messages go with it. You can undo this right after.`,
    (room: string) => `Supprimer #${room} pour tout le monde ? Ses messages seront supprimés avec lui. Vous pourrez annuler juste après.`,
    (room: string) => `Excluir #${room} para todos? As mensagens vão junto. Você pode desfazer logo em seguida.`,
    (room: string) => `为所有人删除 #${room}？其消息也会一并删除。操作后可以立即撤销。`,
  ],
  keep: ['Cancel', 'Annuler', 'Cancelar', '取消'],
  channelDeleted: [
    (room: string) => `Deleted #${room}`,
    (room: string) => `Canal supprimé : #${room}`,
    (room: string) => `Canal excluído: #${room}`,
    (room: string) => `已删除 #${room}`,
  ],
  allNew: ['All new messages', 'Tous les nouveaux messages', 'Todas as novas mensagens', '所有新消息'],
  allNewSaid: [
    'Every new message adds to the unread count.',
    'Chaque nouveau message s’ajoute au nombre de non-lus.',
    'Cada nova mensagem entra na contagem de não lidas.',
    '每条新消息都会计入未读数。',
  ],
  mentionsOnly: ['Mentions only', 'Mentions uniquement', 'Só menções', '仅提及'],
  mentionsOnlySaid: [
    'Notified only when someone mentions you. Other messages show a grey count.',
    'Notification uniquement quand quelqu’un vous mentionne. Les autres messages affichent un nombre en gris.',
    'Notificação só quando alguém mencionar você. As outras mensagens mostram uma contagem em cinza.',
    '仅当有人提及你时通知。其他消息显示为灰色计数。',
  ],
  /* Muted for a while. As
     Slack says it: *Mute*, *For 1 hour*, *Until tomorrow*; in French
     *Mettre en sourdine*, *Pendant 1 heure*, *Jusqu’à demain*. */
  mute: ['Mute', 'Mettre en sourdine', 'Silenciar'],
  muteSaid: ['A grey count, no notifications.', 'Un nombre en gris, aucune notification.', 'Uma contagem em cinza, sem notificações.'],
  forAnHour: ['For 1 hour', 'Pendant 1 heure', 'Por 1 hora'],
  untilTomorrow: ['Until tomorrow', 'Jusqu’à demain', 'Até amanhã'],
  untilMonday: ['Until Monday', 'Jusqu’à lundi', 'Até segunda-feira'],
  untilBackOn: ['Until I turn it back on', 'Jusqu’à ce que je la réactive', 'Até eu reativar'],
  muted: ['Muted', 'En sourdine', 'Silenciado'],
  /* "Muted until 9:00", "Muted until tomorrow at 9:00", "Muted until Mon at 9:00". */
  mutedUntil: [
    (when: string) => `Muted until ${when}`,
    (when: string) => `En sourdine jusqu’à ${when}`,
    (when: string) => `Silenciado até ${when}`,
  ],
  tomorrowAt: [(time: string) => `tomorrow at ${time}`, (time: string) => `demain, ${time}`, (time: string) => `amanhã às ${time}`],
  dayAt: [
    (day: string, time: string) => `${day} at ${time}`,
    (day: string, time: string) => `${day}, ${time}`,
    (day: string, time: string) => `${day} às ${time}`,
  ],
  turnBackOn: ['Turn back on', 'Réactiver', 'Reativar'],
  notificationsFor: [
    (room: string) => `Notifications for ${room}`,
    (room: string) => `Notifications pour ${room}`,
    (room: string) => `Notificações de ${room}`,
    (room: string) => `${room} 的通知`,
  ],
  notifyMeAbout: ['Notify me about', 'Me notifier pour', 'Notificar-me sobre', '通知我'],
  /** A room's incoming webhooks. */
  hooks: ['Incoming webhooks', 'Webhooks entrants', 'Webhooks de entrada', '传入 Webhook'],
  hooksSaid: [
    (room: string) => `Other tools can post to ${room} with the same JSON as a Slack incoming webhook.`,
    (room: string) => `D’autres outils peuvent publier dans ${room} avec le même JSON qu’un webhook entrant Slack.`,
    (room: string) => `Outras ferramentas podem publicar em ${room} com o mesmo JSON de um webhook de entrada do Slack.`,
    (room: string) => `其他工具可以使用与 Slack 传入 Webhook 相同的 JSON 向 ${room} 发布消息。`,
  ],
  noHooks: ['No webhooks yet.', 'Aucun webhook pour l’instant.', 'Nenhum webhook ainda.', '还没有 Webhook。'],
  hookName: ['Name, e.g. Deploys', 'Nom, p. ex. Déploiements', 'Nome, ex.: Deploys', '名称，例如 部署'],
  addHook: ['Add webhook', 'Ajouter un webhook', 'Adicionar webhook', '添加 Webhook'],
  copyNow: [
    'Copy this URL now. You won’t see it again.',
    'Copiez cette URL maintenant. Vous ne la reverrez plus.',
    'Copie esta URL agora. Você não vai vê-la de novo.',
    '请立即复制此 URL，之后将不再显示。',
  ],
  copy: ['Copy', 'Copier', 'Copiar', '复制'],
  copied: ['Copied', 'Copié', 'Copiado', '已复制'],
  /** Who answers for it — whoever added it, or last gave it a new URL. */
  hookBy: [
    (who: string, turned: boolean, last: string | null) =>
      `${turned ? 'New URL by' : 'Added by'} ${who} · ${last ? `Last posted ${last}` : 'Never posted'}`,
    (who: string, turned: boolean, last: string | null) =>
      `${turned ? 'Nouvelle URL par' : 'Ajouté par'} ${who} · ${last ? `Dernière publication ${last}` : 'Jamais utilisé'}`,
    (who: string, turned: boolean, last: string | null) =>
      `${turned ? 'Nova URL por' : 'Adicionado por'} ${who} · ${last ? `Última publicação ${last}` : 'Nunca publicou'}`,
    (who: string, turned: boolean, last: string | null) =>
      `${turned ? '新 URL 由' : '添加者：'} ${who} · ${last ? `上次发布 ${last}` : '从未发布'}`,
  ],
  /** Its maker's account changed hands. */
  hookStopped: [
    'Stopped. Get a new URL to start it again.',
    'Arrêté. Créez une nouvelle URL pour le relancer.',
    'Interrompido. Gere uma nova URL para reativá-lo.',
    '已停止。获取新 URL 以重新启动。',
  ],
  newUrl: ['New URL', 'Nouvelle URL', 'Nova URL', '新 URL'],
  newUrlSure: [
    'The old URL stops working. New URL?',
    'L’ancienne URL ne fonctionnera plus. Nouvelle URL ?',
    'A URL antiga deixa de funcionar. Gerar nova URL?',
    '旧 URL 将失效。生成新 URL？',
  ],
  remove: ['Remove', 'Supprimer', 'Remover', '移除'],
  removeSure: ['Remove this webhook?', 'Supprimer ce webhook ?', 'Remover este webhook?', '移除此 Webhook？'],
  done: ['Done', 'Terminé', 'Concluído', '完成'],
  /* A webhook that creates tasks — made in
     the project's settings since; a room's window says where. */
  tasksInSettings: [
    'Webhooks that create tasks are in the project’s settings.',
    'Les webhooks qui créent des tâches se trouvent dans les paramètres du projet.',
    'Os webhooks que criam tarefas ficam nas configurações do projeto.',
  ],
  openSettings: ['Open settings', 'Ouvrir les paramètres', 'Abrir configurações'],
  hookSource: ['Sent by', 'Envoyé par', 'Enviado por'],
  sourceOther: ['Other (JSON)', 'Autre (JSON)', 'Outro (JSON)'],
  hookList: ['List', 'Liste', 'Lista'],
  /** A list and the agent that takes its new tasks. */
  listTakenBy: [
    (list: string, agent: string) => `${list} · ${agent}`,
    (list: string, agent: string) => `${list} · ${agent}`,
    (list: string, agent: string) => `${list} · ${agent}`,
  ],
  createsIn: [
    (list: string) => `Creates tasks in ${list}`,
    (list: string) => `Crée des tâches dans ${list}`,
    (list: string) => `Cria tarefas em ${list}`,
  ],
  listGone: ['Its list was removed', 'Sa liste a été supprimée', 'A lista dele foi removida'],
  listFinishes: [
    (list: string) => `${list} now completes tasks, so nothing is created`,
    (list: string) => `${list} termine désormais les tâches, rien n’est donc créé`,
    (list: string) => `${list} agora conclui as tarefas, então nada é criado`,
  ],
  waitingSentry: ['Waiting for Sentry’s client secret', 'En attente du client secret de Sentry', 'Aguardando o client secret do Sentry'],
  waitingVercel: ['Waiting for Vercel’s secret', 'En attente du secret de Vercel', 'Aguardando o secret da Vercel'],
  secretSentry: ['Client secret from Sentry', 'Client secret de Sentry', 'Client secret do Sentry'],
  secretVercel: ['Secret from Vercel', 'Secret de Vercel', 'Secret da Vercel'],
  secretOther: [
    'Signing secret, 16 characters or more',
    'Secret de signature, 16 caractères ou plus',
    'Segredo de assinatura, com 16 caracteres ou mais',
  ],
  addSecret: ['Add secret', 'Ajouter le secret', 'Adicionar secret'],
  replaceSecret: ['Replace secret', 'Remplacer le secret', 'Substituir secret'],
  signOther: ['Add signing secret', 'Ajouter un secret de signature', 'Adicionar segredo de assinatura'],
  saveSecret: ['Save', 'Enregistrer', 'Salvar'],
  secretRefused: [
    'Couldn’t save. Paste the whole secret and try again.',
    'Échec de l’enregistrement. Collez le secret en entier et réessayez.',
    'Não foi possível salvar. Cole o secret inteiro e tente novamente.',
  ],
  githubSecret: [
    'Secret for GitHub. Copy it now. You won’t see it again.',
    'Secret pour GitHub. Copiez-le maintenant. Vous ne le reverrez plus.',
    'Secret para o GitHub. Copie agora. Você não vai vê-lo de novo.',
  ],
  /** Where to paste the URL in the tool that sends to it. */
  stepsSentry: [
    'In Sentry, go to Settings → Developer Settings → Custom Integrations and create an internal integration. Paste the URL as the Webhook URL, turn on Alert Rule Action, check issue under Webhooks, and save. Then paste its client secret here.',
    'Dans Sentry, ouvrez Settings → Developer Settings → Custom Integrations et créez une intégration interne. Collez l’URL dans Webhook URL, activez Alert Rule Action, cochez issue sous Webhooks, puis enregistrez. Collez ensuite son client secret ici.',
    'No Sentry, vá em Settings → Developer Settings → Custom Integrations e crie uma integração interna. Cole a URL como Webhook URL, ative Alert Rule Action, marque issue em Webhooks e salve. Depois cole o client secret dela aqui.',
  ],
  stepsVercel: [
    'In Vercel, go to your team’s Settings → Webhooks and create a webhook. Choose the Deployment Error event and your projects, paste the URL as the endpoint, and create it. Then paste the secret Vercel shows here.',
    'Dans Vercel, ouvrez Settings → Webhooks de votre équipe et créez un webhook. Choisissez l’événement Deployment Error et vos projets, collez l’URL comme endpoint, puis créez-le. Collez ensuite ici le secret affiché par Vercel.',
    'Na Vercel, vá em Settings → Webhooks da sua equipe e crie um webhook. Escolha o evento Deployment Error e seus projetos, cole a URL como endpoint e crie. Depois cole aqui o secret que a Vercel mostrar.',
  ],
  stepsGithub: [
    'In GitHub, go to the repository’s Settings → Webhooks → Add webhook. Paste the URL as the Payload URL, choose application/json, paste the secret above, select Workflow runs under individual events, and add it.',
    'Dans GitHub, ouvrez Settings → Webhooks → Add webhook du dépôt. Collez l’URL dans Payload URL, choisissez application/json, collez le secret ci-dessus, sélectionnez Workflow runs parmi les événements, puis ajoutez-le.',
    'No GitHub, vá em Settings → Webhooks → Add webhook do repositório. Cole a URL como Payload URL, escolha application/json, cole o secret acima, selecione Workflow runs nos eventos individuais e adicione.',
  ],
  stepsOther: [
    'Send a POST with JSON: title, and if you like text, url, log, fingerprint and id. Posts with the same fingerprint add to one task instead of creating new ones, and a post with an id already sent is ignored. To sign posts, add a signing secret and send X-Tuff-Signature: sha256= followed by the HMAC-SHA256 of the body in hex. Once a secret is added, unsigned posts are refused.',
    'Envoyez un POST avec du JSON : title et, si vous le souhaitez, text, url, log, fingerprint et id. Les envois avec le même fingerprint s’ajoutent à une seule tâche au lieu d’en créer de nouvelles, et un envoi avec un id déjà reçu est ignoré. Pour signer les envois, ajoutez un secret de signature et envoyez X-Tuff-Signature: sha256= suivi du HMAC-SHA256 du corps en hexadécimal. Une fois le secret ajouté, les envois non signés sont refusés.',
    'Envie um POST com JSON: title e, se quiser, text, url, log, fingerprint e id. Envios com o mesmo fingerprint se somam a uma única tarefa em vez de criar novas, e um envio com um id já enviado é ignorado. Para assinar os envios, adicione um segredo de assinatura e envie X-Tuff-Signature: sha256= seguido do HMAC-SHA256 do corpo em hexadecimal. Depois que um secret é adicionado, envios sem assinatura são recusados.',
  ],

  /* Local. */
  nothing: ['Nothing', 'Rien', 'Nothing', '无'],

  /* Local. */
  nothingSaid: [
    'Muted. A grey count, no notifications.',
    'En sourdine. Un nombre en gris, aucune notification.',
    'Muted. A grey count, no notifications.',
    '已静音。显示灰色计数，不发送通知。',
  ],
})
