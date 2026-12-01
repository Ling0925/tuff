import { test, expect, type Page, type Locator } from '@playwright/test'
import { login, drawnWhole } from './helpers.js'

/**
 * The timeline. A third drawing beside List and
 * Board, on a desk: each task with a date is a bar on a scale of days, from
 * its start to its due date, with today in the middle; a task with a due
 * date only is a diamond. Dragging a bar moves both dates in one request,
 * dragging its right end moves the due date alone, and ⌘Z puts it back. A
 * blocker and the task it blocks are joined by an arrow, and a task dragged
 * out of *No dates* onto a day is given that day as its due date.
 * `TIMELINE_SHOTS` names a folder to keep pictures in.
 */
const SHOTS = process.env.TIMELINE_SHOTS

type Staged = {
  ws: string
  slug: string
  today: string
  tasks: Record<'brief' | 'launch' | 'review' | 'loose', { id: string; number: number; title: string }>
}

/** A project of its own, three dated tasks, one waiting on another, and one with no dates. */
async function stage(page: Page, n: number): Promise<Staged> {
  const ws = new URL(page.url()).pathname.split('/')[1]!
  const made = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    /* Days on this machine's calendar, as the timeline reads them. */
    const day = (by: number) => {
      const d = new Date()
      d.setDate(d.getDate() + by)
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    }
    const p = (await (
      await fetch('/api/projects', { method: 'POST', headers: h, body: JSON.stringify({ name: `Timeline ${n}` }) })
    ).json()) as {
      id: string
      slug: string
    }
    const make = async (title: string, dates: Record<string, string>) => {
      const t = await fetch(`/api/projects/${p.id}/tasks`, { method: 'POST', headers: h, body: JSON.stringify({ title, ...dates }) })
      const { id, number } = (await t.json()) as { id: string; number: number }
      return { id, number, title }
    }
    const brief = await make(`Write the brief ${n}`, { starts_on: day(-1), due_on: day(3) })
    const launch = await make(`Launch ${n}`, { due_on: day(6) })
    const review = await make(`Review the copy ${n}`, { starts_on: day(1), due_on: day(4) })
    const loose = await make(`Pick a name ${n}`, {})
    const blocked = await fetch(`/api/tasks/${launch.id}/blocked-by`, {
      method: 'POST',
      headers: h,
      body: JSON.stringify({ task_id: brief.id }),
    })
    if (!blocked.ok) return { error: `blocked-by ${blocked.status}` }
    return { slug: p.slug, today: day(0), tasks: { brief, launch, review, loose } }
  }, n)
  if ('error' in made) throw new Error(String(made.error))
  return { ws, ...made }
}

/** A task's two dates as the server has them. */
async function datesOf(page: Page, id: string): Promise<{ starts_on: string | null; due_on: string | null }> {
  return page.evaluate(async (id) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const r = await fetch(`/api/tasks/${id}`, { headers: { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1' } })
    const { task } = (await r.json()) as { task: { starts_on: string | null; due_on: string | null } }
    return { starts_on: task.starts_on, due_on: task.due_on }
  }, id)
}

/** A day so many days on from another, as `YYYY-MM-DD`. */
function plus(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** Pull from a point by so many pixels, by the pointer, in steps. */
async function pull(page: Page, x: number, y: number, by: number, hold?: () => Promise<void>) {
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + Math.sign(by) * 10, y, { steps: 2 })
  await page.mouse.move(x + by, y, { steps: 12 })
  if (hold) await hold()
  await page.mouse.up()
}

const bar = (page: Page, id: string): Locator => page.locator(`[data-bar="${id}"]`)

test('the timeline opens whole with today in the middle; bars move by days, ⌘Z puts them back, and No dates gives a due date', async ({
  page,
}) => {
  await login(page)
  const s = await stage(page, Date.now())
  const { brief, launch, review, loose } = s.tasks

  /* Opened from the list by the third segment, whole: the scale's height
     never changes once it is drawn. */
  await page.goto(`/${s.ws}/${s.slug}/tasks`)
  await expect(page.getByTestId('view-timeline')).toBeVisible()
  const heights = await drawnWhole(page, '[data-timeline-scroll] > div', async () => {
    await page.getByTestId('view-timeline').click()
  })
  expect(heights.length, `drawn in pieces: ${heights.join(' → ')}`).toBe(1)
  await expect(page).toHaveURL(/view=timeline/)

  /* Today in the middle of the scale. */
  const scroller = (await page.locator('[data-timeline-scroll]').boundingBox())!
  const centre = (await page.getByTestId('timeline-today-line').boundingBox())!
  const middle = scroller.x + 280 + (scroller.width - 280) / 2
  expect(Math.abs(centre.x + centre.width / 2 - middle)).toBeLessThan(32)

  /* A due date only is a diamond; a start and a due date are a bar. */
  await expect(page.locator(`[data-bar="${launch.id}"][data-kind="diamond"]`)).toBeVisible()
  await expect(page.locator(`[data-bar="${brief.id}"][data-kind="bar"]`)).toBeVisible()

  /* The arrow from the blocker to the task it blocks. */
  await expect(page.locator(`[data-arrow="${brief.id}>${launch.id}"]`)).toHaveCount(1)

  if (SHOTS) await page.screenshot({ path: `${SHOTS}/timeline-weeks.png` })

  /* The body moves both dates, in one request, by whole days. */
  const sent: string[] = []
  page.on('request', (r) => {
    if (r.method() === 'PATCH' && r.url().includes(`/api/tasks/${brief.id}`)) sent.push(r.postData() ?? '')
  })
  const b = (await bar(page, brief.id).boundingBox())!
  await pull(page, b.x + b.width / 2, b.y + b.height / 2, 64, async () => {
    await expect(page.getByTestId('timeline-said')).toContainText('→')
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/timeline-drag.png` })
  })
  await expect.poll(() => datesOf(page, brief.id)).toEqual({ starts_on: plus(s.today, 1), due_on: plus(s.today, 5) })
  expect(sent.length).toBe(1)
  expect(JSON.parse(sent[0]!)).toEqual({ starts_on: plus(s.today, 1), due_on: plus(s.today, 5) })

  /* Its right end moves the due date alone — a day earlier, here, away
     from the scale's edge, which scrolls under a bar carried to it. */
  const r = (await bar(page, review.id).boundingBox())!
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2)
  await pull(page, r.x + r.width - 3, r.y + r.height / 2, -32)
  await expect.poll(() => datesOf(page, review.id)).toEqual({ starts_on: plus(s.today, 1), due_on: plus(s.today, 3) })
  await expect(bar(page, review.id)).toHaveAttribute('data-to', plus(s.today, 3))

  /* ⌘Z puts it back, with another request. */
  await page.keyboard.press('ControlOrMeta+z')
  await expect.poll(() => datesOf(page, review.id)).toEqual({ starts_on: plus(s.today, 1), due_on: plus(s.today, 4) })
  await expect(bar(page, review.id)).toHaveAttribute('data-to', plus(s.today, 4))

  /* Months: a day is eight pixels, and the bars are still there. */
  await page.getByTestId('timeline-months').click()
  await expect(bar(page, brief.id)).toBeVisible()
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/timeline-months.png` })
  await page.getByTestId('timeline-weeks').click()

  /* From No dates onto a day: that day is its due date. The panel lies
     over the right of the scale, so the day is one left of it. */
  await page.getByTestId('timeline-no-dates').click()
  const row = page.locator(`[data-loose="${loose.number}"]`)
  await expect(row).toBeVisible()
  const from = (await row.boundingBox())!
  const panel = (await page.getByTestId('timeline-no-dates-panel').boundingBox())!
  const line = (await page.getByTestId('timeline-today-line').boundingBox())!
  const x = Math.min(panel.x - 48, line.x + line.width / 2)
  /* Which day that is, counted from today's, which the line is in the middle of. */
  const onto = Math.floor((x - (line.x + line.width / 2 - 16)) / 32)
  await page.mouse.move(from.x + 40, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(from.x + 20, from.y + from.height / 2 + 10, { steps: 3 })
  await page.mouse.move(x, scroller.y + 120, { steps: 16 })
  await page.mouse.up()
  await expect.poll(() => datesOf(page, loose.id)).toEqual({ starts_on: null, due_on: plus(s.today, onto) })
  await expect(page.locator(`[data-bar="${loose.id}"][data-kind="diamond"]`)).toBeVisible()
})
