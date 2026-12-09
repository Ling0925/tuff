import { one, say } from '../data/words.js'

/** The column down the side — `ui/Sidebar.tsx`. */
export const SIDEBAR = say({
  direct: ['Direct', 'Message direct', 'Mensagem direta', '私信'],
  /* The place, every room — not a project's tab, which is "Discussion". */
  chat: ['Chat', 'Discussions', 'Conversas', '聊天'],
  moreProjects: [
    (n: number) => (n === 1 ? '1 more project' : `${n} more projects`),
    (n: number) => (one(n) ? `${n} autre projet` : `${n} autres projets`),
    (n: number) => (one(n) ? `Mais ${n} projeto` : `Mais ${n} projetos`),
    (n: number) => `还有 ${n} 个项目`,
  ],
  moreChats: [
    (n: number) => (n === 1 ? '1 more chat' : `${n} more chats`),
    (n: number) => (one(n) ? `${n} autre conversation` : `${n} autres conversations`),
    (n: number) => (one(n) ? `Mais ${n} conversa` : `Mais ${n} conversas`),
    (n: number) => `还有 ${n} 个对话`,
  ],
  showInList: ['Show in the list', 'Réafficher', 'Mostrar na lista', '在列表中显示'],
  hide: ['Hide', 'Masquer', 'Ocultar', '隐藏'],
  /** Over the rooms put away, in an open list — `docs/specs/sidebar-hide.md`. */
  hidden: ['Hidden', 'Masquées', 'Ocultas', '已隐藏'],
  /** Leaving a channel. */
  leaveChannel: ['Leave channel', 'Quitter le canal', 'Sair do canal', '退出频道'],
  leaveName: [
    (room: string) => `Leave #${room}?`,
    (room: string) => `Quitter #${room}\u00a0?`,
    (room: string) => `Sair de #${room}?`,
    (room: string) => `退出 #${room}？`,
  ],
  leaveChosen: [
    (room: string) => `You’ll stop seeing #${room}. Someone in it can add you back.`,
    (room: string) => `Vous ne verrez plus #${room}. Une personne du canal pourra vous rajouter.`,
    (room: string) => `Você vai deixar de ver #${room}. Alguém do canal pode adicionar você de novo.`,
    (room: string) => `你将不再看到 #${room}。频道中的成员可以把你加回来。`,
  ],
  leaveOpen: [
    (room: string) =>
      `#${room} stays open to everyone on the project. It moves to More chats, and you’re only notified when someone mentions you.`,
    (room: string) =>
      `#${room} reste ouvert à toutes les personnes du projet. Il passe dans les autres conversations, et vous n’êtes notifié que si quelqu’un vous mentionne.`,
    (room: string) =>
      `#${room} continua aberto para todos no projeto. Ele vai para as outras conversas, e você só recebe notificações quando alguém mencionar você.`,
    (room: string) => `#${room} 仍对项目中的所有成员开放。它会移到「更多聊天」，只有有人提及你时才会通知。`,
  ],
  leave: ['Leave', 'Quitter', 'Sair', '退出'],
  leaving: ['Leaving…', 'Départ…', 'Saindo…', '正在退出…'],
  cancel: ['Cancel', 'Annuler', 'Cancelar', '取消'],
  couldntLeave: [
    'Couldn’t leave. Try again.',
    'Impossible de quitter. Réessayez.',
    'Não foi possível sair. Tente novamente.',
    '无法退出，请重试。',
  ],
  showLess: ['Show less', 'Afficher moins', 'Mostrar menos', '显示更少'],
})
