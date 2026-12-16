import { test, expect } from '@playwright/test'
import { drawnWhole, login, openProject } from './helpers.js'

/**
 * An agent's switch to push to its own branches without asking.
 * On the agent's page, first in Allowed without asking,
 * for an agent reached by runner: turned on and off at once, kept over a
 * reload, and still for a reader the server says may not move it. Who may,
 * and every door round it, are the server's tests (`push-own.test.ts`);
 * what the runner lets by is the runner's (`runner/test/ownpush.test.js`).
 */
test('the switch to push to its own branches turns on and off, survives a reload, and stays still for who may not move it', async ({
  page,
}) => {
  await login(page)
  await openProject(page, 'Website')
  const stamp = Date.now()

  /* An agent of mine on the project, reached by a runner. */
  const made = await page.evaluate(async (n) => {
    const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
    const h = { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' }
    const projects = (await (await fetch('/api/projects', { headers: h })).json()) as { projects: { id: string; name: string }[] }
    const p = projects.projects.find((x) => x.name === 'Website')!
    const agent = await fetch('/api/agents', {
      method: 'POST',
      headers: h,
      body: JSON.stringify({ name: `Pusher ${String(n).slice(-5)}`, project_ids: [p.id], reach: 'runner' }),
    })
    if (!agent.ok) return { error: `agents ${agent.status}` }
    const { agent_id } = (await agent.json()) as { agent_id: string }
    return { agentId: agent_id, ws: location.pathname.split('/')[1] ?? '' }
  }, stamp)
  if ('error' in made) throw new Error(made.error)

  const settings = async () => {
    await page.goto(`/${made.ws}/members/${made.agentId}`)
    const open = page.locator('[data-agent-open]')
    await expect(open.getByTestId('agent-tab-overview')).toHaveAttribute('data-on', 'true', { timeout: 30_000 })
    /* The block is drawn whole, the switch in it: never a row that arrives after. */
    const block = await drawnWhole(page, '[data-agent-allows]', () => open.getByTestId('agent-tab-settings').click())
    expect(block).toHaveLength(1)
    return page.locator('[data-agent-allows] [data-agent-push-own]')
  }

  /* Off by default, with what it lets by said under it. */
  let row = await settings()
  const sw = row.getByTestId('agent-push-own')
  await expect(row).toHaveAttribute('data-agent-push-own', 'off')
  await expect(sw).not.toBeChecked()
  await expect(sw).toBeEnabled()
  await expect(row).toContainText('Push to its own branches without asking')
  await expect(row).toContainText('Pushing to the default branch, forcing a push and deleting a branch still ask.')

  /* On at once, before the server answers; the server has it. */
  await Promise.all([page.waitForResponse((r) => r.url().includes('/push-own') && r.request().method() === 'PUT' && r.ok()), sw.click()])
  await expect(sw).toBeChecked()
  await expect(row).toHaveAttribute('data-agent-push-own', 'on')

  /* Kept over a reload. */
  await page.reload()
  row = await settings()
  await expect(row.getByTestId('agent-push-own')).toBeChecked()

  /* Off again, and kept off. */
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/push-own') && r.request().method() === 'PUT' && r.ok()),
    row.getByTestId('agent-push-own').click(),
  ])
  await expect(row.getByTestId('agent-push-own')).not.toBeChecked()
  await page.reload()
  row = await settings()
  await expect(row.getByTestId('agent-push-own')).not.toBeChecked()

  /* A reader the server says may not move it — as a member who did not
     connect it reads the list — sees which way it is, still, and who may. */
  await page.route('**/api/agents', async (route) => {
    if (route.request().method() !== 'GET') return route.fallback()
    const r = await route.fetch()
    const body = (await r.json()) as { agents: Record<string, unknown>[] }
    for (const a of body.agents)
      if (a.actor_id === made.agentId) Object.assign(a, { push_own_branches: true, can_push_own: false, can_push_own_off: false })
    await route.fulfill({ response: r, json: body })
  })
  await page.reload()
  row = await settings()
  await expect(row.getByTestId('agent-push-own')).toBeChecked()
  await expect(row.getByTestId('agent-push-own')).toBeDisabled()
  await expect(row).toContainText('or the workspace owner can change this.')
})
