import { test, expect } from '@playwright/test'
import { backFromMade, login } from './helpers.js'

/**
 * The way a phone makes a task.
 *
 * It used to be a row inside More, three presses from a list and named
 * nowhere on the screen — the one thing somebody does many times a day,
 * folded in with the workspace's settings. It is the small accent disc at
 * the head of the places now, inside their capsule: an action is not a
 * place, so it is not a fifth tab.
 */
test('a phone makes a task from the + at its foot', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await login(page)

  const add = page.getByTestId('tab-new-task')
  await expect(add).toBeVisible({ timeout: 15_000 })
  /* A thumb is wider than a mouse: Apple's floor, as the places have. */
  const box = (await add.boundingBox())!
  expect(box.width).toBeGreaterThanOrEqual(44)
  expect(box.height).toBeGreaterThanOrEqual(44)
  /* Inside the places' capsule, at their head, and to the left of the
     first place rather than sharing its slot. */
  const capsule = (await page.locator('[data-phone-tabs] > div').first().boundingBox())!
  expect(box.x).toBeGreaterThan(capsule.x)
  expect(box.y).toBeGreaterThanOrEqual(capsule.y)
  expect(box.y + box.height).toBeLessThanOrEqual(capsule.y + capsule.height)
  const first = (await page.getByTestId('tab-my').boundingBox())!
  expect(box.x + box.width).toBeLessThanOrEqual(first.x)

  await add.click()
  const title = page.getByTestId('new-title')
  await expect(title).toBeVisible({ timeout: 15_000 })
  await title.fill(`From a phone ${Date.now()}`)
  await title.press('Enter')
  await expect(title).toHaveCount(0, { timeout: 15_000 })
  /* The task opens, and the maker is still at the foot of its screen. */
  await expect(page.getByTestId('task-title')).toBeVisible({ timeout: 15_000 })
  await expect(add).toBeVisible()
  await backFromMade(page)

  /* It is a phone's control: a desk has the bar's own maker and no circle. */
  await page.setViewportSize({ width: 1280, height: 800 })
  await expect(page.getByTestId('tab-new-task')).toHaveCount(0)
  await expect(page.getByTestId('new-anything')).toBeVisible()
})
