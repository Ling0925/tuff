import { test, expect } from '@playwright/test'
import { drawnWhole, login } from './helpers.js'

/**
 * Reports. The path a manager walks: the row under
 * My Tasks, the dashboard drawn whole with its numbers, a tile pressed
 * through to its list and Back, a workload segment through to one person's
 * list, a deadline's dot through to the task, and a list's address
 * reloaded. Who may open it and what is counted are the server's tests
 * (`reports.test.ts`).
 */
test('Reports: the numbers, a tile, a workload segment, a deadline, and back', async ({ page }) => {
  test.setTimeout(60_000)
  await login(page)
  const stamp = Date.now()

  /* An overdue task on me, one due tomorrow on nobody, both in Website. */
  const made = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    const me = (await (await fetch('/api/me', { headers: h })).json()) as { actor: { id: string }; workspace: { slug: string } }
    const projects = (await (await fetch('/api/projects', { headers: h })).json()) as { projects: { id: string; name: string }[] }
    const p = projects.projects.find((x) => x.name === 'Website')!
    const tomorrow = new Date(Date.now() + 86_400_000)
    const day = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`
    const ids: string[] = []
    for (const body of [
      { title: `Late report ${n}`, due_on: '2020-01-02', assignee_ids: [me.actor.id] },
      { title: `Nobody's report ${n}`, due_on: day },
    ]) {
      const t = await fetch(`/api/projects/${p.id}/tasks`, { method: 'POST', headers: h, body: JSON.stringify(body) })
      if (!t.ok) return { error: `task ${t.status}` }
      ids.push(((await t.json()) as { id: string }).id)
    }
    return { me: me.actor.id, ws: me.workspace.slug, late: ids[0]!, soon: ids[1]! }
  }, stamp)
  expect(made, JSON.stringify(made)).toHaveProperty('me')
  const { me, ws, soon } = made as { me: string; ws: string; late: string; soon: string }

  /* The row right under My Tasks, opened whole, with its numbers in it. */
  const door = page.getByTestId('nav-reports')
  await expect(door).toBeVisible()
  await door.hover()
  await page.waitForTimeout(400)
  const heights = await drawnWhole(page, '[data-reports-dashboard]', () => door.click())
  expect(heights).toHaveLength(1)
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports$`))
  // The owner reads every project, so there is no line saying it is a slice.
  await expect(page.locator('[data-reports-slice]')).toHaveCount(0)
  for (const tile of ['open', 'overdue', 'week', 'unassigned', 'done']) {
    await expect(page.locator(`[data-report-tile="${tile}"]`)).toBeVisible()
  }
  const overdueTile = page.locator('[data-report-tile="overdue"]')
  expect(Number(await overdueTile.getAttribute('data-count'))).toBeGreaterThanOrEqual(1)
  expect(Number(await page.locator('[data-report-tile="unassigned"]').getAttribute('data-count'))).toBeGreaterThanOrEqual(1)
  for (const card of ['workload', 'weeks', 'projects', 'next']) {
    await expect(page.locator(`[data-report-card="${card}"]`)).toBeVisible()
  }

  /* A tile: its list in place of the charts, drawn whole, the tile lit; Back to the charts. */
  const listed = await drawnWhole(page, '[data-reports-list="overdue"]', () => overdueTile.click())
  expect(listed).toHaveLength(1)
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports\\?view=overdue$`))
  await expect(overdueTile).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('[data-reports-dashboard]')).toHaveCount(0)
  await expect(page.locator('[data-report-task]').filter({ hasText: `Late report ${stamp}` })).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports$`))
  await expect(page.locator('[data-reports-dashboard]')).toBeVisible()
  await expect(overdueTile).toHaveAttribute('aria-pressed', 'false')

  /* My overdue segment in Workload: the Overdue list, narrowed to me. */
  const workload = page.locator('[data-report-card="workload"]')
  const mine = workload.locator(`[data-workload-row="${me}"]`)
  if ((await mine.count()) === 0) await workload.locator('[data-report-more]').click()
  const segment = mine.locator('[data-part="overdue"]')
  await expect(segment).toBeVisible()
  expect(Number(await segment.getAttribute('data-count'))).toBeGreaterThanOrEqual(1)
  const narrowed = await drawnWhole(page, `[data-reports-list="overdue:${me}"]`, () => segment.click())
  expect(narrowed).toHaveLength(1)
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports\\?view=overdue&who=${me}$`))
  await expect(page.locator(`[data-report-who="${me}"]`)).toBeVisible()
  const task = page.locator('[data-report-task]').filter({ hasText: `Late report ${stamp}` })
  await expect(task).toBeVisible()
  await expect(page.locator('[data-report-task]').filter({ hasText: `Nobody's report ${stamp}` })).toHaveCount(0)

  /* The list's address, reloaded: the same list, whole. */
  await page.reload()
  await expect(page.locator(`[data-reports-list="overdue:${me}"]`)).toBeVisible({ timeout: 15_000 })
  await expect(task).toBeVisible()

  /* Through to the task, and back to the list it came from. */
  await task.click()
  await expect(page).toHaveURL(new RegExp(`/${ws}/website/tasks/\\d+`))
  await expect(page.getByText(`Late report ${stamp}`).first()).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports\\?view=overdue&who=${me}$`))
  await expect(task).toBeVisible()

  /* Back to the charts, and tomorrow's dot through to its task. */
  await page.locator('[data-reports-close]').click()
  await expect(page).toHaveURL(new RegExp(`/${ws}/reports$`))
  const dot = page.locator(`[data-deadline="${soon}"]`)
  if ((await dot.count()) === 0) {
    // A busy day shows eight dots; the rest are in All upcoming.
    await page.locator('[data-report-upcoming]').click()
    await expect(page.locator('[data-reports-list="upcoming"]')).toBeVisible()
    await page
      .locator('[data-report-task]')
      .filter({ hasText: `Nobody's report ${stamp}` })
      .click()
  } else {
    await dot.hover()
    await expect(page.locator('[data-report-tip]')).toContainText(`Nobody's report ${stamp}`)
    await dot.click()
  }
  await expect(page).toHaveURL(new RegExp(`/${ws}/website/tasks/\\d+`))
  await expect(page.getByText(`Nobody's report ${stamp}`).first()).toBeVisible()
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
  await expect(page.locator('[data-reports-dashboard]')).toBeVisible({ timeout: 15_000 })
})

/*
 * The Reports page switch on a person's page — `docs/specs/member-rights.md`.
 * The owner turns it off for one member: their row in the column and the
 * address go, and People & Agents stays; turned on again, both are back.
 */
test('the owner turns Reports off for one person, and their row and address go', async ({ page, browser }) => {
  test.setTimeout(90_000)
  await login(page)
  await page.goto('/')
  const stamp = Date.now()
  /* A workspace of its own, so nothing is turned under the rest of the suite. */
  const made = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? 'null') as { access_token: string }
    const ask = (path: string, token: string, body?: unknown, method?: string) =>
      fetch(path, {
        method: method ?? (body === undefined ? 'GET' : 'POST'),
        headers: { authorization: `Bearer ${token}`, 'x-api-version': '1', 'content-type': 'application/json' },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      }).then((r) => r.json())
    const ws = await ask('/api/workspaces', s.access_token, { name: `Ledger ${n}` })
    const me = await ask('/api/me', ws.access_token)
    const into = (await ask('/api/invites', ws.access_token, { rights: [] })).token as string
    return { session: ws, slug: me.workspace.slug as string, into }
  }, stamp)

  const them = await (await browser.newContext()).newPage()
  await them.goto(`/invite/${made.into}`)
  await them.getByTestId('join-name').fill(`Kit ${stamp}`)
  await them.getByTestId('join-email').fill(`kit${stamp}@example.com`)
  await them.getByTestId('join-password').fill('correct-horse-battery-staple')
  await them.getByTestId('join').click()
  await expect(them.getByTestId('nav-my')).toBeVisible({ timeout: 20_000 })
  // Nothing said yet: the Members screen's switch, open by default, opens Reports too.
  await expect(them.getByTestId('nav-reports')).toBeVisible()
  const theirs = await them.evaluate(async () => {
    const s = JSON.parse(localStorage.getItem('session') ?? 'null') as { access_token: string }
    const r = await fetch('/api/me', { headers: { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1' } })
    return ((await r.json()) as { actor: { id: string } }).actor.id
  })

  /* The owner, on Kit's page: the switch reads the answer, and moves on the press. */
  await page.evaluate((s) => localStorage.setItem('session', JSON.stringify(s)), made.session)
  await page.goto(`/${made.slug}/members/${theirs}`)
  const reports = page.getByTestId('may-see-reports')
  await expect(reports).toHaveAttribute('aria-pressed', 'true', { timeout: 15_000 })
  await expect(page.locator('[data-may-people]')).toContainText('Reports page')
  const saved = page.waitForResponse((r) => r.url().includes(`/api/people/${theirs}`) && r.request().method() === 'PATCH')
  await reports.click()
  expect((await saved).status()).toBe(200)
  await expect(reports).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('[data-may-people]')).toContainText('Can’t open Reports.')
  // People & Agents was not what was said.
  await expect(page.getByTestId('may-see-members')).toHaveAttribute('aria-pressed', 'true')

  /* Kit: no row, and the address is the nothing a wrong one gets. People & Agents stays. */
  await them.goto(`/${made.slug}`)
  await expect(them.getByTestId('nav-my')).toBeVisible({ timeout: 15_000 })
  await expect(them.getByTestId('nav-reports')).toHaveCount(0)
  await expect(them.getByTestId('nav-members')).toBeVisible()
  await them.goto(`/${made.slug}/reports`)
  await expect(them.locator('[data-reports-closed]')).toBeVisible({ timeout: 15_000 })

  /* On again, and it stays after a reload of the owner's page. */
  await page.reload()
  await expect(page.getByTestId('may-see-reports')).toHaveAttribute('aria-pressed', 'false', { timeout: 15_000 })
  const again = page.waitForResponse((r) => r.url().includes(`/api/people/${theirs}`) && r.request().method() === 'PATCH')
  await page.getByTestId('may-see-reports').click()
  await again
  await them.goto(`/${made.slug}/reports`)
  await expect(them.locator('[data-reports-dashboard]')).toBeVisible({ timeout: 15_000 })
  await expect(them.getByTestId('nav-reports')).toBeVisible()
  await them.context().close()
})
