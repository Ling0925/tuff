import { expect, test } from '@playwright/test'
import { drawnWhole, login, make, openProject } from './helpers.js'

/*
 * A project's board anybody can see by its link,
 * Turned on with a password in the project's settings, opened by
 * somebody with no session, who is asked the password, reads the board
 * with nothing on it that writes, and opens a card; turned off, the link
 * is dead. What the board leaves out — comments, Triage, another project's
 * work — is the server tests' (`server/test/public-board.test.ts`).
 */
test('a board is shared to the web with a password, read by somebody with no account, and turned off', async ({ page, browser }) => {
  test.setTimeout(60_000)
  await login(page)
  /* Never in `ours`, our kept workspace: the fixture is the studio. */
  if (/^\/ours(\/|-|$)/.test(new URL(page.url()).pathname)) await page.goto('/studio')
  await openProject(page, 'Website')
  /* The fixture's projects start empty: one card for the stranger to open. */
  await make(page, page.getByTestId('create-new-task'), `Shown to a client ${Date.now()}`)
  const heights = await drawnWhole(page, '[data-testid="board-sharing"]', () => page.getByTestId('tool-settings').click())
  expect(heights.length, `the section drew at ${heights.join(', ')} px`).toBe(1)

  const on = page.getByTestId('board-sharing-switch')
  if (await on.isChecked()) {
    // Left on by an earlier run: off first, so this run's link is a new one.
    await on.click()
    await expect(on).not.toBeChecked()
  }
  await on.click()
  await expect(on).toBeChecked()
  await expect(page.getByTestId('board-sharing-globe')).toBeVisible()
  const link = page.getByTestId('board-sharing-link')
  await expect(link).toContainText('/s/', { timeout: 15_000 })
  const path = new URL(`http://${(await link.textContent())!.trim()}`).pathname
  expect(path).toMatch(/^\/s\/[A-Za-z0-9_-]{24}$/)

  await page.getByTestId('board-sharing-set').click()
  await page.getByTestId('board-sharing-password').fill('open sesame')
  await page.getByTestId('board-sharing-save').click()
  await expect(page.getByTestId('board-sharing-change')).toBeVisible({ timeout: 15_000 })

  /* Somebody else, in a browser with no session at all. */
  const stranger = await browser.newContext()
  const reads = await stranger.newPage()
  await reads.goto(path)
  await expect(reads.getByRole('heading', { name: 'Enter the password' })).toBeVisible({ timeout: 15_000 })
  // Nothing of the project before the password.
  await expect(reads.getByText('Website')).toHaveCount(0)
  await reads.getByTestId('public-board-password').fill('not it')
  await reads.getByTestId('public-board-unlock').click()
  await expect(reads.getByTestId('public-board-said')).toHaveText('Wrong password.')
  await reads.getByTestId('public-board-password').fill('open sesame')
  await reads.getByTestId('public-board-unlock').click()
  await expect(reads.getByRole('heading', { name: 'Website' })).toBeVisible({ timeout: 15_000 })
  await expect(reads.getByText('View only')).toBeVisible()

  /* Read-only: no field, no menu, nothing to drag. */
  const columns = reads.locator('[data-public-column]')
  await expect(columns.first()).toBeVisible()
  await expect(reads.locator('[data-public-board] input, [data-public-board] textarea, [contenteditable="true"]')).toHaveCount(0)
  await expect(reads.locator('[draggable="true"]')).toHaveCount(0)

  /* A card's window opens whole, read-only. */
  const card = reads.locator('[data-public-card]').first()
  await expect(card).toBeVisible()
  const title = (await card.locator('span').first().textContent())!.trim()
  const drawn = await drawnWhole(reads, '[data-testid="public-board-task"]', () => card.click())
  expect(drawn.length, `the window drew at ${drawn.join(', ')} px`).toBe(1)
  const opened = reads.getByTestId('public-board-task')
  await expect(opened).toContainText(title)
  // Read like the card: its title the window's heading, its list at the head.
  await expect(opened.getByRole('heading', { name: title })).toBeVisible()
  await expect(opened.locator('[data-public-task-list]')).not.toBeEmpty()
  await expect(opened.locator('input, textarea, [contenteditable="true"]')).toHaveCount(0)
  await reads.keyboard.press('Escape')
  await expect(opened).toHaveCount(0)

  /* The grant outlives a reload: the password is not asked again in this browser. */
  await reads.reload()
  await expect(reads.getByRole('heading', { name: 'Website' })).toBeVisible({ timeout: 15_000 })

  /* Off, and the link is dead — for the reader who had the password too. */
  await on.click()
  await expect(on).not.toBeChecked()
  await expect(page.getByTestId('board-sharing-link')).toHaveCount(0)
  await reads.reload()
  await expect(reads.getByRole('heading', { name: 'This board isn’t shared.' })).toBeVisible({ timeout: 15_000 })
  await stranger.close()
})
