import { one, say } from '../data/words.js'

/**
 * Reports — `ui/Reports.tsx`, `ui/reports/`. The
 * screen's name is `PLACES.reports`, the same word its row in the column
 * says.
 */
export const REPORTS = say('reports', 'REPORTS', {
  /* The five numbers at the top, and the line under each. */
  open: 'Open',
  inProjects: (n: number) => (one(n) ? 'In 1 project' : `In ${n} projects`),
  overdue: 'Overdue',
  oldest: (days: number) => (one(days) ? 'Oldest is 1 day late' : `Oldest is ${days} days late`),
  noneLate: 'Nothing late',
  dueThisWeek: 'Due this week',
  unassignedOf: (n: number) => `${n} unassigned`,
  unassigned: 'Unassigned',
  withDate: (n: number) => (one(n) ? '1 has a due date' : `${n} have a due date`),
  doneWeek: 'Done in 7 days',
  weekBefore: (n: number) => `${n} the week before`,

  /* Workload: one bar a person, split by when their work is due. */
  workload: 'Workload',
  partOverdue: 'Overdue',
  partWeek: 'This week',
  partLater: 'Later',
  partUndated: 'No due date',
  /* A segment, said to a screen reader and in its tooltip. */
  partOf: (name: string, part: string, n: number) => `${name}: ${part}, ${n}`,
  /* The total at the end of a person's bar, to a screen reader. */
  openCount: (n: number) => `${n} open`,
  showAll: (n: number) => `Show all ${n}`,
  showFewer: 'Show fewer',

  /* Done and added, eight weeks. */
  weeks: 'Done and added',
  weeksNote: 'Tasks a week, last 8 weeks',
  done: 'Done',
  added: 'Added',
  weekOf: (from: string, to: string) => `${from} – ${to}`,

  /* Projects. */
  projects: 'Projects',
  doneOf: (done: number, total: number) => `${done} of ${total}`,
  late: (n: number) => `${n} late`,
  progressOf: (name: string, done: number, total: number, late: number) =>
    `${name}: ${done} of ${total} done${late ? `, ${late} late` : ''}`,

  /* The next two weeks' deadlines. */
  next: 'Next two weeks',
  allUpcoming: 'All upcoming',
  other: 'Other',
  today: 'Today',
  more: (n: number) => `+${n}`,
  dueOn: (n: number, day: string) => (one(n) ? `${day}: 1 due` : `${day}: ${n} due`),
  noDeadlines: 'Nothing is due in the next two weeks.',

  /* The table each chart reads as to a screen reader. */
  person: 'Person',
  week: 'Week',
  day: 'Day',
  project: 'Project',
  task: 'Task',

  /* The list a press opened, under the numbers: its name. */
  listOpen: 'Open tasks',
  listOverdue: 'Overdue',
  listWeek: 'Due this week',
  listLater: 'Due later',
  listUndated: 'No due date',
  listUpcoming: 'Upcoming',
  listUnassigned: 'Unassigned',
  listDone: 'Done in the last 7 days',
  close: 'Back to Reports',
  /* A list narrowed to one person or to nobody, and the way back to everyone. */
  assignedTo: (name: string) => `Assigned to ${name}`,
  nobody: 'Unassigned',
  showEveryone: 'Show everyone',
  /* What each list says when it is empty. */
  noneOpen: 'Nothing is open.',
  noneOverdue: 'Nothing is overdue.',
  noneWeek: 'Nothing is due this week.',
  noneLater: 'Nothing is due after this week.',
  noneUndated: 'Every open task has a due date.',
  noneUpcoming: 'Nothing is due ahead.',
  noneUnassigned: 'Every open task has someone on it.',
  noneDone: 'Nothing was done in the last 7 days.',
  noneForThem: (name: string) => `Nothing here is assigned to ${name}.`,
  loadMore: 'Load more',
  /* Under the title, for someone who may not see every project: the
     numbers are a slice, and a colleague at 0 may be busy elsewhere. */
  onlyYours: "Counted across the projects you're on.",
  loadFailed: "Couldn't load more. Check your connection and try again.",
})
