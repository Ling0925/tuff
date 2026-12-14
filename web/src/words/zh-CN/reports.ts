import type * as en from '../reports.js'
import type { Words } from '../../data/words.js'

export const REPORTS: Words<typeof en.REPORTS> = {
  people: '成员',
  overdue: '已逾期',
  upcoming: '即将到期',
  unassigned: '未分配',
  open: '进行中',
  showOverdue: (name: string) => `查看 ${name} 已逾期的任务`,
  assignedTo: (name: string) => `负责人：${name}`,
  showEveryone: '显示所有人',
  noneOverdue: '没有逾期的任务。',
  noneOverdueBody: '已过截止日期的未完成任务会显示在这里。',
  noneUpcoming: '近期没有截止的任务。',
  noneUpcomingBody: '截止日期在今天或之后的未完成任务会显示在这里，最近的排在前面。',
  noneUnassigned: '每个未完成的任务都有负责人。',
  noneUnassignedBody: '没有负责人的未完成任务会显示在这里。',
  noneForThem: (name: string) => `这里没有分配给 ${name} 的任务。`,
  loadMore: '加载更多',
  onlyYours: '仅统计你参与的项目。',
  openCount: (n: number) => `进行中 ${n} 个`,
  overdueCount: (n: number) => `已逾期 ${n} 个`,
  loadFailed: '无法加载更多。请检查网络连接后重试。',
}
