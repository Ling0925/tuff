import { test, expect, type Page } from '@playwright/test'
import { drawnWhole, login } from './helpers.js'

/**
 * What was shared in a room. A panel
 * where a thread stands, with its own address, three tabs, and a row that
 * opens the room at the message it came in.
 */

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAFAAAAAoCAIAAADmAupWAAAATklEQVR4nO3PAQ3AIADAMEAO5hCMmbv4k71VsM197viT9XXA2wzXGa4zXGe4znCd4TrDdYbrDNcZrjNcZ7jOcJ3hOsN1husM1xmuM1z3AL/zAcRgtCDyAAAAAElFTkSuQmCC',
  'base64',
)

type Room = { ws: string; room: string; pic: string; doc: string; linked: string; url: string }

/* A project of its own, through the API, its channel holding a picture, a
   file, a link, and enough said after them that the link is off the screen. */
async function roomWithThings(page: Page): Promise<Room> {
  const token = await page.evaluate(() => JSON.parse(localStorage.getItem('session')!).access_token as string)
  const h = { authorization: `Bearer ${token}`, 'x-api-version': '1' }
  const json = { ...h, 'content-type': 'application/json' }
  const made = await page.request.post('/api/projects', { headers: json, data: { name: `Shared ${Date.now()}` } })
  expect(made.ok()).toBe(true)
  const { id } = (await made.json()) as { id: string }
  const all = (await (await page.request.get('/api/conversations', { headers: h })).json()) as {
    conversations: { id: string; project_id: string | null }[]
  }
  const room = all.conversations.find((c) => c.project_id === id)!.id
  const up = async (name: string, mimeType: string, buffer: Buffer) => {
    const r = await page.request.post(`/api/conversations/${room}/uploads`, { headers: h, multipart: { file: { name, mimeType, buffer } } })
    expect(r.ok()).toBe(true)
    return ((await r.json()) as { id: string }).id
  }
  const say = async (content: unknown[]) => {
    const r = await page.request.post(`/api/conversations/${room}/messages`, { headers: json, data: { body: { type: 'doc', content } } })
    expect(r.ok()).toBe(true)
    return ((await r.json()) as { id: string }).id
  }
  const pic = await up('shot.png', 'image/png', PNG)
  const doc = await up(`notes-${Date.now()}.txt`, 'text/plain', Buffer.from('hello'))
  await say([
    { type: 'attachment', attrs: { fileId: pic, name: 'shot.png', kind: 'image', pixelWidth: 80, pixelHeight: 40 } },
    { type: 'attachment', attrs: { fileId: doc, name: 'notes.txt', kind: 'file' } },
  ])
  const url = `https://example.com/shared-${Date.now()}`
  const linked = await say([{ type: 'paragraph', content: [{ type: 'text', text: `The brief is at ${url} for now` }] }])
  /* Four lines each, so forty of them are well past any window's height. */
  const lines = (i: number) => [0, 1, 2, 3].map((n) => ({ type: 'paragraph', content: [{ type: 'text', text: `Later line ${i}.${n}` }] }))
  for (let i = 0; i < 40; i++) await say(lines(i))
  const ws = new URL(page.url()).pathname.split('/')[1]!
  return { ws, room, pic, doc, linked, url }
}

test('a room’s media, files and links open beside it, each tab an address, and a link opens its message', async ({ page }) => {
  test.setTimeout(90_000)
  await page.setViewportSize({ width: 1600, height: 900 })
  await login(page)
  const r = await roomWithThings(page)
  await page.goto(`/${r.ws}/chat/${r.room}`)
  await expect(page.locator('[data-history] [data-message]').filter({ hasText: 'Later line 39.3' })).toBeVisible({ timeout: 20_000 })

  /* Opened whole: its height never changes once it is on the screen. */
  const heights = await drawnWhole(page, '[data-shared]', () => page.getByTestId('open-shared').click())
  expect(heights).toHaveLength(1)
  await expect(page).toHaveURL(new RegExp(`/chat/${r.room}/shared$`))
  // Beside the room, which stays.
  await expect(page.locator('[data-history]')).toBeVisible()

  const tile = page.locator(`[data-shared] [data-shared-item="${r.pic}"]`)
  await expect(tile.locator('img')).toBeVisible()
  await tile.click()
  await expect(page.locator('[data-lightbox]')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-lightbox]')).toHaveCount(0)

  await page.getByTestId('shared-tab-files').click()
  await expect(page).toHaveURL(new RegExp(`/chat/${r.room}/shared\\?kind=files$`))
  await expect(page.locator(`[data-shared] [data-shared-item="${r.doc}"]`)).toBeVisible()
  await expect(page.locator(`[data-shared] [data-shared-item="${r.pic}"]`)).toHaveCount(0)

  await page.getByTestId('shared-tab-links').click()
  await expect(page).toHaveURL(new RegExp(`/chat/${r.room}/shared\\?kind=links$`))
  const row = page.locator(`[data-shared] [data-shared-go="${r.linked}"]`)
  await expect(row).toContainText(r.url)
  await expect(page.locator(`[data-shared] a[href="${r.url}"]`)).toHaveAttribute('target', '_blank')

  /* Back walks the tabs. */
  await page.goBack()
  await expect(page).toHaveURL(new RegExp(`/chat/${r.room}/shared\\?kind=files$`))
  await page.goForward()
  await expect(row).toBeVisible()

  /* The row opens the room at its message, lit, and the list stays. */
  const message = page.locator(`[data-history] [data-message-id="${r.linked}"]`)
  /* At the newest message, as a reader who has been talking here is. */
  await page.locator('[data-history]').evaluate((h) => {
    h.scrollTop = h.scrollHeight
  })
  await expect(message).not.toBeInViewport()
  await row.click()
  await expect(message).toBeInViewport()
  await expect(page.locator('[data-shared]')).toBeVisible()

  await page.getByTestId('close-shared').click()
  await expect(page.locator('[data-shared]')).toHaveCount(0)
  await expect(page).toHaveURL(new RegExp(`/chat/${r.room}$`))
})

test('a thread opened closes it, and it opened closes the thread', async ({ page }) => {
  test.setTimeout(60_000)
  await page.setViewportSize({ width: 1600, height: 900 })
  await login(page)
  const r = await roomWithThings(page)
  await page.goto(`/${r.ws}/chat/${r.room}/shared?kind=links`)
  await expect(page.locator('[data-shared]')).toBeVisible({ timeout: 20_000 })
  const last = page.locator('[data-history] [data-message]').filter({ hasText: 'Later line 39.3' })
  await last.hover()
  await last.getByTestId('reply-in-thread').click()
  await expect(page.locator('[data-thread]')).toBeVisible()
  await expect(page.locator('[data-shared]')).toHaveCount(0)
  await expect(page).toHaveURL(new RegExp(`/chat/${r.room}$`))
  await page.getByTestId('open-shared').click()
  await expect(page.locator('[data-shared]')).toBeVisible()
  await expect(page.locator('[data-thread]')).toHaveCount(0)
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('it is a screen over the room, and a row goes back to the room at its message', async ({ page }) => {
    test.setTimeout(90_000)
    await login(page)
    const r = await roomWithThings(page)
    await page.goto(`/${r.ws}/chat/${r.room}/shared?kind=links`)
    await expect(page.locator('[data-shared]')).toBeVisible({ timeout: 20_000 })
    await expect(page.locator('[data-history]')).toBeHidden()
    const row = page.locator(`[data-shared] [data-shared-go="${r.linked}"]`)
    await expect(row).toContainText(r.url)
    await row.click()
    await expect(page.locator('[data-shared]')).toHaveCount(0)
    await expect(page).toHaveURL(new RegExp(`/chat/${r.room}$`))
    await expect(page.locator(`[data-history] [data-message-id="${r.linked}"]`)).toBeInViewport()
  })
})
