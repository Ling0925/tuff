import type * as en from '../reports.js'
import type { Words } from '../../data/words.js'

export const REPORTS: Words<typeof en.REPORTS> = {
  people: 'Pessoas',
  overdue: 'Atrasadas',
  upcoming: 'Próximas',
  unassigned: 'Sem responsável',
  open: 'Abertas',
  showOverdue: (name: string) => `Mostrar o que está atrasado para ${name}`,
  assignedTo: (name: string) => `Atribuídas a ${name}`,
  showEveryone: 'Mostrar todos',
  noneOverdue: 'Nada está atrasado.',
  noneOverdueBody: 'Tarefas abertas com o prazo vencido aparecem aqui.',
  noneUpcoming: 'Nenhum prazo pela frente.',
  noneUpcomingBody: 'Tarefas abertas com prazo a partir de hoje aparecem aqui, a mais próxima primeiro.',
  noneUnassigned: 'Toda tarefa aberta tem um responsável.',
  noneUnassignedBody: 'Tarefas abertas sem responsável aparecem aqui.',
  noneForThem: (name: string) => `Nada aqui está atribuído a ${name}.`,
  loadMore: 'Carregar mais',
  onlyYours: 'Contado nos projetos de que você participa.',
  openCount: (n: number) => `${n} abertas`,
  overdueCount: (n: number) => `${n} atrasadas`,
  loadFailed: 'Não foi possível carregar mais. Verifique sua conexão e tente de novo.',
}
