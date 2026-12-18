import { test, expect } from '@playwright/test'
import { drawnWhole, login, openProject } from './helpers.js'

/*
 * A project's home.
 *
 * Off for a new project, which opens on its first tool. Turned on in the
 * project's Settings, the project's row opens a page of cards, one per
 * tool, drawn whole; a card's head opens its tool, a row opens the thing
 * it names, and `0` comes back. Turned off, the row opens the first tool
 * again.
 */
test('turned on in Settings, the project opens on its cards; a head opens the tool, a row the thing; off, it opens the first tool', async ({
  page,
}) => {
  await login(page)
  const stamp = Date.now()
  const name = `Home ${stamp}`
  const task = `Ship the site ${stamp}`
  const post = `We launch Monday ${stamp}`
  const made = await page.evaluate(
    async ({ name, task, post }) => {
      const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
      const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
      const send = async (path: string, body: unknown) => {
        const r = await fetch(path, { method: 'POST', headers: h, body: JSON.stringify(body) })
        if (!r.ok) throw new Error(`${path} ${r.status}`)
        return (await r.json()) as { id: string }
      }
      const p = await send('/api/projects', { name })
      const lists = (await (await fetch(`/api/projects/${p.id}/lists`, { headers: h })).json()) as { lists: { id: string }[] }
      const list = lists.lists[0] ?? (await send(`/api/projects/${p.id}/lists`, { name: 'To do' }))
      await send(`/api/projects/${p.id}/tasks`, { title: task, list_id: list.id })
      const doc = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'See you there.' }] }] }
      await send(`/api/projects/${p.id}/posts`, { title: post, body: doc })
      return { id: p.id }
    },
    { name, task, post },
  )
  await page.reload()

  /* Off: the project opens on its first tool, as it always has. */
  await openProject(page, name)
  await expect(page).toHaveURL(/\/tasks(\?|$)/)
  await expect(page.getByTestId('project-home')).toHaveCount(0)

  /* Turned on in its Settings. */
  await page.getByTestId('tool-settings').click()
  const toggle = page.getByTestId('project-home-switch')
  await expect(toggle).toBeVisible({ timeout: 15_000 })
  await expect(toggle).not.toBeChecked()
  const saved = page.waitForResponse((r) => r.request().method() === 'PATCH' && r.url().includes(`/api/projects/${made.id}`) && r.ok())
  await toggle.click()
  await expect(toggle).toBeChecked()
  await saved
  /* Enabled again once the app has read its projects back, so the
     project's row knows its home is on. */
  await expect(toggle).toBeEnabled({ timeout: 15_000 })

  /* The project's row opens the home, drawn whole: the cards' height never
     changes after it first appears. */
  const row = page.locator('aside [data-project]').filter({ hasText: name }).first()
  const heights = await drawnWhole(page, '[data-testid="project-home"] [data-testid="home-card-tasks"]', async () => {
    await row.hover()
    await row.click()
  })
  expect(heights.length, `the card's heights: ${heights.join(', ')}`).toBe(1)
  await expect(page).toHaveURL(/\/home(\?|$)/)
  const home = page.getByTestId('project-home')
  for (const tool of ['tasks', 'messages', 'calendar', 'files', 'posts']) await expect(home.getByTestId(`home-card-${tool}`)).toBeVisible()
  await expect(home.getByTestId('home-card-tasks')).toContainText(task, { timeout: 15_000 })
  await expect(home.getByTestId('home-card-posts')).toContainText(post)

  /* A card's head opens its tool. */
  await home.getByTestId('home-card-head-posts').click()
  await expect(page).toHaveURL(/\/posts(\?|$)/)
  await expect(page.getByTestId('project-home')).toHaveCount(0)

  /* `0` comes back to the home. */
  await page.keyboard.press('0')
  await expect(page).toHaveURL(/\/home(\?|$)/)

  /* A row opens the thing it names, at its own address. */
  await page.getByTestId('home-card-tasks').getByTestId('home-row').filter({ hasText: task }).click()
  await expect(page).toHaveURL(/\/tasks\/\d+/)

  /* Turned off: the home's address settles on the first tool. */
  await page.getByTestId('tool-settings').click()
  await expect(toggle).toBeChecked({ timeout: 15_000 })
  const off = page.waitForResponse((r) => r.request().method() === 'PATCH' && r.url().includes(`/api/projects/${made.id}`) && r.ok())
  await toggle.click()
  await expect(toggle).not.toBeChecked()
  await off
  const base = page.url().replace(/\/settings.*$/, '')
  await page.goto(`${base}/home`)
  await expect(page).toHaveURL(/\/tasks(\?|$)/, { timeout: 15_000 })
  await expect(page.getByTestId('project-home')).toHaveCount(0)
})
