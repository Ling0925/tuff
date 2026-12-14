import type * as en from '../reports.js'
import type { Words } from '../../data/words.js'

export const REPORTS: Words<typeof en.REPORTS> = {
  people: 'Personnes',
  overdue: 'En retard',
  upcoming: 'À venir',
  unassigned: 'Non attribuées',
  open: 'Ouvertes',
  showOverdue: (name: string) => `Afficher ce qui est en retard pour ${name}`,
  assignedTo: (name: string) => `Attribuées à ${name}`,
  showEveryone: 'Afficher tout le monde',
  noneOverdue: 'Rien n’est en retard.',
  noneOverdueBody: 'Les tâches ouvertes dont l’échéance est passée apparaissent ici.',
  noneUpcoming: 'Rien n’arrive à échéance.',
  noneUpcomingBody: 'Les tâches ouvertes dont l’échéance est aujourd’hui ou plus tard apparaissent ici, la plus proche en premier.',
  noneUnassigned: 'Chaque tâche ouverte a un responsable.',
  noneUnassignedBody: 'Les tâches ouvertes sans responsable apparaissent ici.',
  noneForThem: (name: string) => `Rien ici n’est attribué à ${name}.`,
  loadMore: 'Afficher plus',
  onlyYours: 'Compté sur les projets dont vous faites partie.',
  openCount: (n: number) => `${n} ouvertes`,
  overdueCount: (n: number) => `${n} en retard`,
  loadFailed: 'Impossible d’afficher plus. Vérifiez votre connexion et réessayez.',
}
