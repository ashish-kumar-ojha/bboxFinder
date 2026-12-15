import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  for (const width of [1280, 360]) {
    const page = await browser.newPage({
      viewport: { width, height: 800 },
      isMobile: width === 360,
      hasTouch: width === 360,
      colorScheme: width === 360 ? 'light' : 'dark',
      permissions: ['clipboard-read', 'clipboard-write'],
    })
    page.setDefaultTimeout(6000)
    await page.goto(process.argv[2] || 'http://127.0.0.1:4173/app/', { waitUntil: 'domcontentloaded' })
    const click = name => page.getByRole('button', { name, exact: true }).click()
    await click('Convert')
    const panel = page.locator('#sidebar-content-panel')
    await panel
      .locator('input[type=file]')
      .setInputFiles({ name: 'area.wkt', mimeType: 'text/plain', buffer: Buffer.from('POINT (3 4)') })
    await page.getByText('area.wkt', { exact: true }).waitFor()
    await panel.getByRole('combobox', { name: 'To' }).selectOption('geojson')
    await click('Convert to GeoJSON')
    const result = panel.getByLabel('Converted data')
    assert.deepEqual(JSON.parse(await result.inputValue()).features[0].geometry.coordinates, [3, 4])
    await click('Copy')
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await result.inputValue())
    const dl = page.waitForEvent('download')
    await click('Download')
    assert.equal((await dl).suggestedFilename(), 'area.geojson')
    await panel.getByRole('combobox', { name: 'To' }).selectOption('csv')
    assert.equal(await result.count(), 0)
    await click('Paste text')
    await panel.getByLabel('Source data').fill('{bad')
    await click('Convert to CSV')
    await panel.getByRole('alert').waitFor()
    await panel.getByLabel('Source data').fill('{"type":"Point","coordinates":[3,4]}')
    await click('Convert to CSV')
    assert.match(await result.inputValue(), /3,4/)
    assert.ok(await panel.locator('.sidebar-scroll').evaluate(el => el.scrollWidth <= el.clientWidth))
    console.log(width, 'passed')
    await page.close()
  }
} finally {
  await browser.close()
}
