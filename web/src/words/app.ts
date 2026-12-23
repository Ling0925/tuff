import { one, say } from '../data/words.js'

/* A role by the name a person reads, in the lower case the English has. */
const ROLES: Record<string, string> = {
  owner: 'propriétaire',
  admin: 'administrateur',
  member: 'membre',
  guest: 'invité',
  client: 'client',
}
const ROLES_PT: Record<string, string> = {
  owner: 'proprietário',
  admin: 'administrador',
  member: 'membro',
  guest: 'convidado',
  client: 'cliente',
}

/** The shell: signing in, the screens it draws itself, a person, the inbox — `ui/App.tsx`. */
export const APP = say({
  /* Signing in. */
  codeDidNotWork: [
    'That code didn’t work. Try again.',
    'Ce code n’a pas fonctionné. Réessayez.',
    'Esse código não funcionou. Tente novamente.',
    '验证码无效，请重试。',
  ],
  signInExpired: [
    'Your sign-in expired. Sign in again.',
    'Votre connexion a expiré. Reconnectez-vous.',
    'Sua sessão expirou. Entre de novo.',
    '登录已过期，请重新登录。',
  ],
  wrongPassword: [
    'Incorrect email or password.',
    'Adresse e-mail ou mot de passe incorrect.',
    'E-mail ou senha incorretos.',
    '邮箱或密码不正确。',
  ],
  checkEmail: ['Check your email.', 'Consultez vos e-mails.', 'Confira seu e-mail.', '请查收邮件。'],
  backToSignIn: ['Back to sign in', 'Retour à la connexion', 'Voltar para o login', '返回登录'],
  oneMoreStep: ['One more step.', 'Encore une étape.', 'Só mais uma etapa.', '还差一步。'],
  signInToTuff: ['Sign in to Tuff.', 'Connectez-vous à Tuff.', 'Entre no Tuff.', '登录 Tuff。'],
  email: ['Email', 'Adresse e-mail', 'E-mail', '邮箱'],
  codeOrRecovery: [
    'Code from your app, or a recovery code',
    'Code de votre application, ou code de secours',
    'Código do seu app ou um código de backup',
    '应用中的验证码，或恢复代码',
  ],
  forgot: ['Forgot your password?', 'Mot de passe oublié ?', 'Esqueceu a senha?', '忘记密码？'],
  createWorkspace: ['Create a workspace', 'Créer un espace de travail', 'Criar um espaço de trabalho', '创建工作区'],
  /* Removed from a workspace, at the sign-in that follows — `docs/specs/removing-someone.md`. */
  removedFrom: [
    (name: string) => `You were removed from ${name}. Its data has been cleared from this device.`,
    (name: string) => `Vous ne faites plus partie de ${name}. Ses données ont été effacées de cet appareil.`,
    (name: string) => `Você não faz mais parte de ${name}. Os dados dele foram apagados deste dispositivo.`,
    (name: string) => `你已被移出 ${name}，其数据已从本设备清除。`,
  ],
  removedFromIt: [
    'You were removed from the workspace. Its data has been cleared from this device.',
    'Vous ne faites plus partie de l’espace de travail. Ses données ont été effacées de cet appareil.',
    'Você não faz mais parte do espaço de trabalho. Os dados dele foram apagados deste dispositivo.',
    '你已被移出该工作区，其数据已从本设备清除。',
  ],

  /* The shell's own screens. */
  strandedOffline: [
    'You’re offline, and this workspace hasn’t been loaded on this device yet. Reconnect to open it.',
    'Vous êtes hors ligne, et cet espace de travail n’a pas encore été chargé sur cet appareil. Reconnectez-vous pour l’ouvrir.',
    'Você está offline, e este espaço de trabalho ainda não foi carregado neste dispositivo. Reconecte-se para abri-lo.',
    '你处于离线状态，且此工作区尚未加载到本设备。请重新联网后再打开。',
  ],
  workspaceSettings: ['Workspace settings', 'Paramètres de l’espace de travail', 'Configurações do espaço de trabalho', '工作区设置'],
  account: ['Account', 'Compte', 'Conta', '账户'],
  more: ['More', 'Plus', 'Mais', '更多'],
  search: ['Search', 'Rechercher', 'Pesquisar', '搜索'],
  /* The place, every room — not a project's tab, which is "Discussion". */
  chat: ['Chat', 'Discussions', 'Conversas', '聊天'],
  nothingHere: ['Nothing here.', 'Rien ici.', 'Nada aqui.', '这里什么都没有。'],
  archivedBanner: [
    'This project is archived and hidden from the sidebar and lists. Nothing in it was deleted.',
    'Ce projet est archivé et masqué de la barre latérale et des listes. Rien n’y a été supprimé.',
    'Este projeto está arquivado e oculto da barra lateral e das listas. Nada nele foi excluído.',
    '该项目已归档，已从侧边栏和列表中隐藏。其中的内容没有被删除。',
  ],
  sample: ['This is a sample project', 'Ceci est un projet d’exemple', 'Este é um projeto de exemplo', '这是一个示例项目'],
  sampleBody: [
    'Look around — nothing in it is real or on anyone. Delete it when you’re done.',
    'Explorez-le — rien n’y est réel ni attribué à quelqu’un. Supprimez-le quand vous aurez terminé.',
    'Explore à vontade — nada nele é real nem está atribuído a alguém. Exclua quando terminar.',
    '随便看看——里面没有真实内容，也不属于任何人。看完后可以删除。',
  ],
  deleteSample: ['Delete sample', 'Supprimer l’exemple', 'Excluir exemplo', '删除示例'],
  projectsBody: [
    'A project keeps its tasks, chat, docs and announcements in one place.',
    'Un projet réunit ses tâches, sa discussion, ses documents et ses annonces au même endroit.',
    'Um projeto reúne tarefas, chat, documentos e comunicados em um só lugar.',
    '项目把任务、聊天、文档和公告集中在一处。',
  ],
  addedYouBody: [
    'When someone adds you to a project, it appears here.',
    'Quand quelqu’un vous ajoute à un projet, il apparaît ici.',
    'Quando alguém adicionar você a um projeto, ele aparece aqui.',
    '有人把你加入项目后，它会出现在这里。',
  ],

  /* Members. */
  ownerOnlyMembers: [
    'Only the owner can see People & Agents in this workspace.',
    'Dans cet espace de travail, seul le propriétaire peut voir Personnes et agents.',
    'Neste espaço de trabalho, só o proprietário pode ver Pessoas e agentes.',
    '此工作区中只有所有者可以查看「成员与代理」。',
  ],
  invitePeople: ['Invite people', 'Inviter des personnes', 'Convidar pessoas', '邀请成员'],
  /* The plus at the head of Members, when it does both. */
  inviteOrConnect: [
    'Invite people or connect an agent',
    'Inviter des personnes ou connecter un agent',
    'Convidar pessoas ou conectar um agente',
    '邀请成员或连接代理',
  ],
  /* The column's two groups. */
  groupPeople: ['People', 'Personnes', 'Pessoas', '成员'],
  groupAgents: ['AI Agents', 'Agents IA', 'Agentes de IA', 'AI 代理'],
  noOneByThatName: ['No one by that name.', 'Personne ne porte ce nom.', 'Ninguém com esse nome.', '没有找到这个名字。'],
  /* Lower case: what a search for an invitation without an address is matched against. */
  anyoneWithTheLinkFound: ['anyone with the link', 'toute personne ayant le lien', 'qualquer pessoa com o link', '持链接的任何人'],
  anyoneWithTheLink: ['Anyone with the link', 'Toute personne ayant le lien', 'Qualquer pessoa com o link', '持链接的任何人'],
  revoke: ['Revoke', 'Révoquer', 'Revogar', '撤销'],
  /* Sending an invitation again. */
  resend: ['Resend', 'Renvoyer', 'Reenviar', '重新发送'],
  /* An invitation whose link went with the workspace's own domain. */
  sendAgain: ['Send again', 'Envoyer à nouveau', 'Enviar de novo'],
  linkStopped: [
    'Its link stopped working with your domain. Send it again.',
    'Son lien ne fonctionne plus avec votre domaine. Envoyez-la à nouveau.',
    'O link dele parou de funcionar com o seu domínio. Envie de novo.',
  ],
  copyNewLink: ['Copy new link', 'Copier un nouveau lien', 'Copiar novo link', '复制新链接'],
  copyNewLinkHint: [
    'Makes a new link. The old one stops working.',
    'Crée un nouveau lien. L’ancien ne fonctionnera plus.',
    'Cria um novo link. O antigo para de funcionar.',
    '生成新链接，旧链接将失效。',
  ],
  newLinkCopied: [
    'New link copied. The old one no longer works.',
    'Nouveau lien copié. L’ancien ne fonctionne plus.',
    'Novo link copiado. O antigo não funciona mais.',
    '已复制新链接，旧链接已失效。',
  ],
  sentAgain: [
    'Sent again. The old link no longer works.',
    'Renvoyée. L’ancien lien ne fonctionne plus.',
    'Reenviado. O link antigo não funciona mais.',
    '已重新发送，旧链接已失效。',
  ],
  couldntSendAgain: [
    'Couldn’t send it again. Try again later.',
    'Impossible de la renvoyer. Réessayez plus tard.',
    'Não foi possível reenviar. Tente novamente mais tarde.',
    '无法重新发送，请稍后再试。',
  ],
  owner: ['Owner', 'Propriétaire', 'Proprietário', '所有者'],
  member: ['Member', 'Membre', 'Membro', '成员'],
  nProjects: [
    (n: number) => (n === 1 ? `${n} project` : `${n} projects`),
    (n: number) => (one(n) ? `${n} projet` : `${n} projets`),
    (n: number) => (one(n) ? `${n} projeto` : `${n} projetos`),
    (n: number) => `${n} 个项目`,
  ],
  noProjectsYet: ['no projects yet', 'aucun projet pour l’instant', 'nenhum projeto ainda', '暂无项目'],
  until: [
    (day: string) => `until ${day}`,
    (day: string) => `jusqu’au ${day}`,
    (day: string) => `até ${day}`,
    (day: string) => `直到 ${day}`,
  ],
  ownerOnlySettings: [
    'Only the owner can change this workspace’s settings.',
    'Seul le propriétaire peut modifier les paramètres de cet espace de travail.',
    'Só o proprietário pode alterar as configurações deste espaço de trabalho.',
    '只有所有者可以修改此工作区的设置。',
  ],
  /* The owner on a workspace's own domain, which keeps these shut. */
  settingsElsewhere: [
    (where: string) => `This workspace’s settings are changed on ${where}.`,
    (where: string) => `Les paramètres de cet espace de travail se modifient sur ${where}.`,
    (where: string) => `As configurações deste espaço de trabalho são alteradas em ${where}.`,
  ],
  openSettingsThere: [
    (where: string) => `Open on ${where}`,
    (where: string) => `Ouvrir sur ${where}`,
    (where: string) => `Abrir em ${where}`,
  ],

  /* One person. */
  role: [
    (r: string | null | undefined) => r,
    (r: string | null | undefined) => (r ? (ROLES[r] ?? r) : r),
    (r: string | null | undefined) => (r ? (ROLES_PT[r] ?? r) : r),
    (r: string | null | undefined) => (r ? (ROLES[r] ?? r) : r),
  ],
  joined: [
    (day: string) => `joined ${day}`,
    (day: string) => `membre depuis le ${day}`,
    (day: string) => `entrou em ${day}`,
    (day: string) => `${day} 加入`,
  ],
  removeFromWorkspace: ['Remove from the workspace', 'Retirer de l’espace de travail', 'Remover do espaço de trabalho', '从工作区移除'],
  removeName: [
    (name: string) => `Remove ${name}?`,
    (name: string) => `Retirer ${name}\u00a0?`,
    (name: string) => `Remover ${name}?`,
    (name: string) => `移除 ${name}？`,
  ],
  remove: ['Remove', 'Retirer', 'Remover', '移除'],
  removeSays: [
    'They’ll lose access to this workspace right away and come off their open tasks. Their messages, tasks and files stay. To bring them back, invite them again.',
    'Cette personne perd immédiatement l’accès à cet espace de travail et est retirée de ses tâches en cours. Ses messages, tâches et fichiers restent. Pour la faire revenir, invitez-la à nouveau.',
    'Essa pessoa perde o acesso a este espaço de trabalho na hora e deixa de ser responsável pelas tarefas abertas. As mensagens, tarefas e arquivos dela continuam. Para trazê-la de volta, convide-a de novo.',
    '该成员将立即失去此工作区的访问权限，并从正在进行的任务中移除。其消息、任务和文件会保留。如需恢复，请重新邀请。',
  ],
  /* The open links somebody else made, which removal leaves standing —
     offered in the same dialog, `docs/specs/removing-someone.md`. */
  removeLinks: [
    (n: number) => (n === 1 ? 'Also revoke the open invite link' : `Also revoke ${n} open invite links`),
    (n: number) => (one(n) ? 'Révoquer aussi le lien d’invitation ouvert' : `Révoquer aussi les ${n} liens d’invitation ouverts`),
    (n: number) => (one(n) ? 'Revogar também o link de convite aberto' : `Revogar também os ${n} links de convite abertos`),
    (n: number) => `同时撤销 ${n} 个邀请链接`,
  ],
  removeLinksSays: [
    'Anyone who has an open link can still use it to join.',
    'Toute personne qui a un lien ouvert peut encore l’utiliser pour rejoindre l’espace de travail.',
    'Qualquer pessoa que tiver um link aberto ainda pode usá-lo para entrar.',
    '持有有效链接的人仍可通过链接加入。',
  ],
  nOpen: [
    (n: number) => `${n} open`,
    (n: number) => (one(n) ? `${n} ouverte` : `${n} ouvertes`),
    (n: number) => (one(n) ? `${n} aberta` : `${n} abertas`),
    (n: number) => `${n} 项未完成`,
  ],
  nothingOpen: ['Nothing open', 'Aucune tâche ouverte', 'Nada aberto', '没有未完成项'],
  nOverdue: [
    (n: number) => ` · ${n} overdue`,
    (n: number) => ` · ${n} en retard`,
    (n: number) => ` · ${n} ${one(n) ? 'atrasada' : 'atrasadas'}`,
    (n: number) => ` · ${n} 项逾期`,
  ],
  couldNotAdd: [
    'Couldn’t add them to that project. Try again.',
    'Impossible d’ajouter cette personne à ce projet. Réessayez.',
    'Não foi possível adicionar essa pessoa ao projeto. Tente novamente.',
    '无法将其加入该项目，请重试。',
  ],
  addToAProject: ['Add to a project', 'Ajouter à un projet', 'Adicionar a um projeto', '加入项目'],
  project: ['Project', 'Projet', 'Projeto', '项目'],
  may: ['May', 'Peut', 'Pode', '5 月'],
  ordinaryOnly: [
    'They’ll be able to create tasks and channels. Only someone who manages this project can give more.',
    'Cette personne pourra créer des tâches et des canaux. Seule une personne qui gère ce projet peut lui en donner davantage.',
    'Essa pessoa vai poder criar tarefas e canais. Só quem gerencia este projeto pode dar mais do que isso.',
    '该成员可以创建任务和频道。只有管理此项目的人才能授予更多权限。',
  ],
  adding: ['Adding…', 'Ajout…', 'Adicionando…', '正在添加…'],
  addTo: [
    (project: string | undefined) => `Add to ${project ?? 'project'}`,
    (project: string | undefined) => `Ajouter à ${project ?? 'ce projet'}`,
    (project: string | undefined) => `Adicionar a ${project ?? 'este projeto'}`,
    (project: string | undefined) => `加入 ${project ?? '项目'}`,
  ],
  canCreate: ['Can create', 'Peut créer', 'Pode criar', '可创建'],
  channels: ['Channels', 'Canaux', 'Canais', '频道'],
  canProjects: ['Can create projects.', 'Peut créer des projets.', 'Pode criar projetos.', '可以创建项目。'],
  cantProjects: ['Can’t create projects.', 'Ne peut pas créer de projets.', 'Não pode criar projetos.', '不能创建项目。'],
  canChannels: [
    'Can create workspace channels, and project channels where the project allows it.',
    'Peut créer des canaux dans l’espace de travail, et dans les projets qui l’autorisent.',
    'Pode criar canais do espaço de trabalho e canais de projeto onde o projeto permitir.',
    '可以在工作区中创建频道，并在允许的项目中创建项目频道。',
  ],
  cantChannels: [
    'Can’t create channels anywhere, even where a project allows it.',
    'Ne peut créer de canaux nulle part, même là où un projet l’autorise.',
    'Não pode criar canais em lugar nenhum, nem onde um projeto permitir.',
    '无法在任何地方创建频道，即使项目允许。',
  ],
  membersPage: ['People & Agents page', 'Page Personnes et agents', 'Página Pessoas e agentes', '「成员与代理」页面'],
  canMembers: [
    'Can open People & Agents, with everyone’s work, weeks and hours.',
    'Peut ouvrir Personnes et agents, avec le travail, les semaines et les heures de chacun.',
    'Pode abrir Pessoas e agentes, com o trabalho, as semanas e as horas de todos.',
    '可以打开「成员与代理」，查看每个人的工作、周报和工时。',
  ],
  cantMembers: [
    'Can’t open People & Agents. Can still assign tasks to anyone and add them to projects.',
    'Ne peut pas ouvrir Personnes et agents. Peut tout de même attribuer des tâches à tout le monde et ajouter des personnes aux projets.',
    'Não pode abrir Pessoas e agentes. Ainda pode atribuir tarefas a qualquer pessoa e adicioná-las a projetos.',
    '无法打开「成员与代理」。仍可向任何人指派任务，并将其加入项目。',
  ],
  canInvite: [
    'Can invite people to the workspace.',
    'Peut inviter des personnes dans l’espace de travail.',
    'Pode convidar pessoas para o espaço de trabalho.',
    '可以邀请成员加入工作区。',
  ],
  cantInvite: [
    'Can’t invite people to the workspace.',
    'Ne peut pas inviter de personnes dans l’espace de travail.',
    'Não pode convidar pessoas para o espaço de trabalho.',
    '不能邀请成员加入工作区。',
  ],
  connectAgents: ['Connect agents', 'Connecter des agents', 'Conectar agentes', '连接代理'],
  canAgents: [
    'Can connect AI agents to their projects.',
    'Peut connecter des agents IA à ses projets.',
    'Pode conectar agentes de IA aos próprios projetos.',
    '可以将 AI 代理连接到自己的项目。',
  ],
  cantAgents: ['Can’t connect AI agents.', 'Ne peut pas connecter d’agents IA.', 'Não pode conectar agentes de IA.', '不能连接 AI 代理。'],
  agents: ['Agents', 'Agents', 'Agentes', '代理'],
  agent: ['Agent', 'Agent', 'Agente', '代理'],

  /* What is addressed to you: why it arrived, and when. */
  mentioned: ['mentioned you', 'vous a mentionné', 'mencionou você', '提到了你'],
  assigned: ['assigned to you', 'vous est attribuée', 'atribuída a você', '指派给你'],
  subscribed: ['new activity', 'nouvelle activité', 'nova atividade', '新动态'],
  joinedYou: ['accepted your invitation', 'a accepté votre invitation', 'aceitou seu convite', '接受了你的邀请'],
  posted: ['new announcement', 'nouvelle annonce', 'novo comunicado', '新公告'],
  replied: ['replied in a thread', 'a répondu dans un fil de discussion', 'respondeu em um tópico', '在话题中回复'],
  due: ['due', 'échéance', 'prazo', '到期'],
  added: ['added you to a project', 'vous a ajouté à un projet', 'adicionou você a um projeto', '把你加入了项目'],
  shared: ['shared a document with you', 'a partagé un document avec vous', 'compartilhou um documento com você', '与你共享了文档'],
  reminder: ['reminder', 'rappel', 'lembrete', '提醒'],
  unblocked: ['ready to start', 'prête à commencer', 'pronta para começar', '可以开始了'],
  asked: ['asked you a question', 'vous pose une question', 'fez uma pergunta a você', '向你提问'],
  /* A message you scheduled could not go. */
  unsent: ['message not sent', 'message non envoyé', 'mensagem não enviada'],
  /* The deploy of a task's merged pull request failed. */
  deployFailed: ['deploy failed', 'échec du déploiement', 'falha na implantação'],
  scheduledMessages: ['Scheduled messages', 'Messages programmés', 'Mensagens agendadas'],
  /* A sign-in on a new device, told to the others — docs/specs/new-sign-in.md. */
  newSignIn: ['New sign-in', 'Nouvelle connexion', 'Novo login'],
  newSignInTitle: ['New sign-in to your account', 'Nouvelle connexion à votre compte', 'Novo login na sua conta'],
  notMe: ['This wasn’t me', 'Ce n’était pas moi', 'Não fui eu'],
  wasMe: ['It was me', 'C’était moi', 'Fui eu'],
  /* The inbox's two views. */
  /* One note read, or put back to unread — docs/specs/inbox.md, "Unread again". */
  markRead: ['Mark as read', 'Marquer comme lu', 'Marcar como lida'],
  markUnread: ['Mark as unread', 'Marquer comme non lu', 'Marcar como não lida'],
  keepUnread: ['Keep as unread', 'Garder comme non lu', 'Manter como não lida'],
  allNotes: ['All', 'Toutes', 'Todas', '全部'],
  needsYou: ['Needs you', 'En attente de vous', 'Precisa de você', '需要你'],
  nothingNeedsYou: ['Nothing needs you', 'Rien ne vous attend', 'Nada precisa de você', '没有需要你处理的事项'],
  nothingNeedsYouHint: [
    'Questions from agents show up here.',
    'Les questions des agents s’affichent ici.',
    'As perguntas dos agentes aparecem aqui.',
    '代理的提问会显示在这里。',
  ],
  askedBy: [
    (who: string) => `${who} asks`,
    (who: string) => `${who} demande`,
    (who: string) => `${who} pergunta`,
    (who: string) => `${who} 提问`,
  ],
  /* An approval. */
  asksApproval: [
    (who: string) => `${who} asks for your approval`,
    (who: string) => `${who} demande votre autorisation`,
    (who: string) => `${who} pede sua aprovação`,
  ],
  /* What somebody did, said after their name when the note has no line of
     its own — "Emily Brooks mentioned you". */
  didMention: ['mentioned you', 'vous a mentionné', 'mencionou você', '提到了你'],
  didAssign: ['assigned you', 'vous a attribué une tâche', 'atribuiu uma tarefa a você', '给你指派了任务'],
  didPost: ['posted an announcement', 'a publié une annonce', 'publicou um comunicado', '发布了公告'],
  didReply: ['replied in a thread', 'a répondu dans un fil de discussion', 'respondeu em um tópico', '在话题中回复'],
  didAdd: ['added you to a project', 'vous a ajouté à un projet', 'adicionou você a um projeto', '把你加入了项目'],
  didShare: ['shared a document with you', 'a partagé un document avec vous', 'compartilhou um documento com você', '与你共享了文档'],
  didAsk: ['asked you a question', 'vous pose une question', 'fez uma pergunta a você', '向你提问'],
  didChange: ['made a change', 'a fait une modification', 'fez uma alteração', '做了修改'],
  aConversation: ['A conversation', 'Une conversation', 'Uma conversa', '一个对话'],
  saidBy: [(who: string) => `${who}: `, (who: string) => `${who} : `, (who: string) => `${who}: `, (who: string) => `${who}：`],
  justNow: ['now', 'à l’instant', 'agora', '刚刚'],
  minutesAgo: [(n: number) => `${n}m ago`, (n: number) => `il y a ${n} min`, (n: number) => `há ${n} min`, (n: number) => `${n} 分钟前`],
  hoursAgo: [(n: number) => `${n}h ago`, (n: number) => `il y a ${n} h`, (n: number) => `há ${n} h`, (n: number) => `${n} 小时前`],
  daysAgo: [(n: number) => `${n}d ago`, (n: number) => `il y a ${n} j`, (n: number) => `há ${n} d`, (n: number) => `${n} 天前`],
})
