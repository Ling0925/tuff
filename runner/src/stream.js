/**
 * Reading a CLI's stream, line by line, into steps: a thought, a tool's
 * name with its own description (*Bash — Run the tests*), the text of an
 * answer, an error. A command's output, a file's contents and a tool's
 * input beyond its description stay on the machine — they carry code,
 * paths and keys from `.env` — and so does what the model says along the
 * way beyond its first line: a thought is sent as its first line, cut to
 * 120, and so is a text that is not the last; only the final answer goes
 * whole. The model narrates what it reads, so a thought can quote the
 * `.env` it just opened. `"send_output": true` in the settings file sends
 * all of it — every thought and text whole, and each tool's output — cut
 * to 4 KB. Whatever is sent has secret-looking strings masked (`mask.js`).
 */
import { flat, sessionId } from './fields.js'
import { mask } from './mask.js'

export const TITLE_MAX = 200
export const THOUGHT_MAX = 120
export const DETAIL_MAX = 4096
export const TOO_OLD = 'claude_code_version_too_old'

/** Cut to `max` characters without splitting a surrogate pair. */
export function cut(s, max) {
  if (s.length <= max) return s
  let t = s.slice(0, max)
  if (/[\ud800-\udbff]$/.test(t)) t = t.slice(0, -1)
  return t
}

/* A text is cut to this before it is searched for secrets, so a long one
   costs little; what is past it is never sent anyway. */
const SEARCHED = DETAIL_MAX + 1024

/** Secrets masked, in a text cut short enough to search. */
const masked = (s) => (typeof s === 'string' ? mask(cut(s, SEARCHED)) : s)

/** A detail as it is shown: secrets masked, its lines kept, other control characters gone. */
function detailOf(s) {
  if (typeof s !== 'string') return undefined
  const t = masked(s)
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g, '')
    .trim()
  return t ? cut(t, DETAIL_MAX) : undefined
}

/** The first line that says something, without Markdown's marks, as a title — secrets masked first. */
function firstLine(s, max = TITLE_MAX) {
  if (typeof s !== 'string') return null
  for (const line of masked(s).split('\n')) {
    const t = flat(line.replace(/^[\s#>*_-]+|[*_]+$/g, ''), max)
    if (t) return t
  }
  return null
}

/**
 * The steps of one run, in order. With `send_output` a tool's step waits
 * for its output before it goes, and everything after it waits too, so
 * the steps still arrive in order; without it nothing waits.
 */
export class Steps {
  constructor({ now = () => new Date() } = {}) {
    this.list = []
    this.seq = 0
    this.tools = new Map()
    this.now = now
    this.last = null
  }

  /**
   * A step. `toolId` holds it until its output arrives (`resolve`);
   * `hold` holds it until `release` says whether it gets its detail.
   */
  add(kind, title, detail, toolId, { hold = false } = {}) {
    const t = flat(masked(title), TITLE_MAX) ?? kind
    const step = { seq: ++this.seq, kind, title: t, at: this.now().toISOString() }
    const d = detailOf(detail)
    if (d && d !== t) step.detail = d
    if (toolId !== undefined) {
      step.held = true
      this.tools.set(toolId, step)
    } else if (hold) step.held = true
    this.list.push(step)
    this.last = step
    return step
  }

  /** A tool's output arrived: it becomes the detail, and the step may go. */
  resolve(toolId, output) {
    const step = this.tools.get(toolId)
    if (!step) return
    this.tools.delete(toolId)
    const d = detailOf(output)
    if (d) step.detail = d
    step.held = false
  }

  /** A held step may go now — with `detail` as its detail, if given. */
  release(step, detail) {
    const d = detailOf(detail)
    if (d && d !== step.title) step.detail = d
    step.held = false
  }

  /** Up to `max` steps from the front, stopping at one still waiting — unless the run is over. */
  take(max = 50, all = false) {
    const out = []
    while (out.length < max && this.list.length) {
      const s = this.list[0]
      if (s.held && !all) break
      this.list.shift()
      const { held, ...step } = s
      out.push(step)
    }
    return out
  }

  /** A batch the server did not take goes back to the front, for the next call. */
  putBack(batch) {
    this.list.unshift(...batch)
    /* The server keeps a run's last 2 000 steps; so does a runner that
       cannot reach it. */
    if (this.list.length > 2000) this.list.splice(0, this.list.length - 2000)
  }

  get pending() {
    return this.list.length
  }
}

/** A tool result's content, as text: Claude sends a string or a list of blocks. */
function resultText(content) {
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) return undefined
  return content
    .map((b) => (b?.type === 'text' && typeof b.text === 'string' ? b.text : b?.type === 'image' ? '[image]' : ''))
    .filter(Boolean)
    .join('\n')
}

const num = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : undefined)

/**
 * One reader per run. `line` takes each line of the CLI's standard output,
 * `stderr` its standard error; `outcome` says what the run came to, read
 * from what was seen.
 */
export function reader(cli, { sendOutput = false, now } = {}) {
  const steps = new Steps({ now })
  const seen = { session: null, model: null, tokens: null, cost: undefined, result: false, isError: false, errorCode: null, failed: false }
  const toolId = (id) => (sendOutput && typeof id === 'string' ? id : undefined)
  const codexStarted = new Set()

  /* Claude Code's refusal of a version too old for the models is looked
     for only where Claude Code itself reports an error — its `result`, an
     `error` event, its standard error — never in what the model said or a
     tool returned, where anybody's comment could put the same words. */
  const tooOld = (...texts) => {
    for (const t of texts) {
      const s = typeof t === 'string' ? t : t && typeof t === 'object' ? JSON.stringify(t) : ''
      if (s.includes(TOO_OLD)) seen.errorCode = TOO_OLD
    }
  }

  /* A text the model wrote is held until it is known whether it was the
     last: the final answer is sent whole, any other text as its first line
     only. Held, it keeps every step after it waiting too, so the order
     stays. With send_output it is sent whole at once and nothing waits. */
  let lastText = null
  const settle = (final) => {
    if (!lastText) return
    steps.release(lastText.step, final ? lastText.text : undefined)
    lastText = null
  }
  const text = (s) => {
    settle(false)
    if (sendOutput) steps.add('text', firstLine(s), s)
    else lastText = { step: steps.add('text', firstLine(s), undefined, undefined, { hold: true }), text: s }
  }
  /* A thought is its first line, cut to 120, unless send_output says to send it all. */
  const thought = (s) => {
    settle(false)
    steps.add('thought', firstLine(s, THOUGHT_MAX), sendOutput ? s : undefined)
  }

  function claude(o) {
    if (o.type === 'system' && o.subtype === 'init') {
      seen.session = sessionId(o.session_id) ?? seen.session
      if (typeof o.model === 'string') seen.model = o.model
      return
    }
    if (o.type === 'assistant' && o.message) {
      if (!seen.model && typeof o.message.model === 'string') seen.model = o.message.model
      seen.session = sessionId(o.session_id) ?? seen.session
      for (const b of Array.isArray(o.message.content) ? o.message.content : []) {
        if (b?.type === 'thinking' && b.thinking) thought(b.thinking)
        else if (b?.type === 'text' && b.text) text(b.text)
        else if (b?.type === 'tool_use') {
          settle(false)
          const name = flat(b.name, 100) ?? 'Tool'
          const what = flat(b.input?.description, TITLE_MAX)
          steps.add('tool', what ? `${name} — ${what}` : name, undefined, toolId(b.id))
        }
      }
      if (typeof o.error === 'string') {
        settle(false)
        steps.add('error', firstLine(o.error) ?? 'error')
      }
      return
    }
    if (o.type === 'user' && o.message) settle(false)
    if (o.type === 'user' && o.message && sendOutput) {
      for (const b of Array.isArray(o.message.content) ? o.message.content : []) {
        if (b?.type === 'tool_result') steps.resolve(b.tool_use_id, resultText(b.content))
      }
      return
    }
    if (o.type === 'result') {
      seen.result = true
      seen.isError = o.is_error === true || (typeof o.subtype === 'string' && o.subtype !== 'success')
      if (seen.isError) tooOld(o.result, o.error, o.errors)
      settle(!seen.isError)
      seen.session = sessionId(o.session_id) ?? seen.session
      seen.cost = num(o.total_cost_usd)
      const u = o.usage ?? {}
      seen.tokens = {
        input: num(u.input_tokens) ?? 0,
        output: num(u.output_tokens) ?? 0,
        ...(num(u.cache_read_input_tokens) !== undefined ? { cache_read: u.cache_read_input_tokens } : {}),
        ...(num(u.cache_creation_input_tokens) !== undefined ? { cache_write: u.cache_creation_input_tokens } : {}),
      }
      if (o.modelUsage && typeof o.modelUsage === 'object') {
        const names = Object.keys(o.modelUsage)
        if (names.length && !seen.model) seen.model = names[0]
      }
      if (seen.isError) steps.add('error', firstLine(typeof o.result === 'string' ? o.result : '') ?? o.subtype ?? 'error')
      return
    }
    if (o.type === 'error') {
      tooOld(o.error, o.message)
      settle(false)
      steps.add('error', firstLine(o.error?.message ?? o.message) ?? 'error')
    }
  }

  /* Codex's `exec --json` events, from its `exec_events.rs`. A command's
     text is its input and stays here, as a Bash command does for Claude:
     the step says only that a command ran. */
  function codex(o) {
    if (o.type === 'thread.started') {
      seen.session = sessionId(o.thread_id) ?? seen.session
      return
    }
    if (o.type === 'turn.completed') {
      settle(true)
      const u = o.usage ?? {}
      const t = seen.tokens ?? { input: 0, output: 0, cache_read: 0 }
      t.input += num(u.input_tokens) ?? 0
      t.output += num(u.output_tokens) ?? 0
      t.cache_read = (t.cache_read ?? 0) + (num(u.cached_input_tokens) ?? 0)
      if (num(u.cache_write_input_tokens)) t.cache_write = (t.cache_write ?? 0) + u.cache_write_input_tokens
      seen.tokens = t
      seen.result = true
      return
    }
    if (o.type === 'turn.failed') {
      seen.failed = true
      tooOld(o.error)
      settle(false)
      steps.add('error', firstLine(o.error?.message) ?? 'The turn failed')
      return
    }
    if (o.type === 'error') {
      tooOld(o.message)
      settle(false)
      steps.add('error', firstLine(o.message) ?? 'error')
      return
    }
    const item = o.item
    if (!item || typeof item !== 'object') return
    /* Any item after a message means the message was not the last. */
    settle(false)
    const id = typeof item.id === 'string' ? item.id : undefined
    const started = o.type === 'item.started'
    const completed = o.type === 'item.completed'
    /* A command or an MCP call is a step when it starts, so the task shows
       what the agent is doing while it does it; one seen only completed
       becomes its step then. */
    const begin = (title) => {
      if (started) steps.add('tool', title, undefined, toolId(id))
      else if (completed && !codexStarted.has(id)) steps.add('tool', title, undefined, toolId(id))
    }
    switch (item.type) {
      case 'reasoning':
        if (completed) thought(item.text)
        break
      case 'agent_message':
        if (completed) text(item.text)
        break
      case 'command_execution':
        begin('Shell')
        if (completed) steps.resolve(id, item.aggregated_output)
        break
      case 'mcp_tool_call':
        begin(`mcp__${flat(item.server, 40) ?? 'server'}__${flat(item.tool, 60) ?? 'tool'}`)
        if (completed) steps.resolve(id, item.error?.message ?? resultText(item.result?.content))
        break
      case 'file_change':
        if (completed) {
          const n = Array.isArray(item.changes) ? item.changes.length : 0
          steps.add('tool', n === 1 ? 'Edit — 1 file' : `Edit — ${n} files`)
        }
        break
      case 'web_search':
        if (completed) steps.add('tool', 'Web search')
        break
      case 'error':
        if (completed) steps.add('error', firstLine(item.message) ?? 'error')
        break
    }
    if (started && id) codexStarted.add(id)
  }

  /* Antigravity's `--output-format stream-json`, as 1.5.18 writes it: an
     `init` with the conversation's id; `step_update`s, each one step by
     its index — an `agent_response` whose text comes as `text_delta`s
     until it is DONE, a `tool` ACTIVE then DONE or ERROR, with its name
     and `tool_info` (its parameters, output or error); and a `result`
     with `status`, the `response` and `usage`. It says no thoughts, only
     how many tokens they took, and no model. An MCP call is
     `call_mcp_tool` with its server and tool among the parameters, which
     the step is named by, as Codex's are; every other parameter — a
     command, a path — stays here. */
  let agyText = null
  /* Whether the last thing seen was a text the model wrote: if not, the result's response is the answer. */
  let agySaid = false
  const agyStarted = new Set()
  const agyFlush = () => {
    if (agyText?.text.trim()) {
      text(agyText.text)
      agySaid = true
    }
    agyText = null
  }
  function agy(o) {
    if (o.event === 'init') {
      seen.session = sessionId(o.conversation_id) ?? seen.session
      return
    }
    if (o.event === 'step_update' && o.step_update && typeof o.step_update === 'object') {
      const u = o.step_update
      seen.session = sessionId(u.conversation_id) ?? seen.session
      const index = Number.isInteger(u.step_index) ? u.step_index : null
      if (u.step_type === 'agent_response') {
        if (agyText && agyText.index !== index) agyFlush()
        if (!agyText) agyText = { index, text: '' }
        if (typeof u.text_delta === 'string') agyText.text += u.text_delta
        if (u.state !== 'ACTIVE') agyFlush()
        return
      }
      if (u.step_type === 'tool') {
        agyFlush()
        agySaid = false
        const info = u.tool_info && typeof u.tool_info === 'object' ? u.tool_info : {}
        const name = flat(u.tool_name ?? info.name, 100) ?? 'Tool'
        const p = info.parameters && typeof info.parameters === 'object' ? info.parameters : {}
        const title = name === 'call_mcp_tool' ? `mcp__${flat(p.ServerName, 40) ?? 'server'}__${flat(p.ToolName, 60) ?? 'tool'}` : name
        const id = index === null ? undefined : `agy:${index}`
        const done = u.state === 'DONE' || u.state === 'ERROR'
        if (!id || !agyStarted.has(id)) {
          steps.add('tool', title, undefined, toolId(id))
          if (id) agyStarted.add(id)
        }
        if (done && id) steps.resolve(id, typeof info.output === 'string' ? info.output : info.error?.message)
      }
      return
    }
    if (o.event === 'result' && o.result && typeof o.result === 'object') {
      const r = o.result
      agyFlush()
      seen.result = true
      seen.session = sessionId(r.conversation_id) ?? seen.session
      seen.isError = r.status !== 'SUCCESS' || (typeof r.finished_reason === 'string' && r.finished_reason !== '')
      /* The response, when no text step carried it — it is the answer. */
      if (!agySaid && typeof r.response === 'string' && r.response.trim() && !seen.isError) text(r.response)
      settle(!seen.isError)
      const u = r.usage ?? {}
      seen.tokens = {
        input: num(u.input_tokens) ?? 0,
        output: num(u.output_tokens) ?? 0,
        ...(num(u.cache_read_tokens) !== undefined ? { cache_read: u.cache_read_tokens } : {}),
      }
      if (seen.isError) {
        const why = typeof r.error === 'string' ? r.error : r.error?.message
        steps.add('error', firstLine(why ?? '') ?? (flat(r.finished_reason, 40) ? `Ended: ${flat(r.finished_reason, 40)}` : 'error'))
      }
      return
    }
    if (o.event === 'error') {
      agyFlush()
      settle(false)
      steps.add('error', firstLine(typeof o.error === 'string' ? o.error : (o.error?.message ?? o.message)) ?? 'error')
    }
  }

  return {
    steps,
    seen,
    line(l) {
      let o
      try {
        o = JSON.parse(l)
      } catch {
        return
      }
      if (!o || typeof o !== 'object') return
      if (cli === 'claude') claude(o)
      else if (cli === 'agy') agy(o)
      else codex(o)
    },
    stderr(text) {
      tooOld(text)
    },
  }
}
