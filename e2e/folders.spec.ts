import { test, expect, type Page } from '@playwright/test'
import { add, drawnWhole, login, openProject, pickType } from './helpers.js'

/**
 * Folders in a project's Files:
 * made from the plus, the first
 * rows of the one list, filled through Move to… or by dragging, opened at
 * their own address with the path at the head, and emptied again.
 */
const SHOTS = process.env.SHOTS_DIR ?? ''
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

  /* New folder, from the one plus; its window is drawn whole. */
  await page.getByTestId('docs-add').click()
  const naming = await drawnWhole(page, '[data-testid="folder-name"]', () => page.getByTestId('create-new-folder').click())
  expect(naming).toHaveLength(1)
  await page.getByTestId('folder-name-field').fill(folder)
  const made = page.waitForResponse((r) => /\/api\/projects\/[^/]+\/files$/.test(r.url()) && r.request().method() === 'POST')
  await page.getByTestId('folder-name-done').click()
  expect((await made).status()).toBe(201)
  /* A row of the list, above the files. */
  const tile = page.locator('[data-folder]').filter({ hasText: folder })
  await expect(tile).toBeVisible()
  const folderTop = (await tile.boundingBox())!.y
  expect(folderTop).toBeLessThan((await page.locator('[data-file]').filter({ hasText: doc }).boundingBox())!.y)

  /* Into it, from the row's menu: the window is drawn whole and narrows by name. */
  await rowMenu(page, doc)
  const picking = await drawnWhole(page, '[data-testid="move-file"]', () => page.getByTestId('move-file-row').click())
  expect(picking).toHaveLength(1)
  await page.getByTestId('move-find').fill(folder)
  const moved = page.waitForResponse((r) => /\/api\/files\/[^/]+$/.test(r.url()) && r.request().method() === 'PATCH')
  await page.getByTestId('move-target').filter({ hasText: folder }).click()
  expect((await moved).status()).toBe(200)
  /* Said, and offered back. */
  await expect(page.locator('[data-undo-toast]')).toContainText(`Moved to ${folder}`)
  /* Gone from the top level; a type lists the whole project, and says
     where it is filed. */
  const listed = page.locator('[data-file]').filter({ hasText: doc })
  await expect(listed).toHaveCount(0)
  await pickType(page, 'docs')
  await expect(listed.locator('[data-file-folder]')).toHaveText(folder)
  await expect(tile).toHaveCount(0)
  await pickType(page, 'all')

  /* Opened: its own address, the path at the head, the document inside —
     and nothing moving under the reader while it settles. */
  await tile.locator('[data-open-folder]').click()
  await expect(page).toHaveURL(/\/files\/folder\/\d+$/)
  const path = page.getByTestId('folder-path')
  await expect(path).toContainText('Files')
  await expect(path.locator('[data-crumb-here]')).toHaveText(folder)
  await expect(page.getByTestId('files-type').locator('[data-type="all"]')).toBeVisible()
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

  /* The path's first step is Files: the top level, the row back on it. */
  await page.getByTestId('folder-path').locator('[data-crumb="top"]').click()
  await expect(page).toHaveURL(/\/files$/)
  await expect(page.locator('[data-file]').filter({ hasText: doc })).toHaveCount(1, { timeout: 15_000 })
  await expect(page.locator('[data-file]').filter({ hasText: doc }).locator('[data-file-folder]')).toHaveCount(0)

  /* Deleted from its row's menu, and taken back with Undo. */
  await tile.hover()
  await tile.getByTestId('folder-menu').click()
  const gone = page.waitForResponse((r) => /\/api\/files\/[^/]+$/.test(r.url()) && r.request().method() === 'DELETE')
  await page.getByTestId('delete-folder').click()
  expect((await gone).status()).toBe(200)
  await expect(tile).toHaveCount(0)
  await page.getByTestId('undo-delete').click()
  await expect(page.locator('[data-folder]').filter({ hasText: folder })).toBeVisible({ timeout: 15_000 })
})

test('a row dragged onto a folder is moved there, said in a toast, and Undo puts it back', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openFiles(page)
  const stamp = Date.now()
  const folder = `Brand ${stamp}`
  const doc = `Logo brief ${stamp}`
  await add(page, 'new-document', doc)
  await page.getByTestId('docs-add').click()
  await page.getByTestId('create-new-folder').click()
  await page.getByTestId('folder-name-field').fill(folder)
  await page.getByTestId('folder-name-done').click()
  const target = page.locator('[data-folder]').filter({ hasText: folder })
  await expect(target).toBeVisible({ timeout: 15_000 })
  await expect(target).not.toHaveAttribute('data-folder-id', /^pending:/, { timeout: 15_000 })
  const row = page.locator('[data-file][data-row]').filter({ hasText: doc })

  /* The grip comes up under the pointer: it can be picked up. */
  await row.hover()
  await expect(row.locator('[data-grip]')).toHaveCSS('opacity', '1')

  /* Picked up: every folder is a target, the one under the pointer filled,
     and the card in the hand says where it would go. */
  const from = (await row.boundingBox())!
  const to = (await target.boundingBox())!
  await page.mouse.move(from.x + 200, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(from.x + 220, from.y + from.height / 2 - 8, { steps: 4 })
  await page.mouse.move(to.x + 200, to.y + to.height / 2, { steps: 8 })
  /* A browser says dragover again and again while the hand is still; the
     test's drag says it only on a move. */
  await page.waitForTimeout(100)
  await page.mouse.move(to.x + 240, to.y + to.height / 2 + 4, { steps: 3 })
  await expect(target).toHaveAttribute('data-drop', 'over')
  await expect(page.locator('[data-drag-card]')).toContainText(`Move to ${folder}`)
  await expect(row).toHaveAttribute('data-dragging', 'true')
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/tuf480/drag-over-folder.png` })
  const moved = page.waitForResponse((r) => /\/api\/files\/[^/]+$/.test(r.url()) && r.request().method() === 'PATCH')
  await page.mouse.up()
  const answer = await moved
  expect(answer.status()).toBe(200)
  expect(answer.request().postDataJSON()).toEqual({ folder_id: await target.getAttribute('data-folder-id') })

  /* Gone from the top level, the hand empty, and the toast says where. */
  await expect(row).toHaveCount(0)
  await expect(page.locator('[data-drag-card]')).toHaveCount(0)
  const toast = page.locator('[data-undo-toast]')
  await expect(toast).toContainText(`Moved to ${folder}`)

  /* Undo: the move the other way, and the row back where it was. */
  const back = page.waitForResponse((r) => /\/api\/files\/[^/]+$/.test(r.url()) && r.request().method() === 'PATCH')
  await toast.getByTestId('undo-delete').click()
  const backAnswer = await back
  expect(backAnswer.status()).toBe(200)
  expect(backAnswer.request().postDataJSON()).toEqual({ folder_id: null })
  await expect(page.locator('[data-file]').filter({ hasText: doc })).toHaveCount(1, { timeout: 15_000 })

  /* Emptied, for the next run. */
  await target.hover()
  await target.getByTestId('folder-menu').click()
  await page.getByTestId('delete-folder').click()
  await expect(target).toHaveCount(0)
})
