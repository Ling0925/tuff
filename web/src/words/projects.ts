import { one, say, todoPt } from '../data/words.js'

/** Every project, the archive and the bin — `ui/Projects.tsx`. */
export const PROJECTS_SAID = say({
  noProjectsYet: ['No projects yet.', 'Aucun projet pour l’instant.', todoPt('No projects yet.')],
  whatAProjectIs: [
    'A project keeps its tasks, chat, docs and announcements in one place.',
    'Un projet réunit ses tâches, sa discussion, ses documents et ses annonces au même endroit.',
    todoPt('A project keeps its tasks, chat, docs and announcements in one place.'),
  ],
  archive: ['Archive', 'Archiver', todoPt('Archive')],
  /* A project row's own menu, by its ⋯ — `ui/Projects.tsx`. */
  more: ['More', 'Plus', todoPt('More')],
  moveToBin: ['Move to bin', 'Mettre à la corbeille', todoPt('Move to bin')],
  unarchive: ['Unarchive', 'Désarchiver', todoPt('Unarchive')],
  restore: ['Restore', 'Restaurer', todoPt('Restore')],
  deletePermanently: ['Delete permanently', 'Supprimer définitivement', todoPt('Delete permanently')],
  pressAgain: ['Press again', 'Appuyez à nouveau', todoPt('Press again')],
  archivedOn: [(day: string) => `archived ${day}`, (day: string) => `archivé le ${day}`, todoPt((day: string) => `archived ${day}`)],
  deletedOn: [
    (day: string, left: string) => `deleted ${day} · ${left}`,
    (day: string, left: string) => `supprimé le ${day} · ${left}`,
    todoPt((day: string, left: string) => `deleted ${day} · ${left}`),
  ],
  lessThanADay: ['less than a day left', 'moins d’un jour restant', todoPt('less than a day left')],
  daysLeft: [
    (n: number) => (n === 1 ? '1 day left' : `${n} days left`),
    (n: number) => (one(n) ? `${n} jour restant` : `${n} jours restants`),
    todoPt((n: number) => (n === 1 ? '1 day left' : `${n} days left`)),
  ],
})
