import { test, expect, type Page } from '@playwright/test'
import { add, drawnWhole, login, openProject } from './helpers.js'

/*
 * A code block in Mermaid is drawn as its diagram:
 * in a document, with Diagram and Code on its bar; a broken one
 * is its code and a line saying why; a hostile one runs nothing; and
 * without the chunk it is its code.
 */

const FLOW = 'flowchart LR\n  A[Start] --> B[Done]'
const BROKEN = 'flowchart LR\n  A[Start] -->'

type Block = { type: string; attrs?: Record<string, unknown>; content?: { type: 'text'; text: string }[] }
const mermaid = (text: string): Block => ({ type: 'codeBlock', attrs: { language: 'mermaid' }, content: [{ type: 'text', text }] })
const para = (text: string): Block => ({ type: 'paragraph', content: [{ type: 'text', text }] })

/** What the page has been refused by its policy, and whether anything a diagram carried ran. */
async function watch(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { refused: string[] }
    w.refused = []
    document.addEventListener('securitypolicyviolation', (e) =>
      w.refused.push(`${e.violatedDirective} ${e.blockedURI} at ${e.sourceFile}:${e.lineNumber}:${e.columnNumber}`),
    )
  })
}

/*
 * What the policy refused, but for zod's own probe: zod tries `new
 * Function('')` once, inside a try, to learn whether it may compile its
 * parsers, and goes on without when refused — the app did that before any
 * diagram, from the app's own chunk. Anything from Mermaid's chunks, any
 * inline script or handler, any frame or address, is kept.
 */
async function refused(page: Page): Promise<string[]> {
  const all = await page.evaluate(() => (window as unknown as { refused: string[] }).refused)
  return all.filter((r) => !/^script-src eval at https?:\/\/[^/]+\/assets\/(?!later\/)[\w.-]+\.js:/.test(r))
}

/** A document of the project, made through the API as the person signed in, and opened. */
async function openDoc(page: Page, project: string, content: Block[]) {
  const name = `Diagram ${Date.now()}`
  await page.evaluate(
    async ({ project, name, content }) => {
      const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
      const headers = { 'x-api-version': '1', authorization: `Bearer ${s.access_token}`, 'content-type': 'application/json' }
      const { projects } = (await (await fetch('/api/projects', { headers })).json()) as { projects: { id: string; name: string }[] }
      const p = projects.find((x) => x.name === project)!
      await fetch(`/api/projects/${p.id}/files`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ name, audience: 'project', body: { type: 'doc', content } }),
      })
    },
    { project, name, content },
  )
  await page.getByTestId('tool-files').click()
  await page.locator('[data-file]').filter({ hasText: name }).first().locator('[data-open-file]').click()
  await expect(page.getByTestId('file-name')).toHaveValue(name, { timeout: 15_000 })
  return { body: page.getByTestId('file-body'), name }
}

/** The SVG inside a picture's address, as text. */
const svgOf = (src: string | null) => decodeURIComponent((src ?? '').replace(/^data:image\/svg\+xml;charset=utf-8,/, ''))

test('a Mermaid block in a document is drawn, shows its code on Code, and a broken one says why', async ({ page }) => {
  await watch(page)
  await login(page)
  await openProject(page, 'Website')
  const { body, name } = await openDoc(page, 'Website', [para('The flow:'), mermaid(FLOW), mermaid(BROKEN), para('End.')])

  const blocks = body.locator('[data-diagram-block]')
  await expect(blocks).toHaveCount(2)
  const flow = blocks.first()
  const broken = blocks.nth(1)

  // Drawn: a picture of the diagram, its code out of sight, its size given.
  const picture = flow.locator('[data-diagram-picture]')
  await expect(picture).toBeVisible({ timeout: 20_000 })
  await expect(flow.locator('pre')).toBeHidden()
  expect(await picture.getAttribute('src')).toMatch(/^data:image\/svg\+xml/)
  expect(Number(await picture.getAttribute('width'))).toBeGreaterThan(0)
  expect(await picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true)
  const svg = svgOf(await picture.getAttribute('src'))
  expect(svg).toContain('Start')
  expect(svg).toContain('Done')
  // Never wider than the block.
  const pic = await picture.boundingBox()
  const box = await flow.boundingBox()
  expect(pic!.width).toBeLessThanOrEqual(box!.width)

  // Code: the source, with the caret in it; Diagram: the picture again.
  await flow.hover()
  const bar = flow.locator('[data-code-bar]')
  await expect(bar.getByTestId('code-language')).toContainText('Mermaid')
  await expect(bar.locator('[data-view="diagram"]')).toHaveAttribute('aria-checked', 'true')
  await bar.locator('[data-view="code"]').click()
  await expect(flow.locator('pre')).toBeVisible()
  await expect(flow.locator('pre')).toContainText('A[Start] --> B[Done]')
  await expect(picture).toHaveCount(0)
  await expect(bar.locator('[data-view="code"]')).toHaveAttribute('aria-checked', 'true')
  await bar.locator('[data-view="diagram"]').click()
  await expect(flow.locator('[data-diagram-picture]')).toBeVisible()
  await expect(flow.locator('pre')).toBeHidden()

  // Broken: its code, and the line under it — never a blank.
  await expect(broken.locator('[data-diagram-error]')).toContainText("Couldn't draw this diagram.", { timeout: 20_000 })
  await expect(broken.locator('pre')).toBeVisible()
  await expect(broken.locator('pre')).toContainText('A[Start] -->')
  await expect(broken.locator('[data-diagram-picture]')).toHaveCount(0)

  // The theme turned: drawn again in it.
  const light = await flow.locator('[data-diagram-picture]').getAttribute('src')
  await page.evaluate(() => {
    document.documentElement.dataset.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  })
  await expect(flow.locator('[data-diagram-picture]')).not.toHaveAttribute('src', light!, { timeout: 10_000 })

  // Opened again, the diagram is there from the first frame: one height.
  await page.getByTestId('tool-tasks').click()
  await expect(page.getByTestId('file-body')).toHaveCount(0)
  const heights = await drawnWhole(page, '[data-testid="file-body"] [data-diagram-block]', async () => {
    await page.getByTestId('tool-files').click()
    await page.locator('[data-file]').filter({ hasText: name }).first().locator('[data-open-file]').click()
  })
  expect(heights.length, `the diagram moved as it came back: ${heights.join(' → ')}`).toBe(1)

  expect(await refused(page)).toEqual([])
  /* What a flowchart fetched of Mermaid, for the spec's account of its weight. */
  const fetched = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .filter((r) => r.name.includes('/assets/later/'))
      .map((r) => `${new URL(r.name).pathname} ${(r as PerformanceResourceTiming).encodedBodySize}`),
  )
  console.log(`mermaid fetched:\n${fetched.join('\n')}`)
})

test('a diagram written to run something runs nothing, in a description and a comment', async ({ page }) => {
  await watch(page)
  await login(page)
  const stamp = Date.now()
  await add(page, 'new-project', `Hostile ${stamp}`)
  await openProject(page, `Hostile ${stamp}`)
  const payload = [
    'flowchart TD',
    '  A["<img src=x onerror=window.ran=1>"] --> B["<script>window.ran=2</script>"]',
    '  B --> C["<a href=javascript:window.ran=3>go</a>"]',
    '  C --> D["<svg onload=window.ran=4>"]',
    '  click A "javascript:window.ran=5"',
    '  click B call ran()',
  ].join('\n')
  const directive = `%%{init: {"securityLevel": "loose", "htmlLabels": true, "dompurifyConfig": {"ADD_TAGS": ["script"]}}}%%\n${payload}`

  // Into a description and a comment, through the API: the editor's view and the read one.
  const made = await page.evaluate(
    async ({ project, title, payload, directive }) => {
      const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
      const headers = { 'x-api-version': '1', authorization: `Bearer ${s.access_token}`, 'content-type': 'application/json' }
      const { projects } = (await (await fetch('/api/projects', { headers })).json()) as { projects: { id: string; name: string }[] }
      const p = projects.find((x) => x.name === project)!
      const block = (text: string) => ({ type: 'codeBlock', attrs: { language: 'mermaid' }, content: [{ type: 'text', text }] })
      const t = await fetch(`/api/projects/${p.id}/tasks`, { method: 'POST', headers, body: JSON.stringify({ title }) })
      if (!t.ok) return `task ${t.status}`
      const { id } = (await t.json()) as { id: string }
      const body = { type: 'doc', content: [block(payload)] }
      const b = await fetch(`/api/tasks/${id}`, { method: 'PATCH', headers, body: JSON.stringify({ body }) })
      if (!b.ok) return `body ${b.status}`
      const c = await fetch(`/api/tasks/${id}/comments`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ body: { type: 'doc', content: [block(directive)] } }),
      })
      return c.ok ? 'ok' : `comment ${c.status}`
    },
    { project: `Hostile ${stamp}`, title: `Payload ${stamp}`, payload, directive },
  )
  expect(made).toBe('ok')
  await page.reload()
  await page
    .locator('[data-open-task]')
    .filter({ hasText: `Payload ${stamp}` })
    .click()
  await expect(page.getByTestId('task-body')).toBeVisible({ timeout: 15_000 })

  const description = page.getByTestId('task-body').locator('[data-diagram-block]')
  const comment = page.locator('[data-code-block][data-read][data-diagram-block]')
  await expect(description).toHaveCount(1, { timeout: 15_000 })
  await expect(comment).toHaveCount(1, { timeout: 15_000 })
  // The labels are sanitised, not refused: the description is still drawn.
  await expect(description.locator('[data-diagram-picture]')).toBeVisible({ timeout: 20_000 })
  for (const block of [description, comment]) {
    await block.scrollIntoViewIfNeeded()
    // Drawn, or saying why — either way, no blank.
    await expect(block.locator('[data-diagram-picture], [data-diagram-error]').first()).toBeVisible({ timeout: 20_000 })
    const src = await block
      .locator('[data-diagram-picture]')
      .getAttribute('src', { timeout: 1000 })
      .catch(() => null)
    if (src) {
      const svg = svgOf(src)
      expect(svg, 'a script in the picture').not.toMatch(/<script/i)
      expect(svg, 'a handler in the picture').not.toMatch(/\son[a-z]+\s*=/i)
      expect(svg, 'a javascript: address in the picture').not.toMatch(/javascript:/i)
      expect(svg, 'HTML labels in the picture').not.toMatch(/<foreignObject/i)
    }
    // Pressing on it does nothing it carried.
    await block.locator('[data-diagram-picture], [data-diagram-error]').first().click()
  }
  await page.waitForTimeout(500)

  // Nothing ran, and nothing that could was put in the page.
  expect(await page.evaluate(() => (window as unknown as { ran?: unknown }).ran)).toBeUndefined()
  const active = await page.evaluate(() => {
    const out: string[] = []
    for (const el of document.querySelectorAll('[data-code-block] *')) {
      if (el.localName === 'script' || el.localName === 'iframe' || el.localName === 'foreignobject') out.push(el.localName)
      for (const a of el.attributes) if (/^on/i.test(a.name) || /javascript:/i.test(a.value)) out.push(`${el.localName} ${a.name}`)
    }
    return out
  })
  expect(active).toEqual([])
  expect(await refused(page)).toEqual([])
})

test.describe('offline', () => {
  /* The worker answers `/assets/` itself, and a route does not see what a
     worker fetched — so it is kept out, and the chunk is refused here. */
  test.use({ serviceWorkers: 'block' })

  test('without the diagram chunk — offline — a Mermaid block is its code', async ({ page }) => {
    const asked: string[] = []
    await page.route('**/assets/later/**', (r) => {
      asked.push(r.request().url())
      return r.abort('internetdisconnected')
    })
    await login(page)
    await openProject(page, 'Website')
    const { body } = await openDoc(page, 'Website', [mermaid(FLOW)])
    const block = body.locator('[data-diagram-block]')
    await expect(block.locator('pre')).toContainText('A[Start] --> B[Done]', { timeout: 15_000 })
    await expect.poll(() => asked.length, { timeout: 10_000 }).toBeGreaterThan(0)
    await page.waitForTimeout(1000)
    await expect(block.locator('pre')).toBeVisible()
    await expect(block.locator('[data-diagram-picture]')).toHaveCount(0)
    await expect(block.locator('[data-diagram-error]')).toHaveCount(0)
  })
})

test('nothing of Mermaid is fetched for a page with no diagram', async ({ page }) => {
  const later: string[] = []
  /* The context's, so the service worker keeping the app's files is heard too. */
  page.context().on('request', (r) => {
    if (r.url().includes('/assets/later/')) later.push(r.url())
  })
  await login(page)
  await openProject(page, 'Website')
  await openDoc(page, 'Website', [
    para('No diagram here.'),
    { type: 'codeBlock', attrs: { language: 'ts' }, content: [{ type: 'text', text: 'const a = 1' }] },
  ])
  await page.waitForTimeout(1500)
  expect(later).toEqual([])
})
