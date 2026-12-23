import { api } from './api.js'

/**
 * Where a file is shown — the documents, tasks and announcements whose body
 * shows it, those the reader may read — asked before it is deleted:
 * Read ahead while the
 * hand is on the delete, so the press answers at once; an answer is kept a
 * short while, a body changed since being a body changed by somebody else.
 */
export type ShownPlace = { type: 'file' | 'task' | 'post'; id: string; number?: number | null; key?: string | null; title: string }
export type ShownIn = { places: ShownPlace[]; more: boolean }

const KEPT_MS = 30_000
const asked = new Map<string, { at: number; answer: Promise<ShownIn> }>()

export function readShownIn(fileId: string): Promise<ShownIn> {
  const had = asked.get(fileId)
  if (had && Date.now() - had.at < KEPT_MS) return had.answer
  const answer = api<ShownIn>(`/files/${fileId}/shown-in`)
  asked.set(fileId, { at: Date.now(), answer })
  /* A refusal is not kept: the next press asks again. */
  answer.catch(() => asked.get(fileId)?.answer === answer && asked.delete(fileId))
  return answer
}

/** Forgotten once it has been answered for a delete, so the next one asks afresh. */
export function forgetShownIn(fileId: string): void {
  asked.delete(fileId)
}
