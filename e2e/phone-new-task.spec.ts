import { test, expect } from '@playwright/test'
import { backFromMade, login } from './helpers.js'

/**
 * The way a phone makes a task.
 *
 * It used to be a row inside More, three presses from a list and named
 * nowhere on the screen — the one thing somebody does many times a day,
 * folded in with the workspace's settings. It is the accent circle at the
 * foot now, beside the places rather than among them, mirroring Search: an
 * action is not a place.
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
  /* A circle of its own on the places' left, not a fifth place inside them,
     and standing on the same line as the circle on the other side. */
  const places = (await page.locator('[data-phone-tabs] > div').nth(1).boundingBox())!
  expect(box.x + box.width).toBeLessThanOrEqual(places.x)
  expect(Math.abs(box.y + box.height - (places.y + places.height))).toBeLessThanOrEqual(2)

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
