import { say } from '../data/words.js'

/** The Chats page, every room — `ui/chat/Chats.tsx`. */
export const CHATS = say({
  /* The place, every room — not a project's tab, which is "Discussion". */
  head: ['Chat', 'Discussions', 'Conversas'],
  start: ['New chat', 'Nouvelle discussion', 'Nova conversa'],
  /* Direct conversations whose other people were removed or deleted their
     account — docs/specs/sidebar.md, "The Chats page". */
  left: ['People who left', 'Personnes parties', 'Pessoas que saíram'],
  leftAbout: [
    'They were removed from the workspace or deleted their account. You can still read these chats.',
    'Ces personnes ont été retirées de l’espace de travail ou ont supprimé leur compte. Vous pouvez toujours lire ces discussions.',
    'Essas pessoas foram removidas do espaço de trabalho ou excluíram a conta. Você ainda pode ler essas conversas.',
  ],
  direct: ['Direct', 'Message direct', 'Mensagem direta'],
  /* Only the rooms with something new. Slack's
     filter, and its French and Portuguese; "Mark all as read" is the
     inbox's own words (words/README.md). */
  unread: ['Unread', 'Non lus', 'Não lidas'],
  markAllRead: ['Mark all as read', 'Tout marquer comme lu', 'Marcar tudo como lido'],
  noUnread: ['No unread messages', 'Aucun message non lu', 'Nenhuma mensagem não lida'],
})
