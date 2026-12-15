/**
 * Whether a key belongs to an input method rather than to the field.
 *
 * A Chinese, Japanese or Korean input method takes Enter to accept the word
 * being composed — in Chinese input, to keep the Latin letters typed before
 * switching to Chinese. That Enter is not the field's Enter: in a line that
 * sends on Enter, it sent the half-typed line.
 *
 * Chrome and Firefox mark that keydown `isComposing` (keyCode 229). WebKit
 * on macOS ends the composition first and then delivers the same Enter as an
 * ordinary keydown, with `isComposing` false; so the moment `compositionend`
 * fired is kept too, and the Enter arriving right after it is held back
 * once.
 */
type KeyLike = {
  type?: string
  key?: string
  keyCode?: number
  isComposing?: boolean
  nativeEvent?: KeyLike
}

/** How soon after `compositionend` an Enter is still that composition's own. */
const AFTER_END_MS = 100

export class TypingGuard {
  private composing = false
  private endedAt = -Infinity
  private enterWhileComposing = false
  private readonly now: () => number

  constructor(now: () => number = Date.now) {
    this.now = now
  }

  start() {
    this.composing = true
    this.endedAt = -Infinity
    this.enterWhileComposing = false
  }

  end() {
    this.composing = false
    /* WebKit sends the Enter that accepted the composition as a keydown
       after `compositionend`; Chrome sent it before, marked as composing,
       so there is no second keydown to hold back. */
    this.endedAt = this.enterWhileComposing ? -Infinity : this.now()
  }

  /** Watches a keydown even where the field has no handler of its own. */
  observe(e: KeyLike) {
    const k = e.nativeEvent ?? e
    if (this.composing && k.type === 'keydown' && k.key === 'Enter') this.enterWhileComposing = true
  }

  /** True for a key that is the input method's, not the field's. */
  busy(e: KeyLike): boolean {
    const k = e.nativeEvent ?? e
    if (this.composing || k.isComposing || k.keyCode === 229) {
      this.observe(k)
      return true
    }
    if (k.key === 'Enter' && this.now() - this.endedAt < AFTER_END_MS) {
      /* One press only: the next Enter is the person's own. */
      this.endedAt = -Infinity
      return true
    }
    return false
  }
}

const guard = new TypingGuard()

if (typeof document !== 'undefined') {
  document.addEventListener('compositionstart', () => guard.start(), true)
  document.addEventListener('compositionend', () => guard.end(), true)
  document.addEventListener('keydown', (e) => guard.observe(e), true)
}

/** Whether a key event belongs to an input method's composition. */
export const isIme = (e: KeyLike): boolean => guard.busy(e)
