import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'

const url = process.argv[2] || 'http://127.0.0.1:4173/app/'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  for (const mobile of [false, true]) {
    const page = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 900 },
      hasTouch: mobile,
      isMobile: mobile,
      permissions: ['clipboard-read', 'clipboard-write'],
    })
    page.on('pageerror', err => console.error(err.message))
    page.setDefaultTimeout(15000)
    const button = name => page.getByRole('button', { name })
    const open = async () => {
      if (!(await page.getByRole('heading', { name: 'Bounding box' }).isVisible())) await button('BBox').click()
      if (await button('Expand panel').isVisible()) await button('Expand panel').click()
    }
    await page.goto(url, { waitUntil: 'domcontentloaded' })
    await button('Convert').click()
    const collapse = async () => {
      if (mobile && (await button('Collapse panel').isVisible())) await button('Collapse panel').click()
    }
    await collapse()
    const search = page.getByRole('searchbox')
    await search.fill('Manhattan')
    await button('Search or fit').click()
    await button(/Manhattan/i)
      .first()
      .click()
    await open()
    await button(/Rectangle/).click()
    await page.waitForSelector('[data-draw-mode=rectangle]')
    await page.waitForTimeout(1200)
    const x = mobile ? 130 : 680
    if (mobile) {
      await page.touchscreen.tap(x, 270)
      await page.touchscreen.tap(x + 140, 450)
    } else {
      await page.mouse.click(x, 270)
      await page.mouse.move(x + 140, 450, { steps: 8 })
      await page.mouse.click(x + 140, 450)
    }
    await open()
    await button('Copy coordinates').click()
    const copied = await page.evaluate(() => navigator.clipboard.readText())
    assert.equal(copied, await page.locator('#sidebar-content-panel code').innerText())
    const [w, s, e, n] = JSON.parse(copied)
    assert.ok(w < e && s < n && w > -76 && e < -72 && s > 39 && n < 42)
    await collapse()
    await search.fill('')
    await search.press('Control+v')
    assert.equal(await search.inputValue(), copied)
    await button('Search or fit').click()
    await page.getByText('Map fitted to pasted bounds.').waitFor()
    await search.press('Escape')
    await open()
    await button('Area actions').click()
    await page.getByRole('menuitem', { name: 'Clear all' }).click()
    await page.getByText('Create your first area').waitFor()
    console.log(mobile ? 'Touch 390x844' : 'Desktop 1366x900', 'search, draw, copy, paste, clear passed')
    await page.close()
  }
} finally {
  await browser.close()
}
