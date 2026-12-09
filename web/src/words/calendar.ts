import { say } from '../data/words.js'

/** A project's tasks, and My Tasks, on the days they are on —
    `ui/tasks/calendarView.tsx`. */
export const CALENDAR = say({
  /* The fourth drawing, after Timeline; and My Tasks' switch. */
  calendar: ['Calendar', 'Calendrier', 'Calendário'],

  /* In the View panel: which lists' tasks it shows. */
  status: ['Status', 'Statut', 'Status'],
  /* In the View panel: how much of it at once. */
  month: ['Month', 'Mois', 'Mês'],
  week: ['Week', 'Semaine', 'Semana'],
  /* The days with something on them, as a list. */
  agenda: ['Agenda', 'Agenda', 'Agenda'],
  tomorrow: ['Tomorrow', 'Demain', 'Amanhã'],
  /* What the calendar shows: its tasks, its events, or both. */
  show: ['Show', 'Afficher', 'Mostrar'],
  showTasks: ['Tasks', 'Tâches', 'Tarefas'],
  showEvents: ['Events', 'Événements', 'Eventos'],
  /* Whose, when the calendar shows events alone: who is on them. */
  people: ['People', 'Personnes', 'Pessoas'],
  /* The switches at the panel's foot. */
  showOnTask: ['Show on each task', 'Afficher sur chaque tâche', 'Mostrar em cada tarefa'],
  /* The switch for a repeating task's faint next repeat. */
  repeats: ['Repeats', 'Répétitions', 'Repetições'],

  /* The month's head. */
  previousMonth: ['Previous month', 'Mois précédent', 'Mês anterior'],
  nextMonth: ['Next month', 'Mois suivant', 'Próximo mês'],
  previousWeek: ['Previous week', 'Semaine précédente', 'Semana anterior'],
  nextWeek: ['Next week', 'Semaine suivante', 'Próxima semana'],

  /* The tray beside the month. */
  noDate: ['No date', 'Sans date', 'Sem data'],
  noneWithoutDate: ['Every task has a date', 'Toutes les tâches ont une date', 'Todas as tarefas têm data'],

  /* A day with more than its cell holds. */
  more: [(n: number) => `+${n} more`, (n: number) => `+${n} autres`, (n: number) => `Mais ${n}`],
  /* A day's + under the pointer. */
  addOn: [
    (day: string) => `Add task on ${day}`,
    (day: string) => `Ajouter une tâche le ${day}`,
    (day: string) => `Adicionar tarefa em ${day}`,
  ],
  addEventOn: [
    (day: string) => `Add event on ${day}`,
    (day: string) => `Ajouter un événement le ${day}`,
    (day: string) => `Adicionar evento em ${day}`,
  ],

  /* On a phone: a month with nothing on it. */
  nothingThisMonth: ['Nothing this month', 'Rien ce mois-ci', 'Nada este mês'],
  nothingThisMonthBody: ['Tasks with a date show here.', 'Les tâches avec une date s’affichent ici.', 'As tarefas com data aparecem aqui.'],
  /* The agenda with nothing in it. */
  agendaEmpty: ['Nothing on the calendar', 'Rien dans le calendrier', 'Nada no calendário'],
  agendaEmptyEvents: [
    'Events you add show here, day by day.',
    'Les événements ajoutés s’affichent ici, jour par jour.',
    'Os eventos que você adicionar aparecem aqui, dia a dia.',
  ],
  agendaEmptyBoth: [
    'Events and tasks with a date show here, day by day.',
    'Les événements et les tâches avec une date s’affichent ici, jour par jour.',
    'Eventos e tarefas com data aparecem aqui, dia a dia.',
  ],
  agendaEmptyTasks: [
    'Tasks with a date show here, day by day.',
    'Les tâches avec une date s’affichent ici, jour par jour.',
    'As tarefas com data aparecem aqui, dia a dia.',
  ],
})
