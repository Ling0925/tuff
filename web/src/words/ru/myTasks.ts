import type * as en from '../myTasks.js'
import type { Words } from '../../data/words.js'

export const MY_TASKS: Words<typeof en.MY_TASKS> = {
  assigned: 'Мне',
  created: 'Созданные',
  subscribed: 'Подписки',
  noneAssigned: 'Вам не назначено задач',
  noneAssignedBody: 'Здесь появятся задачи, назначенные вам в любом проекте.',
  noneCreated: 'Вы ещё не создали задач',
  noneCreatedBody: 'Здесь появятся задачи, созданные вами в любом проекте.',
  noneSubscribed: 'Нет задач в подписках',
  noneSubscribedBody: 'Вы подписаны на задачи, которые создаёте или комментируете, и они появляются здесь.',
  noActivity: 'Активности пока нет',
  noActivityBody: 'Здесь появятся задачи, которые вы создаёте, меняете, выполняете или комментируете, — сначала новые.',
  dueAll: 'Все',
  dueToday: 'Сегодня',
  dueWeek: 'Эта неделя',
  dueMonth: 'Этот месяц',
  noneToday: 'Нет задач со сроком на сегодня',
  noneWeek: 'Нет задач со сроком на эту неделю',
  noneMonth: 'Нет задач со сроком на этот месяц',
  noneDueBody: 'Задачи с более поздним сроком или без срока — в «Все».',
}
