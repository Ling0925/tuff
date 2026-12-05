import { say } from '../data/words.js'

/** A project's time log — `ui/TimeLog.tsx`. */
export const TIME_LOG = say({
  /* The door, in the Hours section of the project's settings. */
  open: ['Open time log', 'Ouvrir le journal de temps'],
  /* The page's title: where it is under, and what it is. */
  back: ['Settings', 'Paramètres'],
  title: ['Time log', 'Journal de temps'],
  when: ['Dates', 'Dates'],
  thisWeek: ['This week', 'Cette semaine'],
  lastWeek: ['Last week', 'La semaine dernière'],
  thisMonth: ['This month', 'Ce mois-ci'],
  lastMonth: ['Last month', 'Le mois dernier'],
  custom: ['Custom', 'Personnalisé'],
  from: ['From', 'Du'],
  to: ['To', 'Au'],
  total: ['Total', 'Total'],
  people: ['People', 'Personnes'],
  everyone: ['Everyone', 'Tout le monde'],
  noTask: ['No task', 'Aucune tâche'],
  deletedTask: ['Deleted task', 'Tâche supprimée'],
  someone: ['Someone', 'Quelqu’un'],
  nothing: ['No time logged in these dates.', 'Aucun temps saisi sur ces dates.'],
  nothingTheirs: [
    (name: string) => `${name} logged no time in these dates.`,
    (name: string) => `${name} n’a saisi aucun temps sur ces dates.`,
  ],
  more: ['Show more', 'Afficher plus'],
  couldNotLoad: ['Couldn’t load the time log. Try again.', 'Impossible de charger le journal de temps. Réessayez.'],
  /* For whoever cannot see the row: whose sum it is, and that it narrows. */
  onlyTheirs: [(name: string) => `Show only ${name}’s time`, (name: string) => `Afficher uniquement le temps de ${name}`],
})
