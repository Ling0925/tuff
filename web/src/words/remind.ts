import { say } from '../data/words.js'

/**
 * Remind me, on a task — `ui/RemindMe.tsx`.
 * As Todoist, Asana and Gmail's snooze say it: *Rappel*, *Plus tard dans
 * la journée*, *Semaine prochaine*, *Choisir une date et une heure*.
 */
export const REMIND = say({
  reminder: ['Reminder', 'Rappel', 'Lembrete'],
  remindMe: ['Remind me', 'Me rappeler', 'Lembrar-me'],
  /* "Reminder: Tomorrow, 9:00" — on the bar's bell and at the head of its menu. */
  reminderSet: [(when: string) => `Reminder: ${when}`, (when: string) => `Rappel\u202f: ${when}`, (when: string) => `Lembrete: ${when}`],
  noReminder: ['No reminder set', 'Aucun rappel', 'Nenhum lembrete definido'],
  remindMeAbout: [
    (title: string) => `Remind me about ${title}`,
    (title: string) => `Me rappeler ${title}`,
    (title: string) => `Lembrar-me de ${title}`,
  ],
  laterToday: ['Later today', 'Plus tard dans la journée', 'Mais tarde hoje'],
  tomorrow: ['Tomorrow', 'Demain', 'Amanhã'],
  nextWeek: ['Next week', 'Semaine prochaine', 'Próxima semana'],
  pick: ['Pick a date and time', 'Choisir une date et une heure', 'Escolher data e hora'],
  date: ['Date', 'Date', 'Data'],
  time: ['Time', 'Heure', 'Hora'],
  set: ['Set reminder', 'Définir le rappel', 'Definir lembrete'],
  remove: ['Remove reminder', 'Supprimer le rappel', 'Remover lembrete'],
  today: ['Today', 'Aujourd’hui', 'Hoje'],
  /* "Tomorrow, 9:00", "Demain, 9:00". */
  dayAt: [
    (day: string, time: string) => `${day}, ${time}`,
    (day: string, time: string) => `${day}, ${time}`,
    (day: string, time: string) => `${day}, ${time}`,
  ],
  past: ['That time has passed.', 'Cette heure est déjà passée.', 'Esse horário já passou.'],
  couldNotSet: [
    'Couldn’t set the reminder. Try again.',
    'Impossible de définir le rappel. Réessayez.',
    'Não foi possível definir o lembrete. Tente novamente.',
  ],
})
