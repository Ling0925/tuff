/**
 * The agent's Tuff for one run of Antigravity, through the runner, so its
 * token is never on disk. Antigravity reads an MCP server only from a
 * config file, and a header there cannot name an environment variable, so
 * before 0.5.0 the token was written into the run folder's
 * `workspace/.agents/mcp_config.json`. The deny rules that kept the
 * agent's file tools out of that folder match the path as written, letter
 * case and all, and a Mac's disk does not care about case: in 1.5.21 a
 * read of `…/TUFF-RUNNER-…/settings.json` went through (the second review,
 * M1). Antigravity also refuses a config that is a link, so the file
 * cannot be put outside the folder either.
 *
 * So the config names a server on this machine instead — `127.0.0.1`, a
 * port the system picks, and a path of 48 random hex characters — and this
 * forwards what comes to that path to `{server}/mcp` with the token added.
 * Whatever reads the config learns an address that answers only on this
 * machine, only while this run goes, and only as the agent the run already
 * is. Anything to another path is 404. Nothing is kept or logged.
 *
 * A run's uploads go through the runner the same way, for every CLI: a
 * socket of the run's own that passes on an upload with the token, so a
 * file from the agent's disk reaches Tuff without the token in any command
 * the agent runs (`uploadRoom`).
 */
import { randomBytes, timingSafeEqual } from 'node:crypto'
import { chmodSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { createServer, request as httpRequest } from 'node:http'
import { request as httpsRequest } from 'node:https'
import { isAbsolute, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/* What goes up: the MCP transport's own headers. Nothing else of the caller's — its own Authorization least of all. */
const UP = ['content-type', 'accept', 'mcp-session-id', 'mcp-protocol-version', 'last-event-id']
/* What comes back: all but what is about one connection. */
const HOP = new Set([
  'connection',
  'keep-alive',
  'transfer-encoding',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'upgrade',
  /* A sign-in Tuff asks for is not Antigravity's to start: the token is the runner's, and a refusal fails the run. */
  'www-authenticate',
])

/**
 * Start it for `target` (the agent's MCP address, `mcpUrl(server)`) and
 * `token`. Answers `{ ready, close }`: `ready` resolves to the address to
 * write into the config, or rejects when nothing could listen.
 */
export function tuffProxy(target, token) {
  const secret = randomBytes(24).toString('hex')
  const up = new URL(target)
  const send = up.protocol === 'https:' ? httpsRequest : httpRequest
  const open = new Set()
  const want = Buffer.from(`/${secret}/mcp`)
  /* The path compared in constant time, so how long a 404 takes says nothing of the secret. */
  const right = (path) => {
    const got = Buffer.from(path)
    return got.length === want.length && timingSafeEqual(got, want)
  }
  const server = createServer((req, res) => {
    /* Only a request for this address by its own name: a page in a browser
       on this machine whose name was pointed at 127.0.0.1 (DNS rebinding)
       sends its own name, and is refused. */
    const port = server.address()?.port
    if (req.headers.host !== `127.0.0.1:${port}`) {
      res.writeHead(421).end()
      return
    }
    const at = new URL(req.url ?? '/', 'http://127.0.0.1')
    if (!right(at.pathname)) {
      res.writeHead(404).end()
      return
    }
    const headers = { authorization: `Bearer ${token}` }
    for (const h of UP) if (typeof req.headers[h] === 'string') headers[h] = req.headers[h]
    const where = new URL(up)
    where.search = at.search
    const out = send(where, { method: req.method, headers }, (r) => {
      const back = {}
      for (const [k, v] of Object.entries(r.headers)) if (!HOP.has(k) && v !== undefined) back[k] = v
      res.writeHead(r.statusCode ?? 502, back)
      res.flushHeaders()
      r.pipe(res)
    })
    out.on('error', () => {
      if (!res.headersSent) res.writeHead(502)
      res.end()
    })
    res.on('close', () => out.destroy())
    req.pipe(out)
  })
  server.on('connection', (s) => {
    open.add(s)
    s.on('close', () => open.delete(s))
  })
  const ready = new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => resolve(`http://127.0.0.1:${server.address().port}/${secret}/mcp`))
  })
  return {
    ready,
    close() {
      server.close()
      for (const s of open) s.destroy()
    },
  }
}

/* ---------------------------------------------------------------- uploads */

/* What a run's upload may ask through its socket: the screens' upload, and
   the two reads that find a task's project. */
const ID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'
const IS_ID = new RegExp(`^${ID}$`, 'i')
const keys = (q) => [...q.keys()]
export const UPLOAD_ASKS = [
  {
    kind: 'upload',
    method: 'POST',
    path: new RegExp(`^/api/projects/${ID}/uploads$`, 'i'),
    query: (q) => keys(q).length === 0 || (keys(q).length === 1 && ['folder', 'into'].some((k) => IS_ID.test(q.get(k) ?? ''))),
  },
  { kind: 'task', method: 'GET', path: new RegExp(`^/api/tasks/${ID}$`, 'i'), query: (q) => keys(q).length === 0 },
  {
    kind: 'search',
    method: 'GET',
    path: /^\/api\/search$/,
    query: (q) => keys(q).length === 2 && q.get('type') === 'task' && /^[A-Za-z][A-Za-z0-9]{0,9}-\d{1,9}$/.test(q.get('q') ?? ''),
  },
]
/* The server's ceiling, and room for the form around the file. */
export const UPLOAD_BODY_MAX = 50 * 1024 * 1024 + 64 * 1024
const UPLOAD_TIMEOUT_MS = 5 * 60 * 1000
/* What is read of Tuff's answer at most: a task or ten search results is a few kilobytes. */
const UPLOAD_ANSWER_MAX = 1024 * 1024

const str = (v) => (typeof v === 'string' ? v.slice(0, 300) : undefined)
const int = (v) => (Number.isInteger(v) ? v : undefined)

/**
 * Tuff's answer cut down to what the upload reads (from the
 * review): the uploaded file's id; of a task, its id, its project and its
 * handle; of a search, each task's id and number and whether it was found
 * by its handle; of a refusal, its code and words. A task's description,
 * its comments, the titles search found — the rest of what the token may
 * read — never reach the run's commands through the socket.
 */
export function uploadAnswer(kind, status, json) {
  if (status < 200 || status >= 300) return { error: { code: str(json?.error?.code), message: str(json?.error?.message) } }
  if (kind === 'upload') return { id: str(json?.id) }
  if (kind === 'task') {
    const t = json?.task
    return { task: { id: str(t?.id), project_id: str(t?.project_id), project_key: str(t?.project_key), number: int(t?.number) } }
  }
  const results = Array.isArray(json?.results) ? json.results : []
  return {
    results: results
      .filter((r) => r && (r.type === undefined || r.type === 'task'))
      .slice(0, 50)
      .map((r) => ({ id: str(r.id), number: int(r.number), by_handle: r.by_handle === true })),
  }
}

/**
 * A run's uploads, forwarded to `server` with `token`.
 * It listens on `socket`, a Unix socket in a folder only this user can open
 * (or a Windows pipe with a random name), and passes on the three requests
 * in `UPLOAD_ASKS` and nothing else: any other method, path or query is 404
 * and goes nowhere. What goes up is the path as read, a query rebuilt from
 * what was allowed, a form's own type and length, and the token; what
 * comes back is the status and `uploadAnswer`'s cut of the body. Nothing
 * is kept or logged.
 * Answers `{ ready, close }`; `ready` resolves when it listens.
 */
export function uploadForwarder(server, token, socket) {
  const base = new URL(server)
  const send = base.protocol === 'https:' ? httpsRequest : httpRequest
  const open = new Set()
  const srv = createServer((req, res) => {
    const no = (status) => {
      req.resume()
      res.writeHead(status, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ error: { code: status === 413 ? 'too_large' : 'not_found' } }))
    }
    let at
    try {
      at = new URL(req.url ?? '/', 'http://tuff-upload')
    } catch {
      return no(404)
    }
    const ask = UPLOAD_ASKS.find((a) => a.method === req.method && a.path.test(at.pathname) && a.query(at.searchParams))
    if (!ask) return no(404)
    const headers = { authorization: `Bearer ${token}`, accept: 'application/json', 'user-agent': 'tuff-runner-upload' }
    const post = req.method === 'POST'
    const length = Number(req.headers['content-length'])
    if (post) {
      const type = req.headers['content-type']
      if (typeof type !== 'string' || !/^multipart\/form-data;\s*boundary=/i.test(type) || !Number.isInteger(length) || length < 0)
        return no(404)
      if (length > UPLOAD_BODY_MAX) return no(413)
      headers['content-type'] = type
      headers['content-length'] = String(length)
    }
    const where = new URL(base)
    where.pathname = at.pathname
    where.search = keys(at.searchParams).length ? `?${at.searchParams}` : ''
    const out = send(where, { method: req.method, headers, timeout: UPLOAD_TIMEOUT_MS }, (r) => {
      const chunks = []
      let size = 0
      r.on('data', (d) => {
        size += d.length
        if (size > UPLOAD_ANSWER_MAX) return r.destroy(new Error('too long an answer'))
        chunks.push(d)
      })
      r.on('error', () => {
        if (!res.headersSent) res.writeHead(502, { 'content-type': 'application/json' })
        res.end()
      })
      r.on('end', () => {
        let json = null
        try {
          json = JSON.parse(Buffer.concat(chunks).toString('utf8'))
        } catch {}
        const status = r.statusCode ?? 502
        res.writeHead(status, { 'content-type': 'application/json' })
        res.end(JSON.stringify(uploadAnswer(ask.kind, status, json)))
      })
    })
    out.on('timeout', () => out.destroy(new Error('timed out')))
    out.on('error', () => {
      if (!res.headersSent) res.writeHead(502)
      res.end()
    })
    res.on('close', () => out.destroy())
    if (!post) {
      req.resume()
      out.end()
      return
    }
    /* No more than it said it would send: a body past its length is cut off, not passed on. */
    let seen = 0
    req.on('data', (d) => {
      seen += d.length
      if (seen > length) {
        out.destroy()
        req.destroy()
      }
    })
    req.pipe(out)
  })
  srv.on('connection', (s) => {
    open.add(s)
    s.on('close', () => open.delete(s))
  })
  const ready = new Promise((resolve, reject) => {
    srv.once('error', reject)
    srv.listen(socket, () => resolve(socket))
  })
  return {
    ready,
    close() {
      srv.close()
      for (const s of open) s.destroy()
    },
  }
}

/* The run folders for uploads still open, removed should the runner exit with one. */
const rooms = new Set()
process.on('exit', () => {
  for (const r of rooms) rmSync(r, { recursive: true, force: true })
})

/**
 * A run's way to upload. In `root` (the
 * runner's private folder, `runRoot`) a folder of the run's own, mode 700,
 * holding a copy of `upload.js`, the socket, and `tuff-upload`: a script
 * that runs the copy with this runner's own Node (the Mac app's, as Node,
 * as its guard runs), so a machine without `node` uploads too — and
 * `root`, the run's working folder `work`, which a file must be inside
 * (a decision on). Answers `{ dir, socket, program,
 * ready, close }`; `program` and `socket` go into the run's environment
 * (`childEnv`). Throws when it cannot be made, and the run goes without it.
 */
export function uploadRoom({
  server,
  token,
  root,
  work,
  prefix = 'tuff-runner-',
  node = process.execPath,
  electron = Boolean(process.versions.electron),
  platform = process.platform,
}) {
  if (typeof work !== 'string' || !isAbsolute(work)) throw new Error('the run has no working folder to upload from')
  const dir = realpathSync(mkdtempSync(join(root, prefix)))
  rooms.add(dir)
  try {
    chmodSync(dir, 0o700)
    const socket = platform === 'win32' ? `\\\\.\\pipe\\tuff-upload-${randomBytes(24).toString('hex')}` : join(dir, 'upload.sock')
    /* A Unix socket's path has a short limit (104 bytes on a Mac): past it, no upload for this run rather than a socket somewhere shared. */
    if (platform !== 'win32' && Buffer.byteLength(socket) > 100) throw new Error('the run’s folder has too long a path for a socket')
    const copy = join(dir, 'upload.js')
    writeFileSync(copy, readFileSync(fileURLToPath(new URL('./upload.js', import.meta.url))), { mode: 0o400, flag: 'wx' })
    writeFileSync(join(dir, 'root'), work, { mode: 0o400, flag: 'wx' })
    let program
    if (platform === 'win32') {
      program = join(dir, 'tuff-upload.cmd')
      const lines = ['@echo off', ...(electron ? ['set ELECTRON_RUN_AS_NODE=1'] : []), `"${node}" "${copy}" %*`, '']
      writeFileSync(program, lines.join('\r\n'), { mode: 0o500, flag: 'wx' })
    } else {
      program = join(dir, 'tuff-upload')
      const q = (s) => `'${String(s).replaceAll("'", `'\\''`)}'`
      writeFileSync(program, `#!/bin/sh\n${electron ? 'ELECTRON_RUN_AS_NODE=1 ' : ''}exec ${q(node)} ${q(copy)} "$@"\n`, {
        mode: 0o500,
        flag: 'wx',
      })
    }
    const fwd = uploadForwarder(server, token, socket)
    return {
      dir,
      socket,
      program,
      /* Whether it listens: never a rejection nobody waits for. */
      ready: fwd.ready.then(
        () => true,
        () => false,
      ),
      close() {
        fwd.close()
        rmSync(dir, { recursive: true, force: true })
        rooms.delete(dir)
      },
    }
  } catch (e) {
    rmSync(dir, { recursive: true, force: true })
    rooms.delete(dir)
    throw e
  }
}
