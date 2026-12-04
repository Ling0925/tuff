import { test, expect, type Page } from '@playwright/test'
import { drawnWhole, login, openProject } from './helpers.js'

/**
 * A task that runs its agent at a time.
 *
 * Set from the task's facts, said above its runs with the next run and who
 * set it, run at once with Run now, and taken off again. Who may, and what
 * the worker does when the time comes, are the server's tests
 * (`server/test/agent-schedule.test.ts`).
 */

async function asRunner(
  page: Page,
  token: string,
  path: string,
  body: unknown,
): Promise<{ status: number; body: Record<string, unknown> }> {
  return page.evaluate(
    async ([t, p, b]) => {
      const r = await fetch(`/api${p}`, {
        method: 'POST',
        headers: { authorization: `Bearer ${t}`, 'x-api-version': '1', 'content-type': 'application/json' },
        body: JSON.stringify(b),
      })
      return { status: r.status, body: (await r.json().catch(() => ({}))) as Record<string, unknown> }
    },
    [token, path, body] as const,
  )
}

const HELLO = {
  machine: 'MacBook-Pro',
  version: '0.5.0',
  clis: [{ name: 'claude', version: '2.1.332', path: '/usr/local/bin/claude', outdated: false, others: [] }],
  running: [] as string[],
}
const CLAIM = { machine: 'MacBook-Pro', cli: 'claude', cli_version: '2.1.332' }

test('a time is set from the task’s facts, said above its runs, run now once, and taken off', async ({ page }) => {
  await login(page)
  await openProject(page, 'Website')
  const stamp = Date.now()

  /* An agent reached by runner, connected by me and given a task by me. */
  const made = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    const projects = (await (await fetch('/api/projects', { headers: h })).json()) as { projects: { id: string; name: string }[] }
    const p = projects.projects.find((x) => x.name === 'Website')!
    const agent = await fetch('/api/agents', {
      method: 'POST',
      headers: h,
      body: JSON.stringify({ name: `Auditor ${String(n).slice(-5)}`, project_ids: [p.id], reach: 'runner' }),
    })
    if (!agent.ok) return { error: `agents ${agent.status}` }
    const { agent_id, token } = (await agent.json()) as { agent_id: string; token: string }
    const t = await fetch(`/api/projects/${p.id}/tasks`, {
      method: 'POST',
      headers: h,
      body: JSON.stringify({ title: `Audit ${n}`, assignee_ids: [agent_id] }),
    })
    if (!t.ok) return { error: `task ${t.status}` }
    return { token }
  }, stamp)
  if ('error' in made) throw new Error(made.error)

  /* Its first run, from being given the task, taken and finished. */
  expect((await asRunner(page, made.token, '/runner/hello', HELLO)).status).toBe(200)
  const claimed = await asRunner(page, made.token, '/runner/claim', CLAIM)
  expect(claimed.status).toBe(200)
  const first = (claimed.body.run as { id: string }).id
  expect((await asRunner(page, made.token, `/runner/runs/${first}/finish`, { outcome: 'done' })).status).toBe(200)

  await page.reload()
  await expect(page.getByTestId('tool-tasks')).toBeVisible({ timeout: 30_000 })
  const row = page.locator('[data-open-task]').filter({ hasText: `Audit ${stamp}` })
  await expect(row.first()).toBeVisible({ timeout: 15_000 })
  await row.first().click()

  /* With an agent on it, the task offers a schedule, and has none. */
  const pick = page.getByTestId('task-schedule')
  await expect(pick).toHaveText('Not scheduled')
  await expect(page.locator('[data-task-schedule]')).toHaveCount(0)

  /* The menu opens whole, with what the task suggests. */
  const heights = await drawnWhole(page, '[data-schedule-menu]', () => pick.click())
  expect(heights, `the menu changed height: ${heights.join(' → ')}`).toHaveLength(1)
  await page.locator('[data-schedule-pick="Every weekday at 09:00"]').click()
  await expect(page.locator('[data-schedule-menu]')).toHaveCount(0)

  /* Said on the fact and above the runs: the next run and who set it. */
  await expect(pick).toHaveText('Every weekday at 09:00')
  const block = page.locator('[data-task-schedule]')
  await expect(block.locator('[data-schedule-said]')).toHaveText('Every weekday at 09:00')
  await expect(block.locator('[data-schedule-next]')).toHaveText(/^Next run: .+ · Set by /, { timeout: 15_000 })

  /* The time changed in the menu keeps the days. */
  await pick.click()
  await page.getByTestId('schedule-time').fill('22:30')
  await page.getByTestId('schedule-time').press('Enter')
  await page.keyboard.press('Escape')
  await expect(pick).toHaveText('Every weekday at 22:30')

  /* Run now: a run on the task, said as Run now; not twice in fifteen minutes. */
  await block.getByTestId('schedule-run-now').click()
  await expect(block.getByRole('status')).toHaveText(/^Started/)
  await expect(page.locator('[data-task-runs] [data-run-row]').first()).toContainText('Run now by ', { timeout: 15_000 })
  await block.getByTestId('schedule-run-now').click()
  await expect(block.getByRole('alert')).toHaveText(/less than 15 minutes/)

  /* Taken off: the block goes, the fact says none. */
  await pick.click()
  await page.locator('[data-schedule-pick="none"]').click()
  await expect(pick).toHaveText('Not scheduled')
  await expect(page.locator('[data-task-schedule]')).toHaveCount(0)
})
