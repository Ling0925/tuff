/**
 * Where a task starts when neither the screen nor the request says.
 *
 * A list is a status, and Backlog and Todo are both unfinished — order and
 * names cannot tell them apart, because both are the project's to change.
 * The `open` mark can: it is the ring a project starts on **Todo**, and the
 * mark the rest of the product already reads as the open place finished
 * work goes back to.
 */
export type ListPlacement = {
  id: string
  icon: string
  finishes: boolean
  /** The project's triage. */
  intake?: boolean
}

/**
 * The ordinary open list: the first unfinished one marked `open` outside
 * Triage, else the first unfinished one outside Triage at all.
 */
export function openTaskList<T extends ListPlacement>(lists: readonly T[]): T | undefined {
  return lists.find((l) => !l.intake && !l.finishes && l.icon === 'open') ?? lists.find((l) => !l.intake && !l.finishes)
}

/**
 * Where a new task goes with no list named.
 *
 * Todo rather than Backlog in a project that still has the starting lists.
 * The two later answers are refuge, not preference: a project can lose its
 * open list altogether, and a task still has to be somewhere — first outside
 * Triage, then in the first list there is.
 */
export function defaultTaskList<T extends ListPlacement>(lists: readonly T[]): T | undefined {
  return openTaskList(lists) ?? lists.find((l) => !l.intake) ?? lists[0]
}
