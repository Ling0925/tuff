/**
 * Reading a CLI's stream, line by line, into steps: a thought, a tool's
 * name with its own description (*Bash — Run the tests*), the text of an
 * answer, an error. A command's output, a file's contents and a tool's
 * input beyond its description stay on the machine — they carry code,
 * paths and keys from `.env` — unless the settings file says
 * `"send_output": true`, and then a tool's output is its step's detail,
 * cut to 4 KB.
 */
import { flat, sessionId } from './fields.js'

export const TITLE_MAX = 200
export const DETAIL_MAX = 4096
export const TOO_OLD = 'claude_code_version_too_old'

/** Cut to `max` characters without splitting a surrogate pair. */
export function cut(s, max) {
  if (s.length <= max) return s
  let t = s.slice(0, max)
  if (/[\ud800-\udbff]$/.test(t)) t = t.slice(0, -1)
  return t
}

/** A detail as it is shown: its lines kept, other control characters gone. */
function detailOf(s) {
  if (typeof s !== 'string') return undefined
  const t = s.replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g, '').trim()
  return t ? cut(t, DETAIL_MAX) : undefined
}

/** The first line that says something, without Markdown's marks, as a title. */
function firstLine(s) {
  if (typeof s !== 'string') return null
  for (const line of s.split('\n')) {
    const t = flat(line.replace(/^[\s#>*_-]+|[*_]+$/g, ''), TITLE_MAX)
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

  add(kind, title, detail, toolId) {
    const t = flat(title, TITLE_MAX) ?? kind
    const step = { seq: ++this.seq, kind, title: t, at: this.now().toISOString() }
    const d = detailOf(detail)
    if (d && d !== t) step.detail = d
    if (toolId !== undefined) {
      step.held = true
      this.tools.set(toolId, step)
    }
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

  const tooOld = (text) => {
    if (typeof text === 'string' && text.includes(TOO_OLD)) seen.errorCode = TOO_OLD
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
        if (b?.type === 'thinking' && b.thinking) steps.add('thought', firstLine(b.thinking), b.thinking)
        else if (b?.type === 'text' && b.text) steps.add('text', firstLine(b.text), b.text)
        else if (b?.type === 'tool_use') {
          const name = flat(b.name, 100) ?? 'Tool'
          const what = flat(b.input?.description, TITLE_MAX)
          steps.add('tool', what ? `${name} — ${what}` : name, undefined, toolId(b.id))
        }
      }
      if (typeof o.error === 'string') steps.add('error', o.error)
      return
    }
    if (o.type === 'user' && o.message && sendOutput) {
      for (const b of Array.isArray(o.message.content) ? o.message.content : []) {
        if (b?.type === 'tool_result') steps.resolve(b.tool_use_id, resultText(b.content))
      }
      return
    }
    if (o.type === 'result') {
      seen.result = true
      seen.isError = o.is_error === true || (typeof o.subtype === 'string' && o.subtype !== 'success')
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
    if (o.type === 'error') steps.add('error', firstLine(o.error?.message ?? o.message) ?? 'error')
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
      steps.add('error', firstLine(o.error?.message) ?? 'The turn failed')
      return
    }
    if (o.type === 'error') {
      steps.add('error', firstLine(o.message) ?? 'error')
      return
    }
    const item = o.item
    if (!item || typeof item !== 'object') return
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
        if (completed) steps.add('thought', firstLine(item.text), item.text)
        break
      case 'agent_message':
        if (completed) steps.add('text', firstLine(item.text), item.text)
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

  return {
    steps,
    seen,
    line(text) {
      tooOld(text)
      let o
      try {
        o = JSON.parse(text)
      } catch {
        return
      }
      if (!o || typeof o !== 'object') return
      if (cli === 'claude') claude(o)
      else codex(o)
    },
    stderr(text) {
      tooOld(text)
    },
  }
}
