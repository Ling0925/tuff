import { say } from '../data/words.js'

/** An event's window, and an event on the calendar — `ui/EventWindow.tsx`,
    French from Google Agenda's and Outlook's. */
export const EVENTS = say({
  /* The window's head, and its two tabs when days were drawn. */
  newEvent: ['New event', 'Nouvel événement', 'Novo evento'],
  event: ['Event', 'Événement', 'Evento'],
  task: ['Task', 'Tâche', 'Tarefa'],
  /* The title, before anything is typed. */
  name: ['Type the name of the event…', 'Saisissez le nom de l’événement…', 'Digite o nome do evento…'],
  /* Its facts. */
  starts: ['Starts', 'Début', 'Início'],
  ends: ['Ends', 'Fin', 'Fim'],
  allDay: ['All day', 'Toute la journée', 'Dia inteiro'],
  timeZone: ['Time zone', 'Fuseau horaire', 'Fuso horário'],
  startTime: ['Start time', 'Heure de début', 'Hora de início'],
  endTime: ['End time', 'Heure de fin', 'Hora de término'],
  startDate: ['Start date', 'Date de début', 'Data de início'],
  endDate: ['End date', 'Date de fin', 'Data de término'],
  /* Who it is for: the window's line is short, as the task window's are. */
  participants: ['People', 'Personnes', 'Pessoas'],
  addParticipant: ['Add someone', 'Ajouter une personne', 'Adicionar alguém'],
  removeParticipant: [(name: string) => `Remove ${name}`, (name: string) => `Retirer ${name}`, (name: string) => `Remover ${name}`],
  link: ['Link', 'Lien', 'Link'],
  linkHint: ['Paste a call’s link', 'Collez le lien d’un appel', 'Cole o link de uma chamada'],
  join: ['Join', 'Rejoindre', 'Participar'],
  editLink: ['Edit link', 'Modifier le lien', 'Editar link'],
  repeat: ['Repeat', 'Répétition', 'Repetição'],
  dontRepeat: ['Don’t repeat', 'Ne se répète pas', 'Não se repete'],
  /* When its people are reminded — Apple Calendar's and Outlook's words. */
  reminder: ['Reminder', 'Rappel', 'Lembrete'],
  reminderNone: ['None', 'Aucun', 'Nenhum'],
  reminderAtStart: ['At start', 'Au début', 'No início'],
  reminderMinutesBefore: [(n: number) => `${n} minutes before`, (n: number) => `${n} minutes avant`, (n: number) => `${n} minutos antes`],
  reminderHourBefore: ['1 hour before', '1 heure avant', '1 hora antes'],
  reminderDayBefore: ['1 day before', '1 jour avant', '1 dia antes'],
  reminderOnTheDay: ['On the day (9:00)', 'Le jour même (9:00)', 'No dia (9:00)'],
  reminderDayBeforeMorning: ['1 day before (9:00)', '1 jour avant (9:00)', '1 dia antes (9:00)'],
  notes: ['Add notes', 'Ajouter des notes', 'Adicionar notas'],
  /* The buttons. */
  add: ['Add event', 'Ajouter l’événement', 'Adicionar evento'],
  save: ['Save', 'Enregistrer', 'Salvar'],
  delete: ['Delete event', 'Supprimer l’événement', 'Excluir evento'],
  toAdd: ['⌘↵ to add', '⌘↵ pour ajouter', '⌘↵ para adicionar'],
  toSave: ['⌘↵ to save', '⌘↵ pour enregistrer', '⌘↵ para salvar'],
  /* What a refusal says. */
  endBeforeStart: ['The end is before the start.', 'La fin est avant le début.', 'O fim é antes do início.'],
  badLink: [
    'A link starts with http:// or https://.',
    'Un lien commence par http:// ou https://.',
    'Um link começa com http:// ou https://.',
  ],
  couldntSave: [
    'Couldn’t save. Check your connection and try again.',
    'Impossible d’enregistrer. Vérifiez votre connexion et réessayez.',
    'Não foi possível salvar. Verifique sua conexão e tente novamente.',
  ],
  /* A repeat moves and goes with the event. */
  series: [
    'Changes apply to every repeat.',
    'Les modifications s’appliquent à toutes les répétitions.',
    'As alterações valem para todas as repetições.',
  ],
  /* Read-only, for who may not change it. */
  readOnly: ['You can’t change this event.', 'Vous ne pouvez pas modifier cet événement.', 'Você não pode alterar este evento.'],
  gone: ['This event was deleted.', 'Cet événement a été supprimé.', 'Este evento foi excluído.'],
  /* Undo's toast, and the right-click. */
  deleted: ['Event deleted', 'Événement supprimé', 'Evento excluído'],
  /* For whoever cannot see the bar: its name and when. */
  on: [
    (title: string, when: string) => `${title}, ${when}`,
    (title: string, when: string) => `${title}, ${when}`,
    (title: string, when: string) => `${title}, ${when}`,
  ],
})
