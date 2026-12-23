import type * as en from '../myTasks.js'
import type { Words } from '../../data/words.js'

export const MY_TASKS: Words<typeof en.MY_TASKS> = {
  assigned: '담당',
  created: '내가 만든 작업',
  subscribed: '팔로우 중',
  noneAssigned: '나에게 지정된 작업이 없어요',
  noneAssignedBody: '모든 프로젝트에서 내가 담당자로 지정된 작업이 여기에 표시돼요.',
  noneCreated: '내가 만든 작업이 없어요',
  noneCreatedBody: '모든 프로젝트에서 내가 만든 작업이 여기에 표시돼요.',
  noneSubscribed: '팔로우 중인 작업이 없어요',
  noneSubscribedBody: '내가 만들거나 댓글을 단 작업은 자동으로 팔로우되고, 여기에 표시돼요.',
  noActivity: '아직 활동이 없어요',
  noActivityBody: '내가 만들거나, 변경하거나, 완료하거나, 댓글을 단 작업이 최신순으로 여기에 표시돼요.',
  dueAll: '전체',
  dueToday: '오늘',
  dueWeek: '이번 주',
  dueMonth: '이번 달',
  noneToday: '오늘 마감인 작업이 없어요',
  noneWeek: '이번 주 마감인 작업이 없어요',
  noneMonth: '이번 달 마감인 작업이 없어요',
  noneDueBody: '마감일이 더 늦거나 없는 작업은 전체에 있어요.',
}
