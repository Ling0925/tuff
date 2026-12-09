import { one, say } from '../data/words.js'

/** A person's numbers and weeks, and their hours — `ui/Stats.tsx`. Tasks are feminine. */
export const STATS = say({
  stats: ['Stats', 'Statistiques', 'Estatísticas', '统计'],
  open: ['Open', 'Ouvertes', 'Abertas', '未完成'],
  overdue: ['Overdue', 'En retard', 'Atrasadas', '逾期'],
  finishedFourWeeks: ['Finished, 4 weeks', 'Terminées, 4 semaines', 'Concluídas, 4 semanas', '已完成，4 周'],
  nOpen: [
    (n: number) => `${n} open`,
    (n: number) => `${n} ${one(n) ? 'ouverte' : 'ouvertes'}`,
    (n: number) => `${n} ${one(n) ? 'aberta' : 'abertas'}`,
    (n: number) => `${n} 项未完成`,
  ],
  nOverdue: [
    (n: number) => `${n} overdue`,
    (n: number) => `${n} en retard`,
    (n: number) => `${n} ${one(n) ? 'atrasada' : 'atrasadas'}`,
    (n: number) => `${n} 项逾期`,
  ],
  /* Short in French: the folded line is one line beside the heading. */
  nFinishedFourWeeks: [
    (n: number) => ` · ${n} finished, 4 weeks`,
    (n: number) => ` · ${n} ${one(n) ? 'terminée' : 'terminées'}, 4 sem.`,
    (n: number) => ` · ${n} ${one(n) ? 'concluída' : 'concluídas'}, 4 sem.`,
    (n: number) => ` · ${n} 项已完成，4 周`,
  ],
  finishedByWeek: ['Finished, by week', 'Terminées, par semaine', 'Concluídas, por semana', '已完成，按周'],
  inTwelveWeeks: [
    (n: number) => `${n} in 12 weeks`,
    (n: number) => `${n} en 12 semaines`,
    (n: number) => `${n} em 12 semanas`,
    (n: number) => `12 周内 ${n} 项`,
  ],
  thisWeek: ['this week', 'cette semaine', 'esta semana', '本周'],
  chart: [
    (title: string, said: string) => `${title}: ${said}`,
    (title: string, said: string) => `${title} : ${said}`,
    (title: string, said: string) => `${title}: ${said}`,
    (title: string, said: string) => `${title}：${said}`,
  ],
  hoursThirtyDays: ['Hours, 30 days', 'Heures, 30 jours', 'Horas, 30 dias', '工时，30 天'],
  aTask: ['A task', 'Une tâche', 'Uma tarefa', '任务'],
  notOnATask: ['Not on a task', 'Hors tâche', 'Fora de tarefas', '非任务'],
  activity: ['Activity', 'Activité', 'Atividade', '动态'],
  /* `1 action`, `2 actions` — a count and its noun, agreeing. */
  activeDays: [
    (n: number) => `${n} active day${n === 1 ? '' : 's'}`,
    (n: number) => `${n} ${one(n) ? 'jour actif' : 'jours actifs'}`,
    (n: number) => `${n} ${one(n) ? 'dia ativo' : 'dias ativos'}`,
    (n: number) => `${n} 个活跃日`,
  ],
  actions: [
    (n: number) => `${n} action${n === 1 ? '' : 's'}`,
    (n: number) => `${n} ${one(n) ? 'action' : 'actions'}`,
    (n: number) => `${n} ${one(n) ? 'ação' : 'ações'}`,
    (n: number) => `${n} 个操作`,
  ],
  activityOver: [
    (weeks: number, days: string, actions: string) => `Activity over ${weeks} weeks: ${days}, ${actions}`,
    (weeks: number, days: string, actions: string) => `Activité sur ${weeks} semaines : ${days}, ${actions}`,
    (weeks: number, days: string, actions: string) => `Atividade em ${weeks} semanas: ${days}, ${actions}`,
    (weeks: number, days: string, actions: string) => `${weeks} 周内的动态：${days}，${actions}`,
  ],
  less: ['Less', 'Moins', 'Menos', '较少'],
  more: ['More', 'Plus', 'Mais', '较多'],
})
