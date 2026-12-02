import { say } from '../data/words.js'

/** A project's tasks, and My Tasks, on the days they are on —
    `ui/tasks/calendarView.tsx`. */
export const CALENDAR = say({
  /* The fourth drawing, after Timeline; and My Tasks' switch. */
  calendar: ['Calendar', 'Calendrier'],

  /* In the View panel: which lists' tasks it shows. */
  status: ['Status', 'Statut'],
  /* In the View panel: how much of it at once. */
  month: ['Month', 'Mois'],
  week: ['Week', 'Semaine'],
  /* The days with something on them, as a list. */
  agenda: ['Agenda', 'Agenda'],
  tomorrow: ['Tomorrow', 'Demain'],
  /* What the calendar shows: its tasks, its events, or both. */
  show: ['Show', 'Afficher'],
  showTasks: ['Tasks', 'Tâches'],
  showEvents: ['Events', 'Événements'],
  /* Whose, when the calendar shows events alone: who is on them. */
  people: ['People', 'Personnes'],
  /* The switches at the panel's foot. */
  showOnTask: ['Show on each task', 'Afficher sur chaque tâche'],
  /* The switch for a repeating task's faint next repeat. */
  repeats: ['Repeats', 'Répétitions'],

  /* The month's head. */
  previousMonth: ['Previous month', 'Mois précédent'],
  nextMonth: ['Next month', 'Mois suivant'],
  previousWeek: ['Previous week', 'Semaine précédente'],
  nextWeek: ['Next week', 'Semaine suivante'],

  /* The tray beside the month. */
  noDate: ['No date', 'Sans date'],
  noneWithoutDate: ['Every task has a date', 'Toutes les tâches ont une date'],

  /* A day with more than its cell holds. */
  more: [(n: number) => `+${n} more`, (n: number) => `+${n} autres`],
  /* A day's + under the pointer. */
  addOn: [(day: string) => `Add task on ${day}`, (day: string) => `Ajouter une tâche le ${day}`],
  addEventOn: [(day: string) => `Add event on ${day}`, (day: string) => `Ajouter un événement le ${day}`],

  /* On a phone: a month with nothing on it. */
  nothingThisMonth: ['Nothing this month', 'Rien ce mois-ci'],
  nothingThisMonthBody: ['Tasks with a date show here.', 'Les tâches avec une date s’affichent ici.'],
  /* The agenda with nothing in it. */
  agendaEmpty: ['Nothing on the calendar', 'Rien dans le calendrier'],
  agendaEmptyEvents: ['Events you add show here, day by day.', 'Les événements ajoutés s’affichent ici, jour par jour.'],
  agendaEmptyBoth: [
    'Events and tasks with a date show here, day by day.',
    'Les événements et les tâches avec une date s’affichent ici, jour par jour.',
  ],
  agendaEmptyTasks: ['Tasks with a date show here, day by day.', 'Les tâches avec une date s’affichent ici, jour par jour.'],
})
