import { useState } from 'react'
import { approvalMeaning, type QuestionApproval, type QuestionChoice } from '@tracker/shared-schema'
import { api, Refused } from '../data/api.js'
import { COMMENTS as W } from '../words/comments.js'
import { Icon } from './glyphs.jsx'

/**
 * An agent's question, answered with one press.
 *
 * The choices in the order the agent gave them, the recommended one marked.
 * Pressed, the buttons give way at once to the answer in the same height,
 * and the server's answer replaces it in place; refused because somebody
 * was first, the line says their answer. Nobody to answer — no right to
 * comment here — sees the choices as they are, not as buttons.
 *
 * An approval is drawn the same way with
 * the line it asks about above the buttons, and its fixed choices in the
 * reader's words; Deny quiet, not red — denying is not a mistake. A
 * question folded without an answer says so in the buttons' place.
 */
export function Choices({
  id,
  choices,
  answer,
  answeredBy,
  canAnswer,
  onAnswered,
  meName,
  approval = null,
  closedWhy = null,
  closedMerged = false,
  closedBy = null,
}: {
  /** The comment that asks. */
  id: string
  choices: readonly QuestionChoice[]
  answer: number | null | undefined
  answeredBy: string | null | undefined
  canAnswer: boolean
  /** Read again once the server has said. */
  onAnswered?: () => void | Promise<void>
  /** Who is pressing, said beside the answer before the server says it. */
  meName?: string
  /** What makes it an approval, when it is one. */
  approval?: QuestionApproval | null | undefined
  /** Folded without an answer: replaced by a newer one, or closed by its agent. */
  closedWhy?: 'replaced' | 'closed' | null | undefined
  /** Folded by a merge pressed on its task. */
  closedMerged?: boolean | null | undefined
  closedBy?: string | null | undefined
}) {
  /* What this press said, before the server has, or the answer that stands
     when it was refused because somebody was first. */
  const [picked, setPicked] = useState<{ answer: number; by: string | null } | null>(null)
  const [failed, setFailed] = useState(false)
  const shown = answer ?? picked?.answer ?? null
  const by = answer != null ? answeredBy : (picked?.by ?? null)

  async function press(i: number) {
    setFailed(false)
    setPicked({ answer: i, by: meName ?? null })
    try {
      await api(`/comments/${id}/answer`, { method: 'PUT', body: JSON.stringify({ choice: i }) })
      await onAnswered?.()
    } catch (e) {
      const stands = e instanceof Refused ? (e.said as { answer?: number; answered_by_name?: string } | undefined) : undefined
      if (stands && typeof stands.answer === 'number') {
        setPicked({ answer: stands.answer, by: stands.answered_by_name ?? null })
        await onAnswered?.()
      } else {
        setPicked(null)
        setFailed(true)
        await onAnswered?.()
      }
    }
  }

  /* An approval's choices in the reader's words, by what each means. */
  const labelOf = (c: QuestionChoice, i: number) => {
    if (!approval) return c.label
    const meant = approvalMeaning(choices, i)
    return meant === 'approve' ? W.approve : meant === 'always' ? W.approveAlways : meant === 'deny' ? W.deny : c.label
  }
  const answeredLine = (i: number) => {
    if (!approval) return W.answered(choices[i]?.label ?? '')
    if (approval.standing)
      return approval.standing_by_name ? W.allowedWithoutAsking(approval.standing_by_name) : W.allowedWithoutAskingNobody
    const meant = approvalMeaning(choices, i)
    return meant === 'always' ? W.approvedAlways : meant === 'deny' ? W.denied : W.approved
  }

  /* What the kind lets it do, in our words beside the agent's own: the
     line it wrote can say anything, the kind is what a press opens. */
  const held = approval
    ? approval.kind === 'git.push'
      ? W.kindGitPush
      : approval.kind === 'branch.delete'
        ? W.kindBranchDelete
        : approval.kind === 'github.merge'
          ? W.kindGithubMerge
          : null
    : null
  const asks = approval && (
    <div className="flex min-w-px flex-col gap-1">
      <div data-asks className="flex min-w-px flex-wrap items-baseline gap-x-2 text-sm">
        <span className="text-ink-3">{W.asksTo}</span>
        <span className="min-w-px break-words text-ink">{approval.what}</span>
        {approval.ref && (
          <code className="px-1 text-xs text-ink-2" style={{ borderRadius: 'var(--r-row)', background: 'var(--hover)' }}>
            {approval.ref}
          </code>
        )}
      </div>
      <div data-kind={approval.kind} className="flex min-w-px flex-wrap items-baseline gap-x-2 text-sm">
        {held ? (
          <span className="font-medium text-ink">{held}</span>
        ) : (
          <>
            <span className="text-ink-3">{W.kindOther}</span>
            <code className="px-1 text-xs text-ink-2" style={{ borderRadius: 'var(--r-row)', background: 'var(--hover)' }}>
              {approval.kind}
            </code>
          </>
        )}
      </div>
    </div>
  )

  if (shown !== null) {
    const denied = approval ? approvalMeaning(choices, shown) === 'deny' : false
    return (
      <div className="flex flex-col gap-1">
        {asks}
        <div data-answered className="flex min-h-8 items-center gap-2 text-sm text-ink-2">
          <Icon name={denied ? 'close' : 'check'} size={14} className={`shrink-0 ${denied ? 'text-ink-3' : 'text-accent'}`} />
          <span className="min-w-px break-words">
            <span className="text-ink">{answeredLine(shown)}</span>
            {by && !approval?.standing && <span className="text-ink-3"> · {by}</span>}
          </span>
        </div>
        {/* An Approve the merge on the task spent before any run used it. */}
        {closedMerged && (
          <div data-closed="merged" className="flex min-h-8 items-center gap-2 text-sm text-ink-3">
            <span className="min-w-px break-words">{W.mergedBy(closedBy ?? '')}</span>
          </div>
        )}
      </div>
    )
  }
  if (closedWhy) {
    return (
      <div className="flex flex-col gap-1">
        {asks}
        <div data-closed={closedMerged ? 'merged' : closedWhy} className="flex min-h-8 items-center gap-2 text-sm text-ink-3">
          <span className="min-w-px break-words">
            {closedWhy === 'replaced' ? W.replaced : closedMerged ? W.mergedBy(closedBy ?? '') : W.closedBy(closedBy ?? '')}
          </span>
        </div>
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-2">
      {asks}
      <div data-choices className="flex flex-wrap gap-2">
        {choices.map((c, i) => {
          const quiet = approval ? approvalMeaning(choices, i) === 'deny' : false
          const strong = approval ? approvalMeaning(choices, i) === 'approve' : c.recommended
          return canAnswer ? (
            <button
              key={i}
              type="button"
              data-choice={i}
              data-recommended={c.recommended || undefined}
              onClick={() => void press(i)}
              className="flex min-h-8 items-center gap-2 px-3 text-left text-sm text-ink mouse:hover:brightness-110"
              style={{
                borderRadius: 'var(--r-field)',
                background: quiet ? 'transparent' : strong ? 'color-mix(in srgb, var(--accent) 16%, transparent)' : 'var(--hover)',
                boxShadow: quiet ? 'inset 0 0 0 1px var(--line)' : undefined,
              }}
            >
              <span className="break-words">{labelOf(c, i)}</span>
              {c.recommended && <span className="shrink-0 text-xs text-accent">{W.recommended}</span>}
            </button>
          ) : (
            <span
              key={i}
              data-choice={i}
              className="flex min-h-8 items-center gap-2 px-3 text-sm text-ink-2"
              style={{ borderRadius: 'var(--r-field)', boxShadow: 'inset 0 0 0 1px var(--line)' }}
            >
              {labelOf(c, i)}
              {c.recommended && <span className="text-xs text-ink-3">{W.recommended}</span>}
            </span>
          )
        })}
      </div>
      {failed && <span className="text-xs text-danger">{W.couldNotAnswer}</span>}
    </div>
  )
}
