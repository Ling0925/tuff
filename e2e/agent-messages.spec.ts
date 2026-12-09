import { test, expect, type Page } from '@playwright/test'
import { drawnWhole, login, openProject } from './helpers.js'

/**
 * Writing to an agent while it works.
 *
 * The runner's calls are made with the agent's token from the page, as in
 * `runner.spec.ts`. Who may send, restart and take a message out of the
 * queue is the server's tests (`server/test/agent-messages.test.ts`); here,
 * what a person sees: the choice beside the send button, what waits for the
 * next run over the field, and the line under the message.
 */

const SHOTS = process.env.SHOTS_DIR ?? ''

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
  version: '0.1.0',
  clis: [{ name: 'claude', version: '2.1.332', path: '/usr/local/bin/claude', outdated: false, others: [] }],
  running: [] as string[],
}

async function as(
  page: Page,
  path: string,
  init?: { method?: string; body?: unknown },
): Promise<{ status: number; body: Record<string, unknown> }> {
  return page.evaluate(
    async ([p, m, b]) => {
      const s = JSON.parse(localStorage.getItem('session') ?? '{}') as { access_token?: string }
      const r = await fetch(`/api${p}`, {
        method: m,
        headers: { authorization: `Bearer ${s.access_token}`, 'x-api-version': '1', 'content-type': 'application/json' },
        ...(b === undefined ? {} : { body: JSON.stringify(b) }),
      })
      return { status: r.status, body: (await r.json().catch(() => ({}))) as Record<string, unknown> }
    },
    [path, init?.method ?? 'GET', init?.body] as const,
  )
}

const said = (text: string) => ({ body: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text }] }] } })

async function shoot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  await page.emulateMedia({ colorScheme: 'light' })
  await page.waitForTimeout(150)
  await page.screenshot({ path: `${SHOTS}/${name}-light.png` })
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.waitForTimeout(150)
  await page.screenshot({ path: `${SHOTS}/${name}-dark.png` })
  await page.emulateMedia({ colorScheme: 'light' })
}

test('in a conversation with an agent at work: the choice beside send, a message for the next run waits over the field and can be removed, and the line under it says when the agent got it', async ({
  page,
}) => {
  await login(page)
  const stamp = Date.now()
  const name = `Helper ${String(stamp).slice(-5)}`
  const projects = (await as(page, '/projects')).body.projects as { id: string; name: string }[]
  const project = projects.find((p) => p.name === 'Website')!
  const agent = await as(page, '/agents', { method: 'POST', body: { name, project_ids: [project.id], reach: 'runner' } })
  expect(agent.status).toBe(201)
  const { agent_id: agentId, token } = agent.body as { agent_id: string; token: string }
  const dm = await as(page, '/conversations/direct', { method: 'POST', body: { actor_ids: [agentId] } })
  const room = (dm.body as { id: string }).id
  const ws = await page.evaluate(() => location.pathname.split('/')[1] ?? '')

  /* At work on a first message, its CLI taking more while it works. */
  expect((await as(page, `/conversations/${room}/messages`, { method: 'POST', body: said('Run the full check') })).status).toBe(201)
  expect((await asRunner(page, token, '/runner/hello', HELLO)).status).toBe(200)
  const run = (
    (await asRunner(page, token, '/runner/claim', { machine: 'MacBook-Pro', cli: 'claude', cli_version: '2.1.332' })).body.run as {
      id: string
    }
  ).id
  await asRunner(page, token, `/runner/runs/${run}/steps`, { steps: [{ seq: 0, kind: 'tool', title: 'Bash — Run the check' }] })
  expect((await asRunner(page, token, '/runner/hello', { ...HELLO, running: [run], listening: [run] })).status).toBe(200)

  await page.goto(`/${ws}/chat/${room}`)
  const composer = page.locator('[data-chat-composer]').first()
  await expect(composer).toBeVisible({ timeout: 30_000 })
  const pill = composer.getByTestId('agent-delivery')
  await expect(pill.locator('[data-delivery]')).toHaveAttribute('data-delivery', 'now', { timeout: 15_000 })
  const wide = (await pill.boundingBox())!.width

  /* The menu: three ways, each with its line. */
  await pill.click()
  await expect(page.getByTestId('agent-delivery-now')).toContainText(`${name} reads it between steps`)
  await expect(page.getByTestId('agent-delivery-restart')).toBeVisible()
  await shoot(page, '1-choice')
  await page.getByTestId('agent-delivery-next').click()
  await expect(pill.locator('[data-delivery]')).toHaveAttribute('data-delivery', 'next')
  expect((await pill.boundingBox())!.width, 'the pill kept its width').toBe(wide)

  /* Sent for the next run: the line under it is there with the message, and says it waits. */
  const field = composer.locator('.ProseMirror')
  await field.click()
  await field.pressSequentially(`Also update the changelog ${stamp}`)
  const message = page.locator('[data-message]').filter({ hasText: `Also update the changelog ${stamp}` })
  const heights = await drawnWhole(
    page,
    '[data-agent-receipt]',
    async () => {
      await field.press('Enter')
      await expect(message.locator('[data-agent-receipt]')).toHaveText(`Waits for ${name}’s next run`)
    },
    800,
  )
  expect(heights, `the line changed height: ${heights.join(' → ')}`).toEqual([20])
  /* The choice is the default again after a send. */
  await expect(pill.locator('[data-delivery]')).toHaveAttribute('data-delivery', 'now')
  const queue = page.getByTestId('agent-queue')
  await expect(queue).toContainText(`Waiting for ${name}’s next run`, { timeout: 15_000 })
  await expect(queue).toContainText(`Also update the changelog ${stamp}`)
  await shoot(page, '2-queued')

  /* Removed: out of the queue, the message stays and says so. */
  await queue.getByTestId('agent-queue-remove').click()
  await expect(queue).toHaveCount(0)
  await expect(message.locator('[data-agent-receipt]')).toHaveText(`Removed from ${name}’s queue`, { timeout: 15_000 })

  /* Into the run going: Add to current work, handed to its CLI, got. */
  await pill.click()
  await page.getByTestId('agent-delivery-now').click()
  await field.click()
  await field.pressSequentially(`Use the staging database ${stamp}`)
  await field.press('Enter')
  const now = page.locator('[data-message]').filter({ hasText: `Use the staging database ${stamp}` })
  await expect(now.locator('[data-agent-receipt]')).toHaveText(`Sent to ${name}`, { timeout: 15_000 })
  /* The line says it as soon as it is sent; its runner hears it once the server has it. */
  let handed: { id: string }[] = []
  await expect
    .poll(
      async () => {
        handed = (await asRunner(page, token, '/runner/hello', { ...HELLO, running: [run], listening: [run] })).body.messages as {
          id: string
        }[]
        return handed.length
      },
      { timeout: 10_000 },
    )
    .toBe(1)
  await asRunner(page, token, '/runner/hello', { ...HELLO, running: [run], listening: [run], took: [handed[0]!.id] })
  await expect(now.locator('[data-agent-receipt]')).toHaveText(`${name} got it`, { timeout: 15_000 })

  /* One for the next run, and the next run starts with it in its prompt: got. */
  await pill.click()
  await page.getByTestId('agent-delivery-next').click()
  await field.click()
  await field.pressSequentially(`Then open a pull request ${stamp}`)
  await field.press('Enter')
  const next = page.locator('[data-message]').filter({ hasText: `Then open a pull request ${stamp}` })
  await expect(next.locator('[data-agent-receipt]')).toHaveText(`Waits for ${name}’s next run`, { timeout: 15_000 })
  /* The server has it: the list over the field says so. */
  await expect(page.getByTestId('agent-queue')).toContainText(`Then open a pull request ${stamp}`, { timeout: 15_000 })
  expect((await asRunner(page, token, `/runner/runs/${run}/finish`, { outcome: 'done' })).status).toBe(200)
  const claimed = await asRunner(page, token, '/runner/claim', { machine: 'MacBook-Pro', cli: 'claude', cli_version: '2.1.332' })
  const second = claimed.body.run as { id: string; messages?: { id: string; by_name: string; text: string }[] }
  expect(second.messages?.map((m) => m.text)).toEqual([`Then open a pull request ${stamp}`])
  await asRunner(page, token, '/runner/hello', { ...HELLO, running: [second.id], took: second.messages!.map((m) => m.id) })
  await expect(next.locator('[data-agent-receipt]')).toHaveText(`${name} got it`, { timeout: 15_000 })
  await shoot(page, '3-got-it')
  expect((await asRunner(page, token, `/runner/runs/${second.id}/finish`, { outcome: 'done' })).status).toBe(200)
  /* No run going: no choice. */
  await expect(pill).toHaveCount(0, { timeout: 15_000 })
})

test('on a task an agent works on: a comment waits for its next run, and Restart stops the run on the writer’s press', async ({ page }) => {
  /* Tall enough that the comments under the runs are in the picture. */
  await page.setViewportSize({ width: 1280, height: 1000 })
  await login(page)
  await openProject(page, 'Website')
  const stamp = Date.now()
  const name = `Worker ${String(stamp).slice(-5)}`
  const projects = (await as(page, '/projects')).body.projects as { id: string; name: string }[]
  const project = projects.find((p) => p.name === 'Website')!
  const agent = await as(page, '/agents', { method: 'POST', body: { name, project_ids: [project.id], reach: 'runner' } })
  const { agent_id: agentId, token } = agent.body as { agent_id: string; token: string }
  const task = await as(page, `/projects/${project.id}/tasks`, {
    method: 'POST',
    body: { title: `Ship it ${stamp}`, assignee_ids: [agentId] },
  })
  expect(task.status).toBe(201)
  const taskId = (task.body as { id: string }).id

  expect((await asRunner(page, token, '/runner/hello', HELLO)).status).toBe(200)
  const run = (
    (await asRunner(page, token, '/runner/claim', { machine: 'MacBook-Pro', cli: 'claude', cli_version: '2.1.332' })).body.run as {
      id: string
    }
  ).id
  /* A CLI that takes no message while it works. */
  expect((await asRunner(page, token, '/runner/hello', { ...HELLO, running: [run], listening: [] })).status).toBe(200)

  await page.reload()
  await expect(page.getByTestId('tool-tasks')).toBeVisible({ timeout: 30_000 })
  await page
    .locator('[data-open-task]')
    .filter({ hasText: `Ship it ${stamp}` })
    .first()
    .click()
  /* On a task a comment reaches an agent it does not name only when a choice is picked: none until then. */
  const pill = page.getByTestId('agent-delivery').first()
  await expect(pill.locator('[data-delivery]')).toHaveAttribute('data-delivery', 'none', { timeout: 15_000 })
  await expect(pill).toContainText(`Not sent to ${name}`)
  /* Without a pick it is a comment: nothing waits. */
  await page.getByTestId('new-comment').fill(`Just a note ${stamp}`)
  await page.getByTestId('new-comment').press('Enter')
  const note = page.locator('[data-comment]').filter({ hasText: `Just a note ${stamp}` })
  await expect(note).toBeVisible({ timeout: 15_000 })
  await expect(note.locator('[data-agent-receipt]')).toHaveCount(0)
  await pill.click()
  await expect(page.getByTestId('agent-delivery-none')).toBeVisible()
  await expect(page.getByTestId('agent-delivery-restart')).toBeVisible()
  await expect(page.getByTestId('agent-delivery-now'), 'not offered for a CLI that takes none').toHaveCount(0)
  await shoot(page, '4-task-choice')
  await page.getByTestId('agent-delivery-next').click()

  /* Next run: the comment waits, over the field and under itself. */
  await page.getByTestId('new-comment').fill(`Mind the French ${stamp}`)
  await page.getByTestId('new-comment').press('Enter')
  const comment = page.locator('[data-comment]').filter({ hasText: `Mind the French ${stamp}` })
  await expect(comment.locator('[data-agent-receipt]')).toHaveText(`Waits for ${name}’s next run`, { timeout: 15_000 })
  await expect(page.getByTestId('agent-queue')).toContainText(`Mind the French ${stamp}`, { timeout: 15_000 })
  await expect(pill.locator('[data-delivery]')).toHaveAttribute('data-delivery', 'none')
  await comment.evaluate((el) => el.scrollIntoView({ block: 'center' }))
  await shoot(page, '5-task-queued')

  /* Restart: the run is stopped by me, and the comment will start the next one. */
  await pill.click()
  await page.getByTestId('agent-delivery-restart').click()
  await page.getByTestId('new-comment').fill(`Start over on main ${stamp}`)
  await page.getByTestId('new-comment').press('Enter')
  const restart = page.locator('[data-comment]').filter({ hasText: `Start over on main ${stamp}` })
  await expect(restart.locator('[data-agent-receipt]')).toHaveText(`${name} will restart with it`, { timeout: 15_000 })
  await expect
    .poll(async () => (await asRunner(page, token, '/runner/hello', { ...HELLO, running: [run] })).body.stop, { timeout: 10_000 })
    .toEqual([run])
  const runs = (await as(page, `/tasks/${taskId}/runs`)).body.runs as { id: string; stop_asked?: boolean; state: string }[]
  expect(runs.find((r) => r.id === run)?.stop_asked).toBe(true)
  await restart.evaluate((el) => el.scrollIntoView({ block: 'center' }))
  await shoot(page, '6-task-restart')
})
