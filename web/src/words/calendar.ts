import { say, todoPt } from '../data/words.js'

/** A project's tasks, and My Tasks, on the days they are on —
    `ui/tasks/calendarView.tsx`. */
export const CALENDAR = say({
  /* The fourth drawing, after Timeline; and My Tasks' switch. */
  calendar: ['Calendar', 'Calendrier', todoPt('Calendar')],

  /* In the View panel: which lists' tasks it shows. */
  status: ['Status', 'Statut', todoPt('Status')],
  /* In the View panel: how much of it at once. */
  month: ['Month', 'Mois', todoPt('Month')],
  week: ['Week', 'Semaine', todoPt('Week')],
  /* The days with something on them, as a list. */
  agenda: ['Agenda', 'Agenda', todoPt('Agenda')],
  tomorrow: ['Tomorrow', 'Demain', todoPt('Tomorrow')],
  /* What the calendar shows: its tasks, its events, or both. */
  show: ['Show', 'Afficher', todoPt('Show')],
  showTasks: ['Tasks', 'Tâches', todoPt('Tasks')],
  showEvents: ['Events', 'Événements', todoPt('Events')],
  /* Whose, when the calendar shows events alone: who is on them. */
  people: ['People', 'Personnes', todoPt('People')],
  /* The switches at the panel's foot. */
  showOnTask: ['Show on each task', 'Afficher sur chaque tâche', todoPt('Show on each task')],
  /* The switch for a repeating task's faint next repeat. */
  repeats: ['Repeats', 'Répétitions', todoPt('Repeats')],

  /* The month's head. */
  previousMonth: ['Previous month', 'Mois précédent', todoPt('Previous month')],
  nextMonth: ['Next month', 'Mois suivant', todoPt('Next month')],
  previousWeek: ['Previous week', 'Semaine précédente', todoPt('Previous week')],
  nextWeek: ['Next week', 'Semaine suivante', todoPt('Next week')],

  /* The tray beside the month. */
  noDate: ['No date', 'Sans date', todoPt('No date')],
  noneWithoutDate: ['Every task has a date', 'Toutes les tâches ont une date', todoPt('Every task has a date')],

  /* A day with more than its cell holds. */
  more: [(n: number) => `+${n} more`, (n: number) => `+${n} autres`, todoPt((n: number) => `+${n} more`)],
  /* A day's + under the pointer. */
  addOn: [
    (day: string) => `Add task on ${day}`,
    (day: string) => `Ajouter une tâche le ${day}`,
    todoPt((day: string) => `Add task on ${day}`),
  ],
  addEventOn: [
    (day: string) => `Add event on ${day}`,
    (day: string) => `Ajouter un événement le ${day}`,
    todoPt((day: string) => `Add event on ${day}`),
  ],

  /* On a phone: a month with nothing on it. */
  nothingThisMonth: ['Nothing this month', 'Rien ce mois-ci', todoPt('Nothing this month')],
  nothingThisMonthBody: [
    'Tasks with a date show here.',
    'Les tâches avec une date s’affichent ici.',
    todoPt('Tasks with a date show here.'),
  ],
  /* The agenda with nothing in it. */
  agendaEmpty: ['Nothing on the calendar', 'Rien dans le calendrier', todoPt('Nothing on the calendar')],
  agendaEmptyEvents: [
    'Events you add show here, day by day.',
    'Les événements ajoutés s’affichent ici, jour par jour.',
    todoPt('Events you add show here, day by day.'),
  ],
  agendaEmptyBoth: [
    'Events and tasks with a date show here, day by day.',
    'Les événements et les tâches avec une date s’affichent ici, jour par jour.',
    todoPt('Events and tasks with a date show here, day by day.'),
  ],
  agendaEmptyTasks: [
    'Tasks with a date show here, day by day.',
    'Les tâches avec une date s’affichent ici, jour par jour.',
    todoPt('Tasks with a date show here, day by day.'),
  ],
})
