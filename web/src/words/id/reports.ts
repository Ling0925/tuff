import type * as en from '../reports.js'
import type { Words } from '../../data/words.js'

export const REPORTS: Words<typeof en.REPORTS> = {
  people: 'Orang',
  overdue: 'Terlambat',
  upcoming: 'Mendatang',
  unassigned: 'Belum ditugaskan',
  open: 'Terbuka',
  showOverdue: (name: string) => `Tampilkan yang terlambat untuk ${name}`,
  assignedTo: (name: string) => `Ditugaskan ke ${name}`,
  showEveryone: 'Tampilkan semua orang',
  noneOverdue: 'Tidak ada yang terlambat.',
  noneOverdueBody: 'Tugas terbuka yang tenggatnya sudah lewat muncul di sini.',
  noneUpcoming: 'Tidak ada tenggat mendatang.',
  noneUpcomingBody: 'Tugas terbuka dengan tenggat hari ini atau setelahnya muncul di sini, yang terdekat lebih dulu.',
  noneUnassigned: 'Setiap tugas terbuka sudah ada penerimanya.',
  noneUnassignedBody: 'Tugas terbuka yang belum ditugaskan ke siapa pun muncul di sini.',
  noneForThem: (name: string) => `Tidak ada yang ditugaskan ke ${name} di sini.`,
  loadMore: 'Muat lainnya',
  onlyYours: 'Dihitung dari proyek yang Anda ikuti.',
  openCount: (n: number) => `${n} terbuka`,
  overdueCount: (n: number) => `${n} terlambat`,
  loadFailed: 'Tidak dapat memuat lainnya. Periksa koneksi Anda lalu coba lagi.',
}
