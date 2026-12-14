import type * as en from '../reports.js'
import type { Words } from '../../data/words.js'

export const REPORTS: Words<typeof en.REPORTS> = {
  people: 'Մարդիկ',
  overdue: 'Ժամկետանց',
  upcoming: 'Մոտակա',
  unassigned: 'Առանց պատասխանատուի',
  open: 'Բաց',
  showOverdue: (name: string) => `Ցույց տալ ${name}-ի ժամկետանցները`,
  assignedTo: (name: string) => `Պատասխանատու՝ ${name}`,
  showEveryone: 'Ցույց տալ բոլորին',
  noneOverdue: 'Ժամկետանց ոչինչ չկա։',
  noneOverdueBody: 'Այստեղ երևում են բաց առաջադրանքները, որոնց ժամկետն անցել է։',
  noneUpcoming: 'Մոտակա ժամկետներ չկան։',
  noneUpcomingBody: 'Այստեղ երևում են այսօրվանից սկսած ժամկետով բաց առաջադրանքները՝ մոտակաները առաջինը։',
  noneUnassigned: 'Յուրաքանչյուր բաց առաջադրանք ունի պատասխանատու։',
  noneUnassignedBody: 'Այստեղ երևում են առանց պատասխանատուի բաց առաջադրանքները։',
  noneForThem: (name: string) => `Այստեղ ${name}-ին նշանակված ոչինչ չկա։`,
  loadMore: 'Բեռնել ավելին',
  onlyYours: 'Հաշվված է այն նախագծերով, որոնց մասնակցում եք։',
  openCount: (n: number) => `Բաց՝ ${n}`,
  overdueCount: (n: number) => `Ժամկետանց՝ ${n}`,
  loadFailed: 'Չհաջողվեց բեռնել ավելին։ Ստուգեք կապը և նորից փորձեք։',
}
