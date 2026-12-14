import { test, expect } from '@playwright/test'
import { drawnWhole, login } from './helpers.js'

/**
 * Reports. The path a manager walks: the row under
 * My Tasks, the people with their open and overdue work, a lens changed by
 * the control and by the address, a person's overdue number pressed through
 * to their tasks, a task opened, and back to where they were. Who may open
 * it and what is counted are the server's tests (`reports.test.ts`).
 */
test('Reports: by person, by lens, through to a person and a task, and back', async ({ page }) => {
  await login(page)
  const stamp = Date.now()

  /* An overdue task on me and an upcoming one on nobody, in Website. */
  const made = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    const me = (await (await fetch('/api/me', { headers: h })).json()) as { actor: { id: string }; workspace: { slug: string } }
    const projects = (await (await fetch('/api/projects', { headers: h })).json()) as { projects: { id: string; name: string }[] }
    const p = projects.projects.find((x) => x.name === 'Website')!
    for (const body of [
      { title: `Late report ${n}`, due_on: '2020-01-02', assignee_ids: [me.actor.id] },
      { title: `Nobody's report ${n}`, due_on: '2099-01-02' },
    ]) {
      const t = await fetch(`/api/projects/${p.id}/tasks`, { method: 'POST', headers: h, body: JSON.stringify(body) })
      if (!t.ok) return { error: `task ${t.status}` }
    }
    return { me: me.actor.id, ws: me.workspace.slug }
  }, stamp)
  expect(made, JSON.stringify(made)).toHaveProperty('me')
  const { me, ws } = made as { me: string; ws: string }

  /* The row right under My Tasks, opened whole. */
  const door = page.getByTestId('nav-reports')
  await expect(door).toBeVisible()
  await door.hover()
  await page.waitForTimeout(400)
  const heights = await drawnWhole(page, '[data-reports-list]', () => door.click())
  expect(heights).toHaveLength(1)
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports$`))
  await expect(page.getByTestId('lens-people')).toBeVisible()
  // The owner reads every project, so there is no line saying it is a slice.
  await expect(page.locator('[data-reports-slice]')).toHaveCount(0)

  /* Me, with at least the one overdue task, and the work nobody has at the foot. */
  const mine = page.locator(`[data-report-person="${me}"]`)
  await expect(mine).toBeVisible()
  const late = mine.locator('button[data-overdue]')
  await expect(late).toBeVisible()
  expect(Number(await late.getAttribute('data-overdue'))).toBeGreaterThanOrEqual(1)
  await expect(page.locator('[data-report-nobody]')).toBeVisible()

  /* A lens by the control, drawn whole: the address says it. */
  const upcoming = await drawnWhole(page, '[data-reports-list="upcoming"]', () => page.getByTestId('lens-upcoming').click())
  expect(upcoming).toHaveLength(1)
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports\\?view=upcoming$`))
  await expect(page.locator('[data-report-task]').filter({ hasText: `Nobody's report ${stamp}` })).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports$`))
  await expect(mine).toBeVisible()

  /* And by the address. */
  await page.goto(`/${ws}/reports?view=unassigned`)
  await expect(page.locator('[data-reports-list="unassigned"]')).toBeVisible({ timeout: 15_000 })
  await expect(page.locator('[data-report-task]').filter({ hasText: `Nobody's report ${stamp}` })).toBeVisible()
  await expect(page.locator('[data-report-task]').filter({ hasText: `Late report ${stamp}` })).toHaveCount(0)
  await page.getByTestId('lens-people').click()
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports$`))

  /* My overdue number: the Overdue list, narrowed to me, drawn whole. */
  const narrowed = await drawnWhole(page, `[data-reports-list="overdue:${me}"]`, () => mine.locator('button[data-overdue]').click())
  expect(narrowed).toHaveLength(1)
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports\\?view=overdue&who=${me}$`))
  await expect(page.locator(`[data-report-who="${me}"]`)).toBeVisible()
  const task = page.locator('[data-report-task]').filter({ hasText: `Late report ${stamp}` })
  await expect(task).toBeVisible()
  await expect(page.locator('[data-report-task]').filter({ hasText: `Nobody's report ${stamp}` })).toHaveCount(0)

  /* Through to the task, and back to the list it came from. */
  await task.click()
  await expect(page).toHaveURL(new RegExp(`/${ws}/website/tasks/\\d+`))
  await expect(page.getByText(`Late report ${stamp}`).first()).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports\\?view=overdue&who=${me}$`))
  await expect(task).toBeVisible()

  /* Back to everyone, then through to a person's page, and back. */
  const everyone = await drawnWhole(page, '[data-reports-list="overdue"]', () => page.locator(`[data-report-who="${me}"]`).click())
  expect(everyone).toHaveLength(1)
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports\\?view=overdue$`))
  await page.getByTestId('lens-people').click()
  await mine.locator('[data-open-line]').click()
  await expect(page).toHaveURL(new RegExp(`/${ws}/members/${me}$`))
  await page.goBack()
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports$`))
  await expect(mine).toBeVisible()
})

/* Who is not offered it — a member the owner keeps the Members screen from —
   is walked in `stage5.spec.ts`, beside the Members screen's own door. */

/* The palette offers the door the column does, from the same answer. */
test('Reports from the palette', async ({ page }) => {
  await login(page)
  await page.keyboard.press('ControlOrMeta+k')
  await page.getByTestId('palette-input').fill('Reports')
  const row = page.getByTestId('palette-row').filter({ hasText: 'Reports' }).first()
  await expect(row).toBeVisible()
  await row.click()
  await expect(page).toHaveURL(/\/reports$/)
  await expect(page.locator('[data-reports-list="people"]')).toBeVisible({ timeout: 15_000 })
})
