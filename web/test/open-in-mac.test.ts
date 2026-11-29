import { test } from 'node:test'
import assert from 'node:assert/strict'

/*
 * Links opened in the Mac app.
 * A return from another service stays in the browser that
 * began it: an OAuth code and its state, GitHub's installation, a
 * checkout, and Slack's, GitHub's and Polar's returns by name.
 */
const { aReturn, aScreen } = await import('../src/cloud/data/openInMac.js')

test('a return from Slack, GitHub, a sign-in way or a checkout is not handed to the app', () => {
  for (const [path, search] of [
    ['/acme/settings', '?slack=connected&code=abc&state=xyz'],
    ['/acme/settings', '?slack=connected'],
    ['/acme/settings', '?github=installed&installation_id=42&state=xyz'],
    ['/acme/settings', '?github=installed'],
    ['/acme/account', '?github=linked&code=abc&state=xyz'],
    ['/acme/account', '?github=linked'],
    ['/acme/account', '?ways=failed'],
    ['/acme/settings', '?paid=1'],
    ['/acme/settings', '?choose=unlimited'],
    ['/acme/site/tasks/41', '?code=abc'],
    ['/acme/site/tasks/41', '?state=abc'],
    ['/acme/site/tasks/41', '?installation_id=1&setup_action=install'],
    ['/acme/site/tasks/41', '?checkout=done'],
    ['/acme/site/tasks/41', '?checkout_id=c_1'],
    ['/acme/site/tasks/41', '?view=board&paid='],
  ] as const) {
    assert.equal(aReturn(path, search), true, `${path}${search}`)
  }
})

test('a screen’s own address, with or without what it means, still goes', () => {
  for (const [path, search] of [
    ['/acme/settings', ''],
    ['/acme/account', ''],
    ['/acme/site/tasks/41', '?view=board'],
    ['/acme/site/tasks', '?view=board&group=who'],
    ['/acme/chat/0190a000-0000-7000-8000-000000000001', ''],
    /* A word that means a return on one screen means nothing on another. */
    ['/acme/site/tasks', '?slack=1'],
    ['/acme/search', '?q=github'],
  ] as const) {
    assert.equal(aReturn(path, search), false, `${path}${search}`)
    assert.equal(aScreen(path), true, path)
  }
})
