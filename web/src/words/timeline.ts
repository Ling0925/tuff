import { say } from '../data/words.js'

/** A project's tasks on a scale of days — `ui/tasks/timelineView.tsx`, */
export const TIMELINE = say({
  /* The third drawing, beside List and Board. */
  timeline: ['Timeline', 'Chronologie'],

  /* The bar over the scale. */
  scale: ['Scale', 'Échelle'],
  weeks: ['Weeks', 'Semaines'],
  months: ['Months', 'Mois'],
  today: ['Today', 'Aujourd’hui'],
  noDates: [(n: number) => `No dates · ${n}`, (n: number) => `Sans date · ${n}`],

  /* The panel of tasks with no dates. */
  noDatesTitle: ['No dates', 'Sans date'],
  dragOntoADay: ['Drag a task onto a day to give it a due date.', 'Faites glisser une tâche sur un jour pour lui donner une échéance.'],
  everyTaskDated: ['Every task has a date.', 'Toutes les tâches ont une date.'],
  closePanel: ['Close', 'Fermer'],

  /* A band, which is a list. */
  fold: [(list: string) => `Collapse ${list}`, (list: string) => `Réduire ${list}`],
  unfold: [(list: string) => `Expand ${list}`, (list: string) => `Développer ${list}`],

  /* Nothing dated yet. */
  nothingDated: ['No dates yet', 'Aucune date pour l’instant'],
  giveADate: ['Give a task a start or due date to see it here.', 'Ajoutez une date de début ou d’échéance à une tâche pour la voir ici.'],

  /* What a bar is, for whoever cannot see it. */
  span: [
    (title: string, from: string, to: string) => `${title}, ${from} to ${to}`,
    (title: string, from: string, to: string) => `${title}, du ${from} au ${to}`,
  ],
  dueOnly: [(title: string, day: string) => `${title}, due ${day}`, (title: string, day: string) => `${title}, échéance le ${day}`],
  startOnly: [(title: string, day: string) => `${title}, starts ${day}`, (title: string, day: string) => `${title}, début le ${day}`],
  late: ['Late', 'En retard'],
})
