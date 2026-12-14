import type * as en from '../reports.js'
import type { Words } from '../../data/words.js'

export const REPORTS: Words<typeof en.REPORTS> = {
  people: 'Personas',
  overdue: 'Vencidas',
  upcoming: 'Próximas',
  unassigned: 'Sin asignar',
  open: 'Abiertas',
  showOverdue: (name: string) => `Mostrar lo vencido de ${name}`,
  assignedTo: (name: string) => `Asignadas a ${name}`,
  showEveryone: 'Mostrar a todos',
  noneOverdue: 'No hay nada vencido.',
  noneOverdueBody: 'Aquí aparecen las tareas abiertas cuya fecha de vencimiento ya pasó.',
  noneUpcoming: 'No hay nada que venza más adelante.',
  noneUpcomingBody: 'Aquí aparecen las tareas abiertas que vencen hoy o después, la más cercana primero.',
  noneUnassigned: 'Todas las tareas abiertas tienen responsable.',
  noneUnassignedBody: 'Aquí aparecen las tareas abiertas sin responsable.',
  noneForThem: (name: string) => `Aquí no hay nada asignado a ${name}.`,
  loadMore: 'Cargar más',
  onlyYours: 'Contado en los proyectos en los que participas.',
  openCount: (n: number) => `${n} abiertas`,
  overdueCount: (n: number) => `${n} vencidas`,
  loadFailed: 'No se pudo cargar más. Revisa tu conexión e inténtalo de nuevo.',
}
