import type * as en from '../reports.js'
import type { Words } from '../../data/words.js'

export const REPORTS: Words<typeof en.REPORTS> = {
  people: '사람',
  overdue: '기한 지남',
  upcoming: '예정',
  unassigned: '담당자 없음',
  open: '진행 중',
  showOverdue: (name: string) => `${name}님의 기한 지난 작업 보기`,
  assignedTo: (name: string) => `담당자: ${name}`,
  showEveryone: '모두 보기',
  noneOverdue: '기한이 지난 작업이 없습니다.',
  noneOverdueBody: '마감일이 지난 진행 중인 작업이 여기에 표시됩니다.',
  noneUpcoming: '다가오는 마감일이 없습니다.',
  noneUpcomingBody: '오늘 이후가 마감일인 진행 중인 작업이 가까운 순서로 여기에 표시됩니다.',
  noneUnassigned: '진행 중인 모든 작업에 담당자가 있습니다.',
  noneUnassignedBody: '담당자가 없는 진행 중인 작업이 여기에 표시됩니다.',
  noneForThem: (name: string) => `${name}님에게 지정된 작업이 없습니다.`,
  loadMore: '더 보기',
  onlyYours: '참여 중인 프로젝트를 기준으로 집계했습니다.',
  openCount: (n: number) => `진행 중 ${n}개`,
  overdueCount: (n: number) => `기한 지남 ${n}개`,
  loadFailed: '더 불러오지 못했습니다. 연결을 확인하고 다시 시도하세요.',
}
