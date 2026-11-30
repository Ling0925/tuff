import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { closeDb, makeOwner, addPerson, makeProject, bearerFor } from './helpers.js'
import { app } from '../src/http/routes.js'
import { closeRealtime } from '../src/realtime.js'
import { bodyHtml, fileNameOf } from '../src/docHtml.js'

/* A written document downloaded as Markdown or a page. */
after(async () => {
  await closeRealtime()
  await closeDb()
})

const as = (token: string) => (method: string, path: string, body?: unknown) =>
  app.request(path, {
    method,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')
async function upload(token: string, path: string, name: string): Promise<string> {
  const form = new FormData()
  form.append('file', new File([png], name, { type: 'image/png' }))
  const r = await app.request(path, { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: form })
  assert.equal(r.status, 201, `${path} ${await r.clone().text()}`)
  return ((await r.json()) as { id: string }).id
}

const t = (text: string, marks?: unknown[]) => ({ type: 'text', text, ...(marks ? { marks } : {}) })
const p = (...content: unknown[]) => ({ type: 'paragraph', content })

const BODY = {
  type: 'doc',
  content: [
    { type: 'heading', attrs: { level: 1 }, content: [t('Goals')] },
    p(
      t('Ship '),
      t('this', [{ type: 'bold' }]),
      t(' and read '),
      t('the notes', [{ type: 'link', attrs: { href: 'https://example.com/a(b)' } }]),
    ),
    {
      type: 'bulletList',
      content: [
        { type: 'listItem', content: [p(t('one'))] },
        { type: 'listItem', content: [p(t('two'))] },
      ],
    },
    { type: 'codeBlock', attrs: { language: 'ts' }, content: [t('const a = 1 < 2')] },
    { type: 'callout', attrs: { emoji: '💡', tone: 'blue' }, content: [p(t('Mind the step'))] },
    {
      type: 'details',
      content: [
        { type: 'detailsSummary', content: [t('More')] },
        { type: 'detailsContent', content: [p(t('Folded words'))] },
      ],
    },
    {
      type: 'table',
      content: [
        {
          type: 'tableRow',
          content: [
            { type: 'tableHeader', content: [p(t('Who'))] },
            { type: 'tableHeader', content: [p(t('What'))] },
          ],
        },
        {
          type: 'tableRow',
          content: [
            { type: 'tableCell', content: [p(t('Sam'))] },
            { type: 'tableCell', content: [p(t('Design'))] },
          ],
        },
      ],
    },
  ],
}

test('a written document downloads as Markdown and as a page, named after it', async () => {
  const { ctx, workspaceId, token } = await makeOwner()
  const project = await makeProject(ctx, workspaceId, 'Exports')
  const me = as(token)
  const made = await me('POST', `/api/projects/${project}/files`, { name: 'Q3: plan / "draft"', body: BODY })
  assert.equal(made.status, 201)
  const { id } = (await made.json()) as { id: string }

  const md = await me('GET', `/api/files/${id}/export?format=md`)
  assert.equal(md.status, 200)
  assert.equal(md.headers.get('content-type'), 'text/markdown; charset=utf-8')
  assert.equal(md.headers.get('content-disposition'), `attachment; filename="Q3 plan draft.md"; filename*=UTF-8''Q3%20plan%20draft.md`)
  assert.equal(md.headers.get('x-content-type-options'), 'nosniff')
  const said = await md.text()
  assert.ok(said.startsWith('# Q3: plan / "draft"\n\n## Goals\n'), said)
  assert.match(said, /Ship \*\*this\*\* and read \[the notes\]\(https:\/\/example\.com\/a%28b%29\)/)
  assert.match(said, /- one\n- two/)
  assert.match(said, /```ts\nconst a = 1 < 2\n```/)
  assert.match(said, /> 💡 Mind the step|> \[!TIP\]/)
  assert.match(said, /<details>\n<summary>More<\/summary>\n\nFolded words\n\n<\/details>/)
  assert.match(said, /\| Who \| What \|\n\| --- \| --- \|\n\| Sam \| Design \|/)

  const html = await me('GET', `/api/files/${id}/export?format=html`)
  assert.equal(html.status, 200)
  assert.equal(html.headers.get('content-type'), 'text/html; charset=utf-8')
  assert.equal(
    html.headers.get('content-disposition'),
    `attachment; filename="Q3 plan draft.html"; filename*=UTF-8''Q3%20plan%20draft.html`,
  )
  assert.match(html.headers.get('content-security-policy') ?? '', /default-src 'none'/)
  const page = await html.text()
  assert.match(page, /^<!doctype html>/)
  assert.match(page, /<title>Q3: plan \/ &quot;draft&quot;<\/title>/)
  assert.match(page, /<h2>Goals<\/h2>/)
  assert.match(page, /<strong>this<\/strong>/)
  assert.match(page, /<a href="https:\/\/example\.com\/a\(b\)">the notes<\/a>/)
  assert.match(page, /<ul><li><p>one<\/p><\/li><li><p>two<\/p><\/li><\/ul>/)
  assert.match(page, /<pre><code class="language-ts">const a = 1 &lt; 2<\/code><\/pre>/)
  assert.match(page, /<div class="callout" data-tone="blue"><span class="callout-emoji">💡<\/span>/)
  assert.match(page, /<details open><summary>More<\/summary><div class="toggle-inside"><p>Folded words<\/p><\/div><\/details>/)
  assert.match(page, /<th><p>Who<\/p><\/th>/)
  assert.match(page, /<p class="facts">[^<]+ · version 1<\/p>/)

  /* Neither format, or none: said. */
  const odd = await me('GET', `/api/files/${id}/export?format=docx`)
  assert.equal(odd.status, 400)
  assert.equal((await me('GET', `/api/files/${id}/export`)).status, 400)
})

test('what a body says comes out of the page as words, never as markup', async () => {
  const { ctx, workspaceId, token } = await makeOwner()
  const project = await makeProject(ctx, workspaceId, 'Hostile')
  const me = as(token)
  const evil = {
    type: 'doc',
    content: [
      p(t('<script>alert(1)</script>')),
      p(t('click', [{ type: 'link', attrs: { href: 'javascript:alert(2)' } }])),
      p(t('quoted', [{ type: 'link', attrs: { href: 'https://example.com/"><script>alert(3)</script>' } }])),
      { type: 'callout', attrs: { emoji: '<img src=x onerror=alert(4)>', tone: '"><script>' }, content: [p(t('x'))] },
      { type: 'codeBlock', attrs: { language: '"><script>alert(5)</script>' }, content: [t('</code><script>alert(6)</script>')] },
      {
        type: 'attachment',
        attrs: { fileId: '00000000-0000-0000-0000-000000000000', name: '"><img src=x onerror=alert(7)>', kind: 'image' },
      },
      { type: 'mention', attrs: { label: '<b>Sam</b>' } },
    ],
  }
  const { id } = (await (
    await me('POST', `/api/projects/${project}/files`, { name: '</title><script>alert(8)</script>', body: evil })
  ).json()) as {
    id: string
  }
  const html = await me('GET', `/api/files/${id}/export?format=html`)
  assert.equal(html.status, 200)
  const page = await html.text()
  assert.doesNotMatch(page, /<script/i)
  assert.doesNotMatch(page, /<img/i)
  assert.doesNotMatch(page, /javascript:/i)
  assert.doesNotMatch(page, /<b>/)
  assert.match(page, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/)
  /* A link that runs something is its words alone. */
  assert.match(page, /<p>click<\/p>/)
  assert.match(page, /<title>&lt;\/title&gt;&lt;script&gt;alert\(8\)&lt;\/script&gt;<\/title>/)

  /* And the same of the converter on its own, past anything the server takes in. */
  const raw = bodyHtml(
    {
      type: 'doc',
      content: [
        { type: 'weird', text: '<svg onload=x>' },
        { type: 'heading', attrs: { level: '"><x' }, content: [t('H')] },
      ],
    },
    () => null,
  )
  assert.equal(raw, '&lt;svg onload=x&gt;<h2>H</h2>')
})

test('a picture goes in as its address in Tuff, and into the page as its bytes', async () => {
  const { ctx, workspaceId, token } = await makeOwner()
  const project = await makeProject(ctx, workspaceId, 'Pictures')
  const me = as(token)
  const { id } = (await (
    await me('POST', `/api/projects/${project}/files`, { name: 'With a picture', body: { type: 'doc', content: [] } })
  ).json()) as {
    id: string
  }
  const pic = await upload(token, `/api/projects/${project}/uploads?into=${id}`, 'shot.png')
  const body = { type: 'doc', content: [p(t('Look:')), { type: 'attachment', attrs: { fileId: pic, name: 'shot.png', kind: 'image' } }] }
  assert.equal((await me('PATCH', `/api/files/${id}`, { body })).status, 200)
  const { file } = (await (await me('GET', `/api/files/${pic}`)).json()) as { file: { number: number } }

  const md = await (await me('GET', `/api/files/${id}/export?format=md`)).text()
  /* A link, not an image: the address is a page, and no signed link that dies in an hour. */
  assert.match(md, new RegExp(`\\n\\[shot\\.png\\]\\(http[^)]*/files/${file.number}\\)`))
  assert.doesNotMatch(md, /token=|blob\//)

  const page = await (await me('GET', `/api/files/${id}/export?format=html`)).text()
  assert.match(page, /<img src="data:image\/png;base64,iVBORw0KGgo[^"]*" alt="shot\.png">/)
  assert.match(page, new RegExp(`<figcaption><a href="http[^"]*/files/${file.number}">shot\\.png</a></figcaption>`))
  assert.doesNotMatch(page, /token=|blob\//)
})

test('only a written document downloads, and only for whoever may read it', async () => {
  const { ctx, workspaceId, token } = await makeOwner()
  const project = await makeProject(ctx, workspaceId, 'Rights')
  const me = as(token)
  const make = async (b: unknown) => ((await (await me('POST', `/api/projects/${project}/files`, b)).json()) as { id: string }).id
  const folder = await make({ name: 'Brand', is_folder: true })
  const link = await make({ name: 'Site', url: 'https://example.com' })
  const up = await upload(token, `/api/projects/${project}/uploads`, 'logo.png')
  for (const [what, fid] of [
    ['folder', folder],
    ['link', link],
    ['upload', up],
  ] as const) {
    const r = await me('GET', `/api/files/${fid}/export?format=md`)
    assert.equal(r.status, 409, what)
    assert.equal(((await r.json()) as { error: { code: string } }).error.code, 'not_document', what)
  }

  /* A draft is its author's: somebody else on the project is told nothing is there. */
  const draft = await make({ name: 'Mine alone', body: { type: 'doc', content: [] }, audience: 'author' })
  const sam = await addPerson(ctx, workspaceId, 'member', [project])
  const theirs = as(await bearerFor(sam.actorId, workspaceId))
  assert.equal((await theirs('GET', `/api/files/${draft}/export?format=md`)).status, 404)
  const shared = await make({ name: 'Ours', body: { type: 'doc', content: [p(t('hello'))] } })
  assert.equal((await theirs('GET', `/api/files/${shared}/export?format=html`)).status, 200)

  /* Not on the project: not there. */
  const away = await addPerson(ctx, workspaceId, 'member', [])
  assert.equal((await as(await bearerFor(away.actorId, workspaceId))('GET', `/api/files/${shared}/export?format=md`)).status, 404)

  /* Another workspace's, and one that never was. */
  const other = await makeOwner()
  assert.equal((await as(other.token)('GET', `/api/files/${shared}/export?format=md`)).status, 404)
  assert.equal((await me('GET', '/api/files/00000000-0000-0000-0000-000000000000/export?format=md')).status, 404)
  assert.equal((await me('GET', '/api/files/not-an-id/export?format=md')).status, 404)

  /* Deleted: gone. */
  assert.equal((await me('DELETE', `/api/files/${shared}`)).status < 300, true)
  assert.equal((await me('GET', `/api/files/${shared}/export?format=md`)).status, 404)

  /* Through a token, as reading it is. */
  const tok = (await (await me('POST', '/api/tokens', { name: 'Agent' })).json()) as { token: string }
  const kept = await make({ name: 'For the agent', body: { type: 'doc', content: [p(t('words'))] } })
  const viaToken = await as(tok.token)('GET', `/api/files/${kept}/export?format=md`)
  assert.equal(viaToken.status, 200)
  assert.match(await viaToken.text(), /^# For the agent\n\nwords\n$/)
})

test('a file name keeps what a file system takes', () => {
  assert.equal(fileNameOf('Q3: plan / "draft"', 'Untitled'), 'Q3 plan draft')
  assert.equal(fileNameOf('...hidden', 'Untitled'), 'hidden')
  assert.equal(fileNameOf('  \u0000 ', 'Untitled'), 'Untitled')
  assert.equal(fileNameOf('Сводка за неделю', 'Untitled'), 'Сводка за неделю')
  assert.equal(fileNameOf('x'.repeat(300), 'Untitled').length, 120)
})
