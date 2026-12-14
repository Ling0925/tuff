import type * as en from '../reports.js'
import type { Words } from '../../data/words.js'

export const REPORTS: Words<typeof en.REPORTS> = {
  people: 'Persone',
  overdue: 'In ritardo',
  upcoming: 'In arrivo',
  unassigned: 'Non assegnate',
  open: 'Aperte',
  showOverdue: (name: string) => `Mostra ciò che è in ritardo per ${name}`,
  assignedTo: (name: string) => `Assegnate a ${name}`,
  showEveryone: 'Mostra tutti',
  noneOverdue: 'Niente è in ritardo.',
  noneOverdueBody: 'Qui compaiono le attività aperte con la scadenza passata.',
  noneUpcoming: 'Nessuna scadenza in arrivo.',
  noneUpcomingBody: 'Qui compaiono le attività aperte in scadenza da oggi in poi, la più vicina per prima.',
  noneUnassigned: 'Ogni attività aperta ha un assegnatario.',
  noneUnassignedBody: 'Qui compaiono le attività aperte senza assegnatario.',
  noneForThem: (name: string) => `Niente qui è assegnato a ${name}.`,
  loadMore: 'Carica altro',
  onlyYours: 'Conteggio sui progetti di cui fai parte.',
  openCount: (n: number) => `${n} aperte`,
  overdueCount: (n: number) => `${n} in ritardo`,
  loadFailed: 'Impossibile caricare altro. Controlla la connessione e riprova.',
}
