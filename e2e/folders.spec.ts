import { test, expect, type Page } from '@playwright/test'
import { add, drawnWhole, login, openProject } from './helpers.js'

/**
 * Folders in a project's Files: made from
 * the plus, filled through Move to…, opened at their own address with the
 * path at the head, and emptied again.
 */
async function openFiles(page: Page) {
  await login(page)
  await openProject(page, 'Website')
  await page.getByTestId('tool-files').click()
  await expect(page.getByTestId('docs-add')).toBeVisible({ timeout: 15_000 })
}

/** The heights or tops an element had, frame by frame, over a second. */
async function tops(page: Page, selector: string): Promise<number[]> {
  return page.evaluate(
    (sel) =>
      new Promise<number[]>((done) => {
        const seen: number[] = []
        const start = performance.now()
        const look = () => {
          const el = document.querySelector(sel)
          if (el) {
            const top = Math.round(el.getBoundingClientRect().top)
            if (seen[seen.length - 1] !== top) seen.push(top)
          }
          if (performance.now() - start < 1000) requestAnimationFrame(look)
          else done(seen)
        }
        requestAnimationFrame(look)
      }),
    selector,
  )
}

async function rowMenu(page: Page, name: string) {
  const row = page.locator('[data-file]').filter({ hasText: name })
  await expect(row.getByTestId('file-row-menu')).toBeVisible({ timeout: 15_000 })
  await row.hover()
  await row.getByTestId('file-row-menu').click()
  return row
}

test('a folder is made, filled through Move to…, opened with its path, and emptied', async ({ page }) => {
  await openFiles(page)
  const folder = `Specs ${Date.now()}`
  const doc = `Brief ${Date.now()}`
  await add(page, 'new-document', doc)
  await page.locator('[data-docs-kind="docs"]').click()

  /* New folder, from the one plus; its window is drawn whole. */
  await page.getByTestId('docs-add').click()
  const naming = await drawnWhole(page, '[data-testid="folder-name"]', () => page.getByTestId('create-new-folder').click())
  expect(naming).toHaveLength(1)
  await page.getByTestId('folder-name-field').fill(folder)
  const made = page.waitForResponse((r) => /\/api\/projects\/[^/]+\/files$/.test(r.url()) && r.request().method() === 'POST')
  await page.getByTestId('folder-name-done').click()
  expect((await made).status()).toBe(201)
  const tile = page.locator('[data-folder]').filter({ hasText: folder })
  await expect(tile).toBeVisible()

  /* Into it, from the row's menu: the window is drawn whole and narrows by name. */
  await rowMenu(page, doc)
  const picking = await drawnWhole(page, '[data-testid="move-file"]', () => page.getByTestId('move-file-row').click())
  expect(picking).toHaveLength(1)
  await page.getByTestId('move-find').fill(folder)
  const moved = page.waitForResponse((r) => /\/api\/files\/[^/]+$/.test(r.url()) && r.request().method() === 'PATCH')
  await page.getByTestId('move-target').filter({ hasText: folder }).click()
  expect((await moved).status()).toBe(200)
  /* The kind still lists it, and says where it is filed. */
  const listed = page.locator('[data-file]').filter({ hasText: doc })
  await expect(listed.locator('[data-file-folder]')).toHaveText(folder)

  /* Opened: its own address, the path at the head, the document inside —
     and nothing moving under the reader while it settles. */
  await tile.locator('[data-open-folder]').click()
  await expect(page).toHaveURL(/\/files\/folder\/\d+$/)
  const path = page.getByTestId('folder-path')
  await expect(path).toContainText('Files')
  await expect(path.locator('[data-crumb-here]')).toHaveText(folder)
  await expect(page.locator('[data-docs-kind][data-on]')).toHaveCount(0)
  const inside = page.locator('[data-file]').filter({ hasText: doc })
  await expect(inside).toBeVisible()
  expect(await tops(page, '[data-testid="folder-path"]')).toHaveLength(1)
  expect(await tops(page, `[data-file-id]`)).toHaveLength(1)

  /* A reload opens on the same place, drawn from what was held. */
  await page.reload()
  await expect(page.getByTestId('folder-path').locator('[data-crumb-here]')).toHaveText(folder, { timeout: 15_000 })
  await expect(page.locator('[data-file]').filter({ hasText: doc })).toBeVisible()

  /* Out again, to the top level. */
  await rowMenu(page, doc)
  await page.getByTestId('move-file-row').click()
  const out = page.waitForResponse((r) => /\/api\/files\/[^/]+$/.test(r.url()) && r.request().method() === 'PATCH')
  await page.locator('[data-testid="move-target"][data-folder-id="top"]').click()
  expect((await out).status()).toBe(200)
  await expect(page.locator('[data-file]').filter({ hasText: doc })).toHaveCount(0)
  await expect(page.getByTestId('folder-empty')).toBeVisible()

  /* The path's first step is Files: back to the kind, the row filed nowhere. */
  await page.getByTestId('folder-path').locator('[data-crumb="top"]').click()
  await expect(page).toHaveURL(/\/files\/docs$/)
  await expect(page.locator('[data-file]').filter({ hasText: doc }).locator('[data-file-folder]')).toHaveCount(0)

  /* Deleted from its tile, and taken back with Undo. */
  await tile.hover()
  await tile.getByTestId('folder-menu').click()
  const gone = page.waitForResponse((r) => /\/api\/files\/[^/]+$/.test(r.url()) && r.request().method() === 'DELETE')
  await page.getByTestId('delete-folder').click()
  expect((await gone).status()).toBe(200)
  await expect(tile).toHaveCount(0)
  await page.getByTestId('undo-delete').click()
  await expect(page.locator('[data-folder]').filter({ hasText: folder })).toBeVisible({ timeout: 15_000 })
})
