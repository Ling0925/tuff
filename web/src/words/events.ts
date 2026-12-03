import { say } from '../data/words.js'

/** An event's window, and an event on the calendar — `ui/EventWindow.tsx`,
    French from Google Agenda's and Outlook's. */
export const EVENTS = say({
  /* The window's head, and its two tabs when days were drawn. */
  newEvent: ['New event', 'Nouvel événement'],
  event: ['Event', 'Événement'],
  task: ['Task', 'Tâche'],
  /* The title, before anything is typed. */
  name: ['Type the name of the event…', 'Saisissez le nom de l’événement…'],
  /* Its facts. */
  starts: ['Starts', 'Début'],
  ends: ['Ends', 'Fin'],
  allDay: ['All day', 'Toute la journée'],
  timeZone: ['Time zone', 'Fuseau horaire'],
  startTime: ['Start time', 'Heure de début'],
  endTime: ['End time', 'Heure de fin'],
  startDate: ['Start date', 'Date de début'],
  endDate: ['End date', 'Date de fin'],
  /* Who it is for: the window's line is short, as the task window's are. */
  participants: ['People', 'Personnes'],
  addParticipant: ['Add someone', 'Ajouter une personne'],
  removeParticipant: [(name: string) => `Remove ${name}`, (name: string) => `Retirer ${name}`],
  link: ['Link', 'Lien'],
  linkHint: ['Paste a call’s link', 'Collez le lien d’un appel'],
  join: ['Join', 'Rejoindre'],
  editLink: ['Edit link', 'Modifier le lien'],
  repeat: ['Repeat', 'Répétition'],
  dontRepeat: ['Don’t repeat', 'Ne se répète pas'],
  /* When its people are reminded — Apple Calendar's and Outlook's words. */
  reminder: ['Reminder', 'Rappel'],
  reminderNone: ['None', 'Aucun'],
  reminderAtStart: ['At start', 'Au début'],
  reminderMinutesBefore: [(n: number) => `${n} minutes before`, (n: number) => `${n} minutes avant`],
  reminderHourBefore: ['1 hour before', '1 heure avant'],
  reminderDayBefore: ['1 day before', '1 jour avant'],
  reminderOnTheDay: ['On the day (9:00)', 'Le jour même (9:00)'],
  reminderDayBeforeMorning: ['1 day before (9:00)', '1 jour avant (9:00)'],
  notes: ['Add notes', 'Ajouter des notes'],
  /* The buttons. */
  add: ['Add event', 'Ajouter l’événement'],
  save: ['Save', 'Enregistrer'],
  delete: ['Delete event', 'Supprimer l’événement'],
  toAdd: ['⌘↵ to add', '⌘↵ pour ajouter'],
  toSave: ['⌘↵ to save', '⌘↵ pour enregistrer'],
  /* What a refusal says. */
  endBeforeStart: ['The end is before the start.', 'La fin est avant le début.'],
  badLink: ['A link starts with http:// or https://.', 'Un lien commence par http:// ou https://.'],
  couldntSave: ['Couldn’t save. Check your connection and try again.', 'Impossible d’enregistrer. Vérifiez votre connexion et réessayez.'],
  /* A repeat moves and goes with the event. */
  series: ['Changes apply to every repeat.', 'Les modifications s’appliquent à toutes les répétitions.'],
  /* Read-only, for who may not change it. */
  readOnly: ['You can’t change this event.', 'Vous ne pouvez pas modifier cet événement.'],
  gone: ['This event was deleted.', 'Cet événement a été supprimé.'],
  /* Undo's toast, and the right-click. */
  deleted: ['Event deleted', 'Événement supprimé'],
  /* For whoever cannot see the bar: its name and when. */
  on: [(title: string, when: string) => `${title}, ${when}`, (title: string, when: string) => `${title}, ${when}`],
})
