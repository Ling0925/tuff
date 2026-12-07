import { say } from '../data/words.js'

/** A project's time log — `ui/TimeLog.tsx`. */
export const TIME_LOG = say({
  /* The door, in the Hours section of the project's settings. */
  open: ['Open time log', 'Ouvrir le journal de temps', 'Abrir registro de tempo'],
  /* The page's title: where it is under, and what it is. */
  back: ['Settings', 'Paramètres', 'Configurações'],
  title: ['Time log', 'Journal de temps', 'Registro de tempo'],
  when: ['Dates', 'Dates', 'Datas'],
  thisWeek: ['This week', 'Cette semaine', 'Esta semana'],
  lastWeek: ['Last week', 'La semaine dernière', 'Semana passada'],
  thisMonth: ['This month', 'Ce mois-ci', 'Este mês'],
  lastMonth: ['Last month', 'Le mois dernier', 'Mês passado'],
  custom: ['Custom', 'Personnalisé', 'Personalizado'],
  from: ['From', 'Du', 'De'],
  to: ['To', 'Au', 'Até'],
  total: ['Total', 'Total', 'Total'],
  people: ['People', 'Personnes', 'Pessoas'],
  everyone: ['Everyone', 'Tout le monde', 'Todos'],
  noTask: ['No task', 'Aucune tâche', 'Nenhuma tarefa'],
  deletedTask: ['Deleted task', 'Tâche supprimée', 'Tarefa excluída'],
  someone: ['Someone', 'Quelqu’un', 'Alguém'],
  nothing: ['No time logged in these dates.', 'Aucun temps saisi sur ces dates.', 'Nenhum tempo registrado nessas datas.'],
  nothingTheirs: [
    (name: string) => `${name} logged no time in these dates.`,
    (name: string) => `${name} n’a saisi aucun temps sur ces dates.`,
    (name: string) => `${name} não registrou tempo nessas datas.`,
  ],
  more: ['Show more', 'Afficher plus', 'Mostrar mais'],
  couldNotLoad: [
    'Couldn’t load the time log. Try again.',
    'Impossible de charger le journal de temps. Réessayez.',
    'Não foi possível carregar o registro de tempo. Tente novamente.',
  ],
  /* For whoever cannot see the row: whose sum it is, and that it narrows. */
  onlyTheirs: [
    (name: string) => `Show only ${name}’s time`,
    (name: string) => `Afficher uniquement le temps de ${name}`,
    (name: string) => `Mostrar só o tempo de ${name}`,
  ],
})
