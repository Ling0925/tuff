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
  ],
  signInExpired: [
    'Your sign-in expired. Sign in again.',
    'Votre connexion a expiré. Reconnectez-vous.',
    'Sua sessão expirou. Entre de novo.',
  ],
  wrongPassword: ['Incorrect email or password.', 'Adresse e-mail ou mot de passe incorrect.', 'E-mail ou senha incorretos.'],
  checkEmail: ['Check your email.', 'Consultez vos e-mails.', 'Confira seu e-mail.'],
  backToSignIn: ['Back to sign in', 'Retour à la connexion', 'Voltar para o login'],
  oneMoreStep: ['One more step.', 'Encore une étape.', 'Só mais uma etapa.'],
  signInToTuff: ['Sign in to Tuff.', 'Connectez-vous à Tuff.', 'Entre no Tuff.'],
  email: ['Email', 'Adresse e-mail', 'E-mail'],
  codeOrRecovery: [
    'Code from your app, or a recovery code',
    'Code de votre application, ou code de secours',
    'Código do seu app ou um código de backup',
  ],
  forgot: ['Forgot your password?', 'Mot de passe oublié ?', 'Esqueceu a senha?'],
  createWorkspace: ['Create a workspace', 'Créer un espace de travail', 'Criar um espaço de trabalho'],
  /* Removed from a workspace, at the sign-in that follows — `docs/specs/removing-someone.md`. */
  removedFrom: [
    (name: string) => `You were removed from ${name}. Its data has been cleared from this device.`,
    (name: string) => `Vous ne faites plus partie de ${name}. Ses données ont été effacées de cet appareil.`,
    (name: string) => `Você não faz mais parte de ${name}. Os dados dele foram apagados deste dispositivo.`,
  ],
  removedFromIt: [
    'You were removed from the workspace. Its data has been cleared from this device.',
    'Vous ne faites plus partie de l’espace de travail. Ses données ont été effacées de cet appareil.',
    'Você não faz mais parte do espaço de trabalho. Os dados dele foram apagados deste dispositivo.',
  ],

  /* The shell's own screens. */
  strandedOffline: [
    'You’re offline, and this workspace hasn’t been loaded on this device yet. Reconnect to open it.',
    'Vous êtes hors ligne, et cet espace de travail n’a pas encore été chargé sur cet appareil. Reconnectez-vous pour l’ouvrir.',
    'Você está offline, e este espaço de trabalho ainda não foi carregado neste dispositivo. Reconecte-se para abri-lo.',
  ],
  workspaceSettings: ['Workspace settings', 'Paramètres de l’espace de travail', 'Configurações do espaço de trabalho'],
  account: ['Account', 'Compte', 'Conta'],
  more: ['More', 'Plus', 'Mais'],
  search: ['Search', 'Rechercher', 'Pesquisar'],
  /* The place, every room — not a project's tab, which is "Discussion". */
  chat: ['Chat', 'Discussions', 'Conversas'],
  nothingHere: ['Nothing here.', 'Rien ici.', 'Nada aqui.'],
  archivedBanner: [
    'This project is archived and hidden from the sidebar and lists. Nothing in it was deleted.',
    'Ce projet est archivé et masqué de la barre latérale et des listes. Rien n’y a été supprimé.',
    'Este projeto está arquivado e oculto da barra lateral e das listas. Nada nele foi excluído.',
  ],
  sample: ['This is a sample project', 'Ceci est un projet d’exemple', 'Este é um projeto de exemplo'],
  sampleBody: [
    'Look around — nothing in it is real or on anyone. Delete it when you’re done.',
    'Explorez-le — rien n’y est réel ni attribué à quelqu’un. Supprimez-le quand vous aurez terminé.',
    'Explore à vontade — nada nele é real nem está atribuído a alguém. Exclua quando terminar.',
  ],
  deleteSample: ['Delete sample', 'Supprimer l’exemple', 'Excluir exemplo'],
  projectsBody: [
    'A project keeps its tasks, chat, docs and announcements in one place.',
    'Un projet réunit ses tâches, sa discussion, ses documents et ses annonces au même endroit.',
    'Um projeto reúne tarefas, chat, documentos e comunicados em um só lugar.',
  ],
  addedYouBody: [
    'When someone adds you to a project, it appears here.',
    'Quand quelqu’un vous ajoute à un projet, il apparaît ici.',
    'Quando alguém adicionar você a um projeto, ele aparece aqui.',
  ],

  /* Members. */
  ownerOnlyMembers: [
    'Only the owner can see People & Agents in this workspace.',
    'Dans cet espace de travail, seul le propriétaire peut voir Personnes et agents.',
    'Neste espaço de trabalho, só o proprietário pode ver Pessoas e agentes.',
  ],
  invitePeople: ['Invite people', 'Inviter des personnes', 'Convidar pessoas'],
  /* The plus at the head of Members, when it does both. */
  inviteOrConnect: [
    'Invite people or connect an agent',
    'Inviter des personnes ou connecter un agent',
    'Convidar pessoas ou conectar um agente',
  ],
  /* The column's two groups. */
  groupPeople: ['People', 'Personnes', 'Pessoas'],
  groupAgents: ['AI Agents', 'Agents IA', 'Agentes de IA'],
  noOneByThatName: ['No one by that name.', 'Personne ne porte ce nom.', 'Ninguém com esse nome.'],
  /* Lower case: what a search for an invitation without an address is matched against. */
  anyoneWithTheLinkFound: ['anyone with the link', 'toute personne ayant le lien', 'qualquer pessoa com o link'],
  anyoneWithTheLink: ['Anyone with the link', 'Toute personne ayant le lien', 'Qualquer pessoa com o link'],
  revoke: ['Revoke', 'Révoquer', 'Revogar'],
  /* Sending an invitation again. */
  resend: ['Resend', 'Renvoyer', 'Reenviar'],
  /* An invitation whose link went with the workspace's own domain. */
  sendAgain: ['Send again', 'Envoyer à nouveau', 'Enviar de novo'],
  linkStopped: [
    'Its link stopped working with your domain. Send it again.',
    'Son lien ne fonctionne plus avec votre domaine. Envoyez-la à nouveau.',
    'O link dele parou de funcionar com o seu domínio. Envie de novo.',
  ],
  copyNewLink: ['Copy new link', 'Copier un nouveau lien', 'Copiar novo link'],
  copyNewLinkHint: [
    'Makes a new link. The old one stops working.',
    'Crée un nouveau lien. L’ancien ne fonctionnera plus.',
    'Cria um novo link. O antigo para de funcionar.',
  ],
  newLinkCopied: [
    'New link copied. The old one no longer works.',
    'Nouveau lien copié. L’ancien ne fonctionne plus.',
    'Novo link copiado. O antigo não funciona mais.',
  ],
  sentAgain: [
    'Sent again. The old link no longer works.',
    'Renvoyée. L’ancien lien ne fonctionne plus.',
    'Reenviado. O link antigo não funciona mais.',
  ],
  couldntSendAgain: [
    'Couldn’t send it again. Try again later.',
    'Impossible de la renvoyer. Réessayez plus tard.',
    'Não foi possível reenviar. Tente novamente mais tarde.',
  ],
  owner: ['Owner', 'Propriétaire', 'Proprietário'],
  member: ['Member', 'Membre', 'Membro'],
  nProjects: [
    (n: number) => (n === 1 ? `${n} project` : `${n} projects`),
    (n: number) => (one(n) ? `${n} projet` : `${n} projets`),
    (n: number) => (one(n) ? `${n} projeto` : `${n} projetos`),
  ],
  noProjectsYet: ['no projects yet', 'aucun projet pour l’instant', 'nenhum projeto ainda'],
  until: [(day: string) => `until ${day}`, (day: string) => `jusqu’au ${day}`, (day: string) => `até ${day}`],
  ownerOnlySettings: [
    'Only the owner can change this workspace’s settings.',
    'Seul le propriétaire peut modifier les paramètres de cet espace de travail.',
    'Só o proprietário pode alterar as configurações deste espaço de trabalho.',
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
  ],
  joined: [(day: string) => `joined ${day}`, (day: string) => `membre depuis le ${day}`, (day: string) => `entrou em ${day}`],
  removeFromWorkspace: ['Remove from the workspace', 'Retirer de l’espace de travail', 'Remover do espaço de trabalho'],
  removeName: [(name: string) => `Remove ${name}?`, (name: string) => `Retirer ${name}\u00a0?`, (name: string) => `Remover ${name}?`],
  remove: ['Remove', 'Retirer', 'Remover'],
  removeSays: [
    'They’ll lose access to this workspace right away and come off their open tasks. Their messages, tasks and files stay. To bring them back, invite them again.',
    'Cette personne perd immédiatement l’accès à cet espace de travail et est retirée de ses tâches en cours. Ses messages, tâches et fichiers restent. Pour la faire revenir, invitez-la à nouveau.',
    'Essa pessoa perde o acesso a este espaço de trabalho na hora e deixa de ser responsável pelas tarefas abertas. As mensagens, tarefas e arquivos dela continuam. Para trazê-la de volta, convide-a de novo.',
  ],
  /* The open links somebody else made, which removal leaves standing —
     offered in the same dialog, `docs/specs/removing-someone.md`. */
  removeLinks: [
    (n: number) => (n === 1 ? 'Also revoke the open invite link' : `Also revoke ${n} open invite links`),
    (n: number) => (one(n) ? 'Révoquer aussi le lien d’invitation ouvert' : `Révoquer aussi les ${n} liens d’invitation ouverts`),
    (n: number) => (one(n) ? 'Revogar também o link de convite aberto' : `Revogar também os ${n} links de convite abertos`),
  ],
  removeLinksSays: [
    'Anyone who has an open link can still use it to join.',
    'Toute personne qui a un lien ouvert peut encore l’utiliser pour rejoindre l’espace de travail.',
    'Qualquer pessoa que tiver um link aberto ainda pode usá-lo para entrar.',
  ],
  nOpen: [
    (n: number) => `${n} open`,
    (n: number) => (one(n) ? `${n} ouverte` : `${n} ouvertes`),
    (n: number) => (one(n) ? `${n} aberta` : `${n} abertas`),
  ],
  nothingOpen: ['Nothing open', 'Aucune tâche ouverte', 'Nada aberto'],
  nOverdue: [
    (n: number) => ` · ${n} overdue`,
    (n: number) => ` · ${n} en retard`,
    (n: number) => ` · ${n} ${one(n) ? 'atrasada' : 'atrasadas'}`,
  ],
  couldNotAdd: [
    'Couldn’t add them to that project. Try again.',
    'Impossible d’ajouter cette personne à ce projet. Réessayez.',
    'Não foi possível adicionar essa pessoa ao projeto. Tente novamente.',
  ],
  addToAProject: ['Add to a project', 'Ajouter à un projet', 'Adicionar a um projeto'],
  project: ['Project', 'Projet', 'Projeto'],
  may: ['May', 'Peut', 'Pode'],
  ordinaryOnly: [
    'They’ll be able to create tasks and channels. Only someone who manages this project can give more.',
    'Cette personne pourra créer des tâches et des canaux. Seule une personne qui gère ce projet peut lui en donner davantage.',
    'Essa pessoa vai poder criar tarefas e canais. Só quem gerencia este projeto pode dar mais do que isso.',
  ],
  adding: ['Adding…', 'Ajout…', 'Adicionando…'],
  addTo: [
    (project: string | undefined) => `Add to ${project ?? 'project'}`,
    (project: string | undefined) => `Ajouter à ${project ?? 'ce projet'}`,
    (project: string | undefined) => `Adicionar a ${project ?? 'este projeto'}`,
  ],
  canCreate: ['Can create', 'Peut créer', 'Pode criar'],
  channels: ['Channels', 'Canaux', 'Canais'],
  canProjects: ['Can create projects.', 'Peut créer des projets.', 'Pode criar projetos.'],
  cantProjects: ['Can’t create projects.', 'Ne peut pas créer de projets.', 'Não pode criar projetos.'],
  canChannels: [
    'Can create workspace channels, and project channels where the project allows it.',
    'Peut créer des canaux dans l’espace de travail, et dans les projets qui l’autorisent.',
    'Pode criar canais do espaço de trabalho e canais de projeto onde o projeto permitir.',
  ],
  cantChannels: [
    'Can’t create channels anywhere, even where a project allows it.',
    'Ne peut créer de canaux nulle part, même là où un projet l’autorise.',
    'Não pode criar canais em lugar nenhum, nem onde um projeto permitir.',
  ],
  membersPage: ['People & Agents page', 'Page Personnes et agents', 'Página Pessoas e agentes'],
  canMembers: [
    'Can open People & Agents, with everyone’s work, weeks and hours.',
    'Peut ouvrir Personnes et agents, avec le travail, les semaines et les heures de chacun.',
    'Pode abrir Pessoas e agentes, com o trabalho, as semanas e as horas de todos.',
  ],
  cantMembers: [
    'Can’t open People & Agents. Can still assign tasks to anyone and add them to projects.',
    'Ne peut pas ouvrir Personnes et agents. Peut tout de même attribuer des tâches à tout le monde et ajouter des personnes aux projets.',
    'Não pode abrir Pessoas e agentes. Ainda pode atribuir tarefas a qualquer pessoa e adicioná-las a projetos.',
  ],
  canInvite: [
    'Can invite people to the workspace.',
    'Peut inviter des personnes dans l’espace de travail.',
    'Pode convidar pessoas para o espaço de trabalho.',
  ],
  cantInvite: [
    'Can’t invite people to the workspace.',
    'Ne peut pas inviter de personnes dans l’espace de travail.',
    'Não pode convidar pessoas para o espaço de trabalho.',
  ],
  connectAgents: ['Connect agents', 'Connecter des agents', 'Conectar agentes'],
  canAgents: [
    'Can connect AI agents to their projects.',
    'Peut connecter des agents IA à ses projets.',
    'Pode conectar agentes de IA aos próprios projetos.',
  ],
  cantAgents: ['Can’t connect AI agents.', 'Ne peut pas connecter d’agents IA.', 'Não pode conectar agentes de IA.'],
  agents: ['Agents', 'Agents', 'Agentes'],
  agent: ['Agent', 'Agent', 'Agente'],

  /* What is addressed to you: why it arrived, and when. */
  mentioned: ['mentioned you', 'vous a mentionné', 'mencionou você'],
  assigned: ['assigned to you', 'vous est attribuée', 'atribuída a você'],
  subscribed: ['new activity', 'nouvelle activité', 'nova atividade'],
  joinedYou: ['accepted your invitation', 'a accepté votre invitation', 'aceitou seu convite'],
  posted: ['new announcement', 'nouvelle annonce', 'novo comunicado'],
  replied: ['replied in a thread', 'a répondu dans un fil de discussion', 'respondeu em um tópico'],
  due: ['due', 'échéance', 'prazo'],
  added: ['added you to a project', 'vous a ajouté à un projet', 'adicionou você a um projeto'],
  shared: ['shared a document with you', 'a partagé un document avec vous', 'compartilhou um documento com você'],
  reminder: ['reminder', 'rappel', 'lembrete'],
  unblocked: ['ready to start', 'prête à commencer', 'pronta para começar'],
  asked: ['asked you a question', 'vous pose une question', 'fez uma pergunta a você'],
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
  allNotes: ['All', 'Toutes', 'Todas'],
  needsYou: ['Needs you', 'En attente de vous', 'Precisa de você'],
  nothingNeedsYou: ['Nothing needs you', 'Rien ne vous attend', 'Nada precisa de você'],
  nothingNeedsYouHint: [
    'Questions from agents show up here.',
    'Les questions des agents s’affichent ici.',
    'As perguntas dos agentes aparecem aqui.',
  ],
  askedBy: [(who: string) => `${who} asks`, (who: string) => `${who} demande`, (who: string) => `${who} pergunta`],
  /* An approval. */
  asksApproval: [
    (who: string) => `${who} asks for your approval`,
    (who: string) => `${who} demande votre autorisation`,
    (who: string) => `${who} pede sua aprovação`,
  ],
  /* What somebody did, said after their name when the note has no line of
     its own — "Emily Brooks mentioned you". */
  didMention: ['mentioned you', 'vous a mentionné', 'mencionou você'],
  didAssign: ['assigned you', 'vous a attribué une tâche', 'atribuiu uma tarefa a você'],
  didPost: ['posted an announcement', 'a publié une annonce', 'publicou um comunicado'],
  didReply: ['replied in a thread', 'a répondu dans un fil de discussion', 'respondeu em um tópico'],
  didAdd: ['added you to a project', 'vous a ajouté à un projet', 'adicionou você a um projeto'],
  didShare: ['shared a document with you', 'a partagé un document avec vous', 'compartilhou um documento com você'],
  didAsk: ['asked you a question', 'vous pose une question', 'fez uma pergunta a você'],
  didChange: ['made a change', 'a fait une modification', 'fez uma alteração'],
  aConversation: ['A conversation', 'Une conversation', 'Uma conversa'],
  saidBy: [(who: string) => `${who}: `, (who: string) => `${who} : `, (who: string) => `${who}: `],
  justNow: ['now', 'à l’instant', 'agora'],
  minutesAgo: [(n: number) => `${n}m ago`, (n: number) => `il y a ${n} min`, (n: number) => `há ${n} min`],
  hoursAgo: [(n: number) => `${n}h ago`, (n: number) => `il y a ${n} h`, (n: number) => `há ${n} h`],
  daysAgo: [(n: number) => `${n}d ago`, (n: number) => `il y a ${n} j`, (n: number) => `há ${n} d`],
})
