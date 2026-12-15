import { test, expect, type Locator } from '@playwright/test'
import { login, openProject } from './helpers.js'

/*
 * Enter while a Chinese input method is composing accepts what was typed —
 * it does not send a comment or a message. Chrome marks that keydown as
 * composing; WebKit on macOS ends the composition first and then sends the
 * Enter as an ordinary keydown.
 */

/** The two browser shapes of the Enter that accepts a composition. */
async function composeEnter(field: Locator, shape: 'chrome' | 'webkit') {
  await field.evaluate((el, which) => {
    const enter = { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }
    el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
    if (which === 'chrome') {
      el.dispatchEvent(new KeyboardEvent('keydown', { ...enter, keyCode: 229, which: 229, isComposing: true }))
      el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }))
    } else {
      el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }))
      el.dispatchEvent(new KeyboardEvent('keydown', { ...enter, keyCode: 13, which: 13 }))
    }
  }, shape)
}

test('Enter that accepts an input method composition sends neither a comment nor a message', async ({ page }) => {
  await login(page)
  const stamp = Date.now()

  await openProject(page, 'Website')
  await page.locator('[data-open-task]').first().click()
  const commentField = page.getByTestId('new-comment')
  await expect(commentField).toBeVisible({ timeout: 15_000 })
  const said = `A composed comment ${stamp}`
  await commentField.fill(said)
  await composeEnter(commentField, 'chrome')
  await composeEnter(commentField, 'webkit')
  await expect(page.locator('[data-comment]').filter({ hasText: said })).toHaveCount(0)
  await commentField.press('Enter')
  await expect(page.locator('[data-comment]').filter({ hasText: said })).toBeVisible({ timeout: 15_000 })

  await page.getByTestId('tool-messages').click()
  const line = page.locator('[data-chat-composer]').first().getByLabel('Message')
  await expect(line).toBeVisible({ timeout: 30_000 })
  const words = `A composed message ${stamp}`
  await line.fill(words)
  const editor = page.locator('[data-chat-composer] [data-message-field]').first()
  await composeEnter(editor, 'chrome')
  await composeEnter(editor, 'webkit')
  await expect(page.locator('[data-history] [data-message]').filter({ hasText: words })).toHaveCount(0)
  await line.press('Enter')
  await expect(page.locator('[data-history] [data-message]').filter({ hasText: words })).toBeVisible({ timeout: 15_000 })
})
