import type * as en from '../reports.js'
import type { Words } from '../../data/words.js'

export const REPORTS: Words<typeof en.REPORTS> = {
  people: 'Люди',
  overdue: 'Прострочено',
  upcoming: 'Незабаром',
  unassigned: 'Без виконавця',
  open: 'Відкрито',
  showOverdue: (name: string) => `Показати прострочене в ${name}`,
  assignedTo: (name: string) => `Виконавець: ${name}`,
  showEveryone: 'Показати всіх',
  noneOverdue: 'Нічого не прострочено.',
  noneOverdueBody: 'Тут з’являються відкриті завдання, строк яких минув.',
  noneUpcoming: 'Попереду немає строків.',
  noneUpcomingBody: 'Тут з’являються відкриті завдання зі строком від сьогодні, найближчі першими.',
  noneUnassigned: 'Кожне відкрите завдання має виконавця.',
  noneUnassignedBody: 'Тут з’являються відкриті завдання без виконавця.',
  noneForThem: (name: string) => `Тут немає завдань, де виконавець — ${name}.`,
  loadMore: 'Завантажити ще',
  onlyYours: 'Пораховано за проєктами, у яких ви берете участь.',
  openCount: (n: number) => `Відкрито: ${n}`,
  overdueCount: (n: number) => `Прострочено: ${n}`,
  loadFailed: 'Не вдалося завантажити ще. Перевірте з’єднання й спробуйте знову.',
}
