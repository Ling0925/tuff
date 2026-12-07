import { say, todoPt } from '../data/words.js'

/** An event's window, and an event on the calendar — `ui/EventWindow.tsx`,
    French from Google Agenda's and Outlook's. */
export const EVENTS = say({
  /* The window's head, and its two tabs when days were drawn. */
  newEvent: ['New event', 'Nouvel événement', todoPt('New event')],
  event: ['Event', 'Événement', todoPt('Event')],
  task: ['Task', 'Tâche', todoPt('Task')],
  /* The title, before anything is typed. */
  name: ['Type the name of the event…', 'Saisissez le nom de l’événement…', todoPt('Type the name of the event…')],
  /* Its facts. */
  starts: ['Starts', 'Début', todoPt('Starts')],
  ends: ['Ends', 'Fin', todoPt('Ends')],
  allDay: ['All day', 'Toute la journée', todoPt('All day')],
  timeZone: ['Time zone', 'Fuseau horaire', todoPt('Time zone')],
  startTime: ['Start time', 'Heure de début', todoPt('Start time')],
  endTime: ['End time', 'Heure de fin', todoPt('End time')],
  startDate: ['Start date', 'Date de début', todoPt('Start date')],
  endDate: ['End date', 'Date de fin', todoPt('End date')],
  /* Who it is for: the window's line is short, as the task window's are. */
  participants: ['People', 'Personnes', todoPt('People')],
  addParticipant: ['Add someone', 'Ajouter une personne', todoPt('Add someone')],
  removeParticipant: [(name: string) => `Remove ${name}`, (name: string) => `Retirer ${name}`, todoPt((name: string) => `Remove ${name}`)],
  link: ['Link', 'Lien', todoPt('Link')],
  linkHint: ['Paste a call’s link', 'Collez le lien d’un appel', todoPt('Paste a call’s link')],
  join: ['Join', 'Rejoindre', todoPt('Join')],
  editLink: ['Edit link', 'Modifier le lien', todoPt('Edit link')],
  repeat: ['Repeat', 'Répétition', todoPt('Repeat')],
  dontRepeat: ['Don’t repeat', 'Ne se répète pas', todoPt('Don’t repeat')],
  /* When its people are reminded — Apple Calendar's and Outlook's words. */
  reminder: ['Reminder', 'Rappel', todoPt('Reminder')],
  reminderNone: ['None', 'Aucun', todoPt('None')],
  reminderAtStart: ['At start', 'Au début', todoPt('At start')],
  reminderMinutesBefore: [
    (n: number) => `${n} minutes before`,
    (n: number) => `${n} minutes avant`,
    todoPt((n: number) => `${n} minutes before`),
  ],
  reminderHourBefore: ['1 hour before', '1 heure avant', todoPt('1 hour before')],
  reminderDayBefore: ['1 day before', '1 jour avant', todoPt('1 day before')],
  reminderOnTheDay: ['On the day (9:00)', 'Le jour même (9:00)', todoPt('On the day (9:00)')],
  reminderDayBeforeMorning: ['1 day before (9:00)', '1 jour avant (9:00)', todoPt('1 day before (9:00)')],
  notes: ['Add notes', 'Ajouter des notes', todoPt('Add notes')],
  /* The buttons. */
  add: ['Add event', 'Ajouter l’événement', todoPt('Add event')],
  save: ['Save', 'Enregistrer', todoPt('Save')],
  delete: ['Delete event', 'Supprimer l’événement', todoPt('Delete event')],
  toAdd: ['⌘↵ to add', '⌘↵ pour ajouter', todoPt('⌘↵ to add')],
  toSave: ['⌘↵ to save', '⌘↵ pour enregistrer', todoPt('⌘↵ to save')],
  /* What a refusal says. */
  endBeforeStart: ['The end is before the start.', 'La fin est avant le début.', todoPt('The end is before the start.')],
  badLink: [
    'A link starts with http:// or https://.',
    'Un lien commence par http:// ou https://.',
    todoPt('A link starts with http:// or https://.'),
  ],
  couldntSave: [
    'Couldn’t save. Check your connection and try again.',
    'Impossible d’enregistrer. Vérifiez votre connexion et réessayez.',
    todoPt('Couldn’t save. Check your connection and try again.'),
  ],
  /* A repeat moves and goes with the event. */
  series: [
    'Changes apply to every repeat.',
    'Les modifications s’appliquent à toutes les répétitions.',
    todoPt('Changes apply to every repeat.'),
  ],
  /* Read-only, for who may not change it. */
  readOnly: ['You can’t change this event.', 'Vous ne pouvez pas modifier cet événement.', todoPt('You can’t change this event.')],
  gone: ['This event was deleted.', 'Cet événement a été supprimé.', todoPt('This event was deleted.')],
  /* Undo's toast, and the right-click. */
  deleted: ['Event deleted', 'Événement supprimé', todoPt('Event deleted')],
  /* For whoever cannot see the bar: its name and when. */
  on: [
    (title: string, when: string) => `${title}, ${when}`,
    (title: string, when: string) => `${title}, ${when}`,
    todoPt((title: string, when: string) => `${title}, ${when}`),
  ],
})
