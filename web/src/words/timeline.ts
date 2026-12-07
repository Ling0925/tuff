import { say, todoPt } from '../data/words.js'

/** A project's tasks on a scale of days — `ui/tasks/timelineView.tsx`, */
export const TIMELINE = say({
  /* The third drawing, beside List and Board. */
  timeline: ['Timeline', 'Chronologie', todoPt('Timeline')],

  /* In the View panel: the scale, and the way back to today. */
  scale: ['Scale', 'Échelle', todoPt('Scale')],
  weeks: ['Weeks', 'Semaines', todoPt('Weeks')],
  months: ['Months', 'Mois', todoPt('Months')],
  today: ['Today', 'Aujourd’hui', todoPt('Today')],

  /* The names column's edge. */
  namesWidth: ['Width of the task names', 'Largeur des noms de tâches', todoPt('Width of the task names')],

  /* A band, which is a list. */
  fold: [(list: string) => `Collapse ${list}`, (list: string) => `Réduire ${list}`, todoPt((list: string) => `Collapse ${list}`)],
  unfold: [(list: string) => `Expand ${list}`, (list: string) => `Développer ${list}`, todoPt((list: string) => `Expand ${list}`)],

  /* What a bar is, for whoever cannot see it. */
  span: [
    (title: string, from: string, to: string) => `${title}, ${from} to ${to}`,
    (title: string, from: string, to: string) => `${title}, du ${from} au ${to}`,
    todoPt((title: string, from: string, to: string) => `${title}, ${from} to ${to}`),
  ],
  /* A bar's right-click: its dates taken off. */
  clearDates: ['Remove dates', 'Supprimer les dates', todoPt('Remove dates')],
  /* A bar off the window's edge, pressed to bring it into view. */
  showDates: [
    (day: string) => `Show dates · ${day}`,
    (day: string) => `Afficher les dates · ${day}`,
    todoPt((day: string) => `Show dates · ${day}`),
  ],
  dueOnly: [
    (title: string, day: string) => `${title}, due ${day}`,
    (title: string, day: string) => `${title}, échéance le ${day}`,
    todoPt((title: string, day: string) => `${title}, due ${day}`),
  ],
  startOnly: [
    (title: string, day: string) => `${title}, starts ${day}`,
    (title: string, day: string) => `${title}, début le ${day}`,
    todoPt((title: string, day: string) => `${title}, starts ${day}`),
  ],
})
