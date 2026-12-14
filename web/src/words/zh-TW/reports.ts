import type * as en from '../reports.js'
import type { Words } from '../../data/words.js'

export const REPORTS: Words<typeof en.REPORTS> = {
  people: '成員',
  overdue: '已逾期',
  upcoming: '即將到期',
  unassigned: '未指派',
  open: '進行中',
  showOverdue: (name: string) => `查看 ${name} 已逾期的任務`,
  assignedTo: (name: string) => `負責人：${name}`,
  showEveryone: '顯示所有人',
  noneOverdue: '沒有逾期的任務。',
  noneOverdueBody: '已過截止日期的未完成任務會顯示在這裡。',
  noneUpcoming: '近期沒有截止的任務。',
  noneUpcomingBody: '截止日期在今天或之後的未完成任務會顯示在這裡，最近的排在前面。',
  noneUnassigned: '每個未完成的任務都有負責人。',
  noneUnassignedBody: '沒有負責人的未完成任務會顯示在這裡。',
  noneForThem: (name: string) => `這裡沒有指派給 ${name} 的任務。`,
  loadMore: '載入更多',
  onlyYours: '僅統計你參與的專案。',
  openCount: (n: number) => `進行中 ${n} 個`,
  overdueCount: (n: number) => `已逾期 ${n} 個`,
  loadFailed: '無法載入更多。請檢查網路連線後再試一次。',
}
