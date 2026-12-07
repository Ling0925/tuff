import { say, todoPt } from '../data/words.js'

/** A project's time log — `ui/TimeLog.tsx`. */
export const TIME_LOG = say({
  /* The door, in the Hours section of the project's settings. */
  open: ['Open time log', 'Ouvrir le journal de temps', todoPt('Open time log')],
  /* The page's title: where it is under, and what it is. */
  back: ['Settings', 'Paramètres', todoPt('Settings')],
  title: ['Time log', 'Journal de temps', todoPt('Time log')],
  when: ['Dates', 'Dates', todoPt('Dates')],
  thisWeek: ['This week', 'Cette semaine', todoPt('This week')],
  lastWeek: ['Last week', 'La semaine dernière', todoPt('Last week')],
  thisMonth: ['This month', 'Ce mois-ci', todoPt('This month')],
  lastMonth: ['Last month', 'Le mois dernier', todoPt('Last month')],
  custom: ['Custom', 'Personnalisé', todoPt('Custom')],
  from: ['From', 'Du', todoPt('From')],
  to: ['To', 'Au', todoPt('To')],
  total: ['Total', 'Total', todoPt('Total')],
  people: ['People', 'Personnes', todoPt('People')],
  everyone: ['Everyone', 'Tout le monde', todoPt('Everyone')],
  noTask: ['No task', 'Aucune tâche', todoPt('No task')],
  deletedTask: ['Deleted task', 'Tâche supprimée', todoPt('Deleted task')],
  someone: ['Someone', 'Quelqu’un', todoPt('Someone')],
  nothing: ['No time logged in these dates.', 'Aucun temps saisi sur ces dates.', todoPt('No time logged in these dates.')],
  nothingTheirs: [
    (name: string) => `${name} logged no time in these dates.`,
    (name: string) => `${name} n’a saisi aucun temps sur ces dates.`,
    todoPt((name: string) => `${name} logged no time in these dates.`),
  ],
  more: ['Show more', 'Afficher plus', todoPt('Show more')],
  couldNotLoad: [
    'Couldn’t load the time log. Try again.',
    'Impossible de charger le journal de temps. Réessayez.',
    todoPt('Couldn’t load the time log. Try again.'),
  ],
  /* For whoever cannot see the row: whose sum it is, and that it narrows. */
  onlyTheirs: [
    (name: string) => `Show only ${name}’s time`,
    (name: string) => `Afficher uniquement le temps de ${name}`,
    todoPt((name: string) => `Show only ${name}’s time`),
  ],
})
