import { say } from '../data/words.js'

/**
 * Reports — `ui/Reports.tsx`. The screen's name is
 * `PLACES.reports`, the same word its row in the column says.
 */
export const REPORTS = say('reports', 'REPORTS', {
  /* The four lenses, in the order the control draws them. */
  people: 'People',
  overdue: 'Overdue',
  upcoming: 'Upcoming',
  unassigned: 'Unassigned',
  /* The people lens's two numbers, over their columns. */
  open: 'Open',
  /* What a press on a person's overdue number opens, said to a screen reader. */
  showOverdue: (name: string) => `Show what is overdue for ${name}`,
  /* A list narrowed to one person, and the way back to everyone. */
  assignedTo: (name: string) => `Assigned to ${name}`,
  showEveryone: 'Show everyone',
  noneOverdue: 'Nothing is overdue.',
  noneOverdueBody: 'Open tasks whose due date has passed show up here.',
  noneUpcoming: 'Nothing is due ahead.',
  noneUpcomingBody: 'Open tasks due today or later show up here, the nearest first.',
  noneUnassigned: 'Every open task has someone on it.',
  noneUnassignedBody: 'Open tasks nobody is assigned to show up here.',
  noneForThem: (name: string) => `Nothing here is assigned to ${name}.`,
  loadMore: 'Load more',
  /* Under the lenses, for someone who may not see every project: the
     numbers are a slice, and a colleague at 0 may be busy elsewhere. */
  onlyYours: "Counted across the projects you're on.",
  /* The two counts as a screen reader says them. */
  openCount: (n: number) => `${n} open`,
  overdueCount: (n: number) => `${n} overdue`,
  loadFailed: "Couldn't load more. Check your connection and try again.",
})
