import { one, say, todoPt } from '../data/words.js'

/** The column down the side — `ui/Sidebar.tsx`. */
export const SIDEBAR = say({
  direct: ['Direct', 'Message direct', todoPt('Direct')],
  /* The place, every room — not a project's tab, which is "Discussion". */
  chat: ['Chat', 'Discussions', todoPt('Chat')],
  moreProjects: [
    (n: number) => (n === 1 ? '1 more project' : `${n} more projects`),
    (n: number) => (one(n) ? `${n} autre projet` : `${n} autres projets`),
    todoPt((n: number) => (n === 1 ? '1 more project' : `${n} more projects`)),
  ],
  moreChats: [
    (n: number) => (n === 1 ? '1 more chat' : `${n} more chats`),
    (n: number) => (one(n) ? `${n} autre conversation` : `${n} autres conversations`),
    todoPt((n: number) => (n === 1 ? '1 more chat' : `${n} more chats`)),
  ],
  showInList: ['Show in the list', 'Réafficher', todoPt('Show in the list')],
  hide: ['Hide', 'Masquer', todoPt('Hide')],
  /** Over the rooms put away, in an open list — `docs/specs/sidebar-hide.md`. */
  hidden: ['Hidden', 'Masquées', todoPt('Hidden')],
  /** Leaving a channel. */
  leaveChannel: ['Leave channel', 'Quitter le canal', todoPt('Leave channel')],
  leaveName: [
    (room: string) => `Leave #${room}?`,
    (room: string) => `Quitter #${room}\u00a0?`,
    todoPt((room: string) => `Leave #${room}?`),
  ],
  leaveChosen: [
    (room: string) => `You’ll stop seeing #${room}. Someone in it can add you back.`,
    (room: string) => `Vous ne verrez plus #${room}. Une personne du canal pourra vous rajouter.`,
    todoPt((room: string) => `You’ll stop seeing #${room}. Someone in it can add you back.`),
  ],
  leaveOpen: [
    (room: string) =>
      `#${room} stays open to everyone on the project. It moves to More chats, and you’re only notified when someone mentions you.`,
    (room: string) =>
      `#${room} reste ouvert à toutes les personnes du projet. Il passe dans les autres conversations, et vous n’êtes notifié que si quelqu’un vous mentionne.`,
    todoPt(
      (room: string) =>
        `#${room} stays open to everyone on the project. It moves to More chats, and you’re only notified when someone mentions you.`,
    ),
  ],
  leave: ['Leave', 'Quitter', todoPt('Leave')],
  leaving: ['Leaving…', 'Départ…', todoPt('Leaving…')],
  cancel: ['Cancel', 'Annuler', todoPt('Cancel')],
  couldntLeave: ['Couldn’t leave. Try again.', 'Impossible de quitter. Réessayez.', todoPt('Couldn’t leave. Try again.')],
  showLess: ['Show less', 'Afficher moins', todoPt('Show less')],
})
