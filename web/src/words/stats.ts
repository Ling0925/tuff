import { one, say, todoPt } from '../data/words.js'

/** A person's numbers and weeks, and their hours — `ui/Stats.tsx`. Tasks are feminine. */
export const STATS = say({
  stats: ['Stats', 'Statistiques', todoPt('Stats')],
  open: ['Open', 'Ouvertes', todoPt('Open')],
  overdue: ['Overdue', 'En retard', todoPt('Overdue')],
  finishedFourWeeks: ['Finished, 4 weeks', 'Terminées, 4 semaines', todoPt('Finished, 4 weeks')],
  nOpen: [(n: number) => `${n} open`, (n: number) => `${n} ${one(n) ? 'ouverte' : 'ouvertes'}`, todoPt((n: number) => `${n} open`)],
  nOverdue: [(n: number) => `${n} overdue`, (n: number) => `${n} en retard`, todoPt((n: number) => `${n} overdue`)],
  /* Short in French: the folded line is one line beside the heading. */
  nFinishedFourWeeks: [
    (n: number) => ` · ${n} finished, 4 weeks`,
    (n: number) => ` · ${n} ${one(n) ? 'terminée' : 'terminées'}, 4 sem.`,
    todoPt((n: number) => ` · ${n} finished, 4 weeks`),
  ],
  finishedByWeek: ['Finished, by week', 'Terminées, par semaine', todoPt('Finished, by week')],
  inTwelveWeeks: [(n: number) => `${n} in 12 weeks`, (n: number) => `${n} en 12 semaines`, todoPt((n: number) => `${n} in 12 weeks`)],
  thisWeek: ['this week', 'cette semaine', todoPt('this week')],
  chart: [
    (title: string, said: string) => `${title}: ${said}`,
    (title: string, said: string) => `${title} : ${said}`,
    todoPt((title: string, said: string) => `${title}: ${said}`),
  ],
  hoursThirtyDays: ['Hours, 30 days', 'Heures, 30 jours', todoPt('Hours, 30 days')],
  aTask: ['A task', 'Une tâche', todoPt('A task')],
  notOnATask: ['Not on a task', 'Hors tâche', todoPt('Not on a task')],
  activity: ['Activity', 'Activité', todoPt('Activity')],
  /* `1 action`, `2 actions` — a count and its noun, agreeing. */
  activeDays: [
    (n: number) => `${n} active day${n === 1 ? '' : 's'}`,
    (n: number) => `${n} ${one(n) ? 'jour actif' : 'jours actifs'}`,
    todoPt((n: number) => `${n} active day${n === 1 ? '' : 's'}`),
  ],
  actions: [
    (n: number) => `${n} action${n === 1 ? '' : 's'}`,
    (n: number) => `${n} ${one(n) ? 'action' : 'actions'}`,
    todoPt((n: number) => `${n} action${n === 1 ? '' : 's'}`),
  ],
  activityOver: [
    (weeks: number, days: string, actions: string) => `Activity over ${weeks} weeks: ${days}, ${actions}`,
    (weeks: number, days: string, actions: string) => `Activité sur ${weeks} semaines : ${days}, ${actions}`,
    todoPt((weeks: number, days: string, actions: string) => `Activity over ${weeks} weeks: ${days}, ${actions}`),
  ],
  less: ['Less', 'Moins', todoPt('Less')],
  more: ['More', 'Plus', todoPt('More')],
})
