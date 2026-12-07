import { say, todoPt } from '../data/words.js'

/** The Chats page, every room — `ui/chat/Chats.tsx`. */
export const CHATS = say({
  /* The place, every room — not a project's tab, which is "Discussion". */
  head: ['Chat', 'Discussions', todoPt('Chat')],
  start: ['New chat', 'Nouvelle discussion', todoPt('New chat')],
  /* Direct conversations whose other people were removed or deleted their
     account — docs/specs/sidebar.md, "The Chats page". */
  left: ['People who left', 'Personnes parties', todoPt('People who left')],
  leftAbout: [
    'They were removed from the workspace or deleted their account. You can still read these chats.',
    'Ces personnes ont été retirées de l’espace de travail ou ont supprimé leur compte. Vous pouvez toujours lire ces discussions.',
    todoPt('They were removed from the workspace or deleted their account. You can still read these chats.'),
  ],
  direct: ['Direct', 'Message direct', todoPt('Direct')],
})
