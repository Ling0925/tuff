import { say, todoPt } from '../data/words.js'

/** A project's Activity — `ui/Activity.tsx`. */
export const ACTIVITY = say({
  findIn: ['Find in activity', 'Rechercher dans l’activité', todoPt('Find in activity')],
  all: ['All', 'Tout', todoPt('All')],
  noneMatch: [
    (words: string) => `No activity matches “${words}”.`,
    (words: string) => `Aucune activité ne correspond à « ${words} ».`,
    todoPt((words: string) => `No activity matches “${words}”.`),
  ],
  noneIn: [
    (tab: string) => `No activity in ${tab} yet.`,
    (tab: string) => `Aucune activité dans ${tab} pour l’instant.`,
    todoPt((tab: string) => `No activity in ${tab} yet.`),
  ],
  emptyBody: [
    'Everything that happens in this project shows up here, with who did it and when.',
    'Tout ce qui se passe dans ce projet apparaît ici, avec qui l’a fait et quand.',
    todoPt('Everything that happens in this project shows up here, with who did it and when.'),
  ],
  showMore: ['Show more', 'Afficher plus', todoPt('Show more')],
})
