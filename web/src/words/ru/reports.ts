import type * as en from '../reports.js'
import type { Words } from '../../data/words.js'

export const REPORTS: Words<typeof en.REPORTS> = {
  people: 'Люди',
  overdue: 'Просрочено',
  upcoming: 'Скоро',
  unassigned: 'Без исполнителя',
  open: 'Открыто',
  showOverdue: (name: string) => `Показать просроченное у ${name}`,
  assignedTo: (name: string) => `Исполнитель: ${name}`,
  showEveryone: 'Показать всех',
  noneOverdue: 'Ничего не просрочено.',
  noneOverdueBody: 'Здесь появляются открытые задачи, срок которых прошёл.',
  noneUpcoming: 'Впереди нет сроков.',
  noneUpcomingBody: 'Здесь появляются открытые задачи со сроком с сегодняшнего дня, ближайшие первыми.',
  noneUnassigned: 'У каждой открытой задачи есть исполнитель.',
  noneUnassignedBody: 'Здесь появляются открытые задачи без исполнителя.',
  noneForThem: (name: string) => `Здесь нет задач, где исполнитель — ${name}.`,
  loadMore: 'Загрузить ещё',
  onlyYours: 'Посчитано по проектам, в которых вы участвуете.',
  openCount: (n: number) => `Открыто: ${n}`,
  overdueCount: (n: number) => `Просрочено: ${n}`,
  loadFailed: 'Не удалось загрузить ещё. Проверьте подключение и попробуйте снова.',
}
