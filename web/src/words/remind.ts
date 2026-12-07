import { say, todoPt } from '../data/words.js'

/**
 * Remind me, on a task — `ui/RemindMe.tsx`.
 * As Todoist, Asana and Gmail's snooze say it: *Rappel*, *Plus tard dans
 * la journée*, *Semaine prochaine*, *Choisir une date et une heure*.
 */
export const REMIND = say({
  reminder: ['Reminder', 'Rappel', todoPt('Reminder')],
  remindMe: ['Remind me', 'Me rappeler', todoPt('Remind me')],
  /* "Reminder: Tomorrow, 9:00" — on the bar's bell and at the head of its menu. */
  reminderSet: [
    (when: string) => `Reminder: ${when}`,
    (when: string) => `Rappel\u202f: ${when}`,
    todoPt((when: string) => `Reminder: ${when}`),
  ],
  noReminder: ['No reminder set', 'Aucun rappel', todoPt('No reminder set')],
  remindMeAbout: [
    (title: string) => `Remind me about ${title}`,
    (title: string) => `Me rappeler ${title}`,
    todoPt((title: string) => `Remind me about ${title}`),
  ],
  laterToday: ['Later today', 'Plus tard dans la journée', todoPt('Later today')],
  tomorrow: ['Tomorrow', 'Demain', todoPt('Tomorrow')],
  nextWeek: ['Next week', 'Semaine prochaine', todoPt('Next week')],
  pick: ['Pick a date and time', 'Choisir une date et une heure', todoPt('Pick a date and time')],
  date: ['Date', 'Date', todoPt('Date')],
  time: ['Time', 'Heure', todoPt('Time')],
  set: ['Set reminder', 'Définir le rappel', todoPt('Set reminder')],
  remove: ['Remove reminder', 'Supprimer le rappel', todoPt('Remove reminder')],
  today: ['Today', 'Aujourd’hui', todoPt('Today')],
  /* "Tomorrow, 9:00", "Demain, 9:00". */
  dayAt: [
    (day: string, time: string) => `${day}, ${time}`,
    (day: string, time: string) => `${day}, ${time}`,
    todoPt((day: string, time: string) => `${day}, ${time}`),
  ],
  past: ['That time has passed.', 'Cette heure est déjà passée.', todoPt('That time has passed.')],
  couldNotSet: [
    'Couldn’t set the reminder. Try again.',
    'Impossible de définir le rappel. Réessayez.',
    todoPt('Couldn’t set the reminder. Try again.'),
  ],
})
