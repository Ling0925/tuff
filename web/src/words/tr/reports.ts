import type * as en from '../reports.js'
import type { Words } from '../../data/words.js'

export const REPORTS: Words<typeof en.REPORTS> = {
  people: 'Kişiler',
  overdue: 'Gecikmiş',
  upcoming: 'Yaklaşan',
  unassigned: 'Atanmamış',
  open: 'Açık',
  showOverdue: (name: string) => `${name} için gecikenleri göster`,
  assignedTo: (name: string) => `Atanan: ${name}`,
  showEveryone: 'Herkesi göster',
  noneOverdue: 'Geciken bir şey yok.',
  noneOverdueBody: 'Son tarihi geçmiş açık görevler burada görünür.',
  noneUpcoming: 'Yaklaşan son tarih yok.',
  noneUpcomingBody: 'Son tarihi bugün veya sonrası olan açık görevler burada görünür, en yakını önce.',
  noneUnassigned: 'Her açık görevin bir atananı var.',
  noneUnassignedBody: 'Kimseye atanmamış açık görevler burada görünür.',
  noneForThem: (name: string) => `Burada ${name} kişisine atanmış bir şey yok.`,
  loadMore: 'Daha fazla yükle',
  onlyYours: 'Dahil olduğunuz projelere göre sayıldı.',
  openCount: (n: number) => `${n} açık`,
  overdueCount: (n: number) => `${n} gecikmiş`,
  loadFailed: 'Daha fazlası yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.',
}
