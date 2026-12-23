import type * as en from '../myTasks.js'
import type { Words } from '../../data/words.js'

export const MY_TASKS: Words<typeof en.MY_TASKS> = {
  assigned: '担当',
  created: '作成',
  subscribed: 'フォロー中',
  noneAssigned: '割り当てられたタスクはありません',
  noneAssignedBody: 'どのプロジェクトでも、あなたに割り当てられたタスクがここに表示されます。',
  noneCreated: '作成したタスクはありません',
  noneCreatedBody: 'どのプロジェクトでも、あなたが作成したタスクがここに表示されます。',
  noneSubscribed: 'フォロー中のタスクはありません',
  noneSubscribedBody: '作成したタスクやコメントしたタスクは自動でフォローされ、ここに表示されます。',
  noActivity: 'アクティビティはまだありません',
  noActivityBody: 'あなたが作成、変更、完了、コメントしたタスクが新しい順にここに表示されます。',
  dueAll: 'すべて',
  dueToday: '今日',
  dueWeek: '今週',
  dueMonth: '今月',
  noneToday: '今日が期限のタスクはありません',
  noneWeek: '今週が期限のタスクはありません',
  noneMonth: '今月が期限のタスクはありません',
  noneDueBody: '期限がもっと先のタスクや期限のないタスクは「すべて」にあります。',
}
