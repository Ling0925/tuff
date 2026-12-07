import { say, todoPt } from '../data/words.js'

/** What sort of thing points here, in "Mentioned in" — `ui/kit/links.tsx`. */
export const LINKS = say({
  task: ['Task', 'Tâche', todoPt('Task')],
  post: ['Announcement', 'Annonce', todoPt('Announcement')],
  file: ['Doc', 'Document', todoPt('Doc')],
  message: ['Message', 'Message', todoPt('Message')],
})
