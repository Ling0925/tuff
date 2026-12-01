import { say } from '../data/words.js'

/** A project's tasks on a scale of days — `ui/tasks/timelineView.tsx`, */
export const TIMELINE = say({
  /* The third drawing, beside List and Board. */
  timeline: ['Timeline', 'Chronologie'],

  /* In the View panel: the scale, and the way back to today. */
  scale: ['Scale', 'Échelle'],
  weeks: ['Weeks', 'Semaines'],
  months: ['Months', 'Mois'],
  today: ['Today', 'Aujourd’hui'],

  /* The names column's edge. */
  namesWidth: ['Width of the task names', 'Largeur des noms de tâches'],

  /* A band, which is a list. */
  fold: [(list: string) => `Collapse ${list}`, (list: string) => `Réduire ${list}`],
  unfold: [(list: string) => `Expand ${list}`, (list: string) => `Développer ${list}`],

  /* What a bar is, for whoever cannot see it. */
  span: [
    (title: string, from: string, to: string) => `${title}, ${from} to ${to}`,
    (title: string, from: string, to: string) => `${title}, du ${from} au ${to}`,
  ],
  overdue: [
    (n: number) => `Overdue · ${n === 1 ? '1 day' : `${n} days`}`,
    (n: number) => `En retard · ${n === 1 ? '1 jour' : `${n} jours`}`,
  ],
  dueOnly: [(title: string, day: string) => `${title}, due ${day}`, (title: string, day: string) => `${title}, échéance le ${day}`],
  startOnly: [(title: string, day: string) => `${title}, starts ${day}`, (title: string, day: string) => `${title}, début le ${day}`],
})
