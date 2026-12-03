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
 */
import { randomBytes, timingSafeEqual } from 'node:crypto'
import { createServer, request as httpRequest } from 'node:http'
import { request as httpsRequest } from 'node:https'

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
