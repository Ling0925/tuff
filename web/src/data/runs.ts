import type { RunRow, RunStep } from '@tracker/shared-schema'
import { api } from './api.js'

/**
 * An agent's runs.
 *
 * The task's screen draws them from its own read (`runs` on
 * `GET /api/tasks/:id`), so the block opens whole with the task, and reads
 * them again when its project's socket says `agent.run` about it. The
 * socket is the project's (`useProjectContent`), which says the word here
 * rather than reading the board again for it: a run says a step every few
 * seconds, and none of that is the board's.
 */
export type Run = RunRow
export type Step = RunStep

type Heard = (taskId: string, runId: string) => void
const heard = new Set<Heard>()

/** Said by the project's socket: a run on this task changed or said more. */
export function runHeard(taskId: string, runId: string): void {
  for (const f of heard) f(taskId, runId)
}

export function onRunHeard(f: Heard): () => void {
  heard.add(f)
  return () => heard.delete(f)
}

/** A task's runs, newest first. */
export const readRuns = (taskId: string, cursor?: string) =>
  api<{ runs: Run[]; next_cursor?: string | null }>(
    `/tasks/${taskId}/runs?limit=${cursor ? 20 : 5}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`,
  )

/**
 * A room's runs queued or running — what its line says while an agent
 * works on a message there. Read again when the room's socket says
 * `agent.working`, which a run in the room says on every change of state
 * and, at most every few seconds, on its steps.
 */
export const readRoomRuns = (roomId: string) => api<{ runs: Run[] }>(`/conversations/${roomId}/runs?state=open&limit=20`)

/** One run and its steps — after `after`, the ones since. */
export const readRun = (runId: string, after?: number) =>
  api<{ run: Run; steps: Step[] }>(`/runs/${runId}${after !== undefined ? `?after=${after}` : ''}`)

/**
 * One run without its steps (`steps` is `[]`) — how it ended, for a line
 * that left the list, rather than up to 2 000 steps it does not draw.
 */
export const readRunAlone = (runId: string) => api<{ run: Run; steps: Step[] }>(`/runs/${runId}?steps=0`)

/** Where the next page starts, as the server cuts it. */
export const cursorOf = (r: Run) => `${r.queued_at}_${r.id}`

/** Whether it is still going: waiting for its runner, or at work. */
export const isLive = (r: Pick<Run, 'state'>) => r.state === 'queued' || r.state === 'running'

/**
 * A step's title as one line of words. An agent answers in Markdown, and
 * the line it is drawn on is not a document: `**In Review**` showed its
 * stars. Links keep their words, code its letters; the marks go.
 */
export function asLine(title: string): string {
  /* Underscores mark emphasis only outside a word, as CommonMark has it:
     `mcp__plugin_tuff_tuff__read_task` is a tool's name, and lost its
     underscores in the step list while the run window kept them. */
  return title
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/(^|[^\w])__(?=\S)(.+?)__(?!\w)/g, '$1$2')
    .replace(/(^|[^\w*])[*_]([^*_\s][^*_]*?)[*_](?=[^\w*]|$)/g, '$1$2')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/^\s*(#{1,6}|>|[-*+]|\d+\.)\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim()
}
