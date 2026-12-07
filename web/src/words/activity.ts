import { say } from '../data/words.js'

/** A project's Activity — `ui/Activity.tsx`. */
export const ACTIVITY = say({
  findIn: ['Find in activity', 'Rechercher dans l’activité', 'Pesquisar na atividade'],
  all: ['All', 'Tout', 'Tudo'],
  noneMatch: [
    (words: string) => `No activity matches “${words}”.`,
    (words: string) => `Aucune activité ne correspond à « ${words} ».`,
    (words: string) => `Nenhuma atividade corresponde a “${words}”.`,
  ],
  noneIn: [
    (tab: string) => `No activity in ${tab} yet.`,
    (tab: string) => `Aucune activité dans ${tab} pour l’instant.`,
    (tab: string) => `Nenhuma atividade em ${tab} ainda.`,
  ],
  emptyBody: [
    'Everything that happens in this project shows up here, with who did it and when.',
    'Tout ce qui se passe dans ce projet apparaît ici, avec qui l’a fait et quand.',
    'Tudo o que acontece neste projeto aparece aqui, com quem fez e quando.',
  ],
  showMore: ['Show more', 'Afficher plus', 'Mostrar mais'],
})
