import { say } from '../data/words.js'

/** The Chats page, every room — `ui/chat/Chats.tsx`. */
export const CHATS = say({
  /* The place, every room — not a project's tab, which is "Discussion". */
  head: ['Chat', 'Discussions', 'Conversas', '聊天'],
  start: ['New chat', 'Nouvelle discussion', 'Nova conversa', '新建聊天'],
  /* Direct conversations whose other people were removed or deleted their
     account — docs/specs/sidebar.md, "The Chats page". */
  left: ['People who left', 'Personnes parties', 'Pessoas que saíram', '已离开的成员'],
  leftAbout: [
    'They were removed from the workspace or deleted their account. You can still read these chats.',
    'Ces personnes ont été retirées de l’espace de travail ou ont supprimé leur compte. Vous pouvez toujours lire ces discussions.',
    'Essas pessoas foram removidas do espaço de trabalho ou excluíram a conta. Você ainda pode ler essas conversas.',
    '他们已被移出工作区或删除了账户。你仍可阅读这些聊天。',
  ],
  direct: ['Direct', 'Message direct', 'Mensagem direta', '私信'],
  /* Only the rooms with something new. Slack's
     filter, and its French and Portuguese; "Mark all as read" is the
     inbox's own words (words/README.md). */
  unread: ['Unread', 'Non lus', 'Não lidas'],
  markAllRead: ['Mark all as read', 'Tout marquer comme lu', 'Marcar tudo como lido'],
  noUnread: ['No unread messages', 'Aucun message non lu', 'Nenhuma mensagem não lida'],
})
