import { one, say } from '../data/words.js'

/** The column down the side — `ui/Sidebar.tsx`. */
export const SIDEBAR = say({
  direct: ['Direct', 'Message direct', 'Mensagem direta'],
  /* The place, every room — not a project's tab, which is "Discussion". */
  chat: ['Chat', 'Discussions', 'Conversas'],
  moreProjects: [
    (n: number) => (n === 1 ? '1 more project' : `${n} more projects`),
    (n: number) => (one(n) ? `${n} autre projet` : `${n} autres projets`),
    (n: number) => (one(n) ? `Mais ${n} projeto` : `Mais ${n} projetos`),
  ],
  moreChats: [
    (n: number) => (n === 1 ? '1 more chat' : `${n} more chats`),
    (n: number) => (one(n) ? `${n} autre conversation` : `${n} autres conversations`),
    (n: number) => (one(n) ? `Mais ${n} conversa` : `Mais ${n} conversas`),
  ],
  showInList: ['Show in the list', 'Réafficher', 'Mostrar na lista'],
  hide: ['Hide', 'Masquer', 'Ocultar'],
  /** Over the rooms put away, in an open list — `docs/specs/sidebar-hide.md`. */
  hidden: ['Hidden', 'Masquées', 'Ocultas'],
  /** Leaving a channel. */
  leaveChannel: ['Leave channel', 'Quitter le canal', 'Sair do canal'],
  leaveName: [(room: string) => `Leave #${room}?`, (room: string) => `Quitter #${room}\u00a0?`, (room: string) => `Sair de #${room}?`],
  leaveChosen: [
    (room: string) => `You’ll stop seeing #${room}. Someone in it can add you back.`,
    (room: string) => `Vous ne verrez plus #${room}. Une personne du canal pourra vous rajouter.`,
    (room: string) => `Você vai deixar de ver #${room}. Alguém do canal pode adicionar você de novo.`,
  ],
  leaveOpen: [
    (room: string) =>
      `#${room} stays open to everyone on the project. It moves to More chats, and you’re only notified when someone mentions you.`,
    (room: string) =>
      `#${room} reste ouvert à toutes les personnes du projet. Il passe dans les autres conversations, et vous n’êtes notifié que si quelqu’un vous mentionne.`,
    (room: string) =>
      `#${room} continua aberto para todos no projeto. Ele vai para as outras conversas, e você só recebe notificações quando alguém mencionar você.`,
  ],
  leave: ['Leave', 'Quitter', 'Sair'],
  leaving: ['Leaving…', 'Départ…', 'Saindo…'],
  cancel: ['Cancel', 'Annuler', 'Cancelar'],
  couldntLeave: ['Couldn’t leave. Try again.', 'Impossible de quitter. Réessayez.', 'Não foi possível sair. Tente novamente.'],
  showLess: ['Show less', 'Afficher moins', 'Mostrar menos'],
})
