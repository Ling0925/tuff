import { one, say } from '../data/words.js'

/** A person's numbers and weeks, and their hours — `ui/Stats.tsx`. Tasks are feminine. */
export const STATS = say({
  stats: ['Stats', 'Statistiques', 'Estatísticas'],
  open: ['Open', 'Ouvertes', 'Abertas'],
  overdue: ['Overdue', 'En retard', 'Atrasadas'],
  finishedFourWeeks: ['Finished, 4 weeks', 'Terminées, 4 semaines', 'Concluídas, 4 semanas'],
  nOpen: [
    (n: number) => `${n} open`,
    (n: number) => `${n} ${one(n) ? 'ouverte' : 'ouvertes'}`,
    (n: number) => `${n} ${one(n) ? 'aberta' : 'abertas'}`,
  ],
  nOverdue: [(n: number) => `${n} overdue`, (n: number) => `${n} en retard`, (n: number) => `${n} ${one(n) ? 'atrasada' : 'atrasadas'}`],
  /* Short in French: the folded line is one line beside the heading. */
  nFinishedFourWeeks: [
    (n: number) => ` · ${n} finished, 4 weeks`,
    (n: number) => ` · ${n} ${one(n) ? 'terminée' : 'terminées'}, 4 sem.`,
    (n: number) => ` · ${n} ${one(n) ? 'concluída' : 'concluídas'}, 4 sem.`,
  ],
  finishedByWeek: ['Finished, by week', 'Terminées, par semaine', 'Concluídas, por semana'],
  inTwelveWeeks: [(n: number) => `${n} in 12 weeks`, (n: number) => `${n} en 12 semaines`, (n: number) => `${n} em 12 semanas`],
  thisWeek: ['this week', 'cette semaine', 'esta semana'],
  chart: [
    (title: string, said: string) => `${title}: ${said}`,
    (title: string, said: string) => `${title} : ${said}`,
    (title: string, said: string) => `${title}: ${said}`,
  ],
  hoursThirtyDays: ['Hours, 30 days', 'Heures, 30 jours', 'Horas, 30 dias'],
  aTask: ['A task', 'Une tâche', 'Uma tarefa'],
  notOnATask: ['Not on a task', 'Hors tâche', 'Fora de tarefas'],
  activity: ['Activity', 'Activité', 'Atividade'],
  /* `1 action`, `2 actions` — a count and its noun, agreeing. */
  activeDays: [
    (n: number) => `${n} active day${n === 1 ? '' : 's'}`,
    (n: number) => `${n} ${one(n) ? 'jour actif' : 'jours actifs'}`,
    (n: number) => `${n} ${one(n) ? 'dia ativo' : 'dias ativos'}`,
  ],
  actions: [
    (n: number) => `${n} action${n === 1 ? '' : 's'}`,
    (n: number) => `${n} ${one(n) ? 'action' : 'actions'}`,
    (n: number) => `${n} ${one(n) ? 'ação' : 'ações'}`,
  ],
  activityOver: [
    (weeks: number, days: string, actions: string) => `Activity over ${weeks} weeks: ${days}, ${actions}`,
    (weeks: number, days: string, actions: string) => `Activité sur ${weeks} semaines : ${days}, ${actions}`,
    (weeks: number, days: string, actions: string) => `Atividade em ${weeks} semanas: ${days}, ${actions}`,
  ],
  less: ['Less', 'Moins', 'Menos'],
  more: ['More', 'Plus', 'Mais'],
})
