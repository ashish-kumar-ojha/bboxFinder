import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
const page = await browser.newPage({
  permissions: ['clipboard-write', 'clipboard-read'],
  viewport: { width: 1280, height: 860 },
})
page.setDefaultTimeout(9000)
const b = name => page.getByRole('button', { name, exact: true })
const code = page.locator('#sidebar-content-panel code')
page.on('pageerror', err => console.log(err.message))
try {
  await page.goto(process.argv[2] || 'http://127.0.0.1:4173/app/', { waitUntil: 'domcontentloaded' })
  await page.waitForSelector(
    '[aria-pressed=false]:enabled[disabled=false],#sidebar-content-panel button[aria-pressed]:enabled',
  )
  await page.getByText('Enter or edit bounds').click()
  const raw = page.getByPlaceholder('-74,40,-72,43')
  await raw.fill('40,-74,43,-72')
  await b('Swap axes').click()
  await b('Add rectangle').click()
  assert.equal(await code.textContent(), '[-74,40,-72,43]')
  await raw.fill('40,-74,44,-71')
  await b('Update selected').click()
  assert.equal(await code.textContent(), '[-74,40,-71,44]')
  await b('Undo').click()
  assert.equal(await code.textContent(), '[-74,40,-72,43]')
  console.log('Bounds update and undo passed')
  await page.getByText('Save, open or share').click()
  await page.getByPlaceholder('Project name').fill('Fixture')
  await b('Save locally').click()
  await b('Copy link').click()
  const url = await page.evaluate(() => navigator.clipboard.readText())
  assert.ok(url.includes('#study='))
  const file = page.waitForEvent('download')
  await b('Download project').click()
  const path = await (await file).path()
  await b('Clear all').click()
  await b('Preview Fixture').click()
  await b('Open project').click()
  assert.equal(await code.textContent(), '[-74,40,-72,43]')
  await page.locator('input[type=file]').setInputFiles(path)
  await b('Open project').click()
  await page.goto('about:blank')
  await page.goto(url, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('#sidebar-content-panel button[aria-pressed]:enabled')
  await b('Open project').click()
  assert.equal(await code.textContent(), '[-74,40,-72,43]')
  console.log('Local, file and link previews passed')
  await b('Clear all').click()
  await page.getByRole('button', { name: /Circle/ }).click()
  await page.waitForTimeout(900)
  await page.mouse.click(750, 350)
  await page.mouse.move(840, 450, { steps: 8 })
  await page.mouse.click(840, 450)
  await page.getByText(/Centroid/).waitFor()
  await b('Edit on map').click()
  const before = await page.getByText(/Centroid/).innerText()
  await page.mouse.move(750, 350)
  await page.mouse.down()
  await page.mouse.move(790, 380, { steps: 10 })
  await page.mouse.up()
  assert.notEqual(await page.getByText(/Centroid/).innerText(), before)
  await b('Original').click()
  await page.getByLabel('Original geometry').selectOption('csv')
  const dl = page.waitForEvent('download')
  await b('Download CSV').click()
  assert.ok((await dl).suggestedFilename().endsWith('.csv'))
  console.log('Circle editing and CSV export passed')
  await b('Clear all').click()
  await page.getByRole('button', { name: /Polygon/ }).click()
  for (const [x, y] of [
    [600, 200],
    [900, 200],
    [900, 500],
    [720, 340],
    [600, 500],
    [600, 200],
  ]) {
    await page.mouse.move(x, y, { steps: 6 })
    await page.mouse.click(x, y)
  }
  await page.getByText(/Centroid/).waitFor()
  await b('Edit on map').click()
  const perimeter = await page.getByText(/Perimeter/).innerText()
  await page.mouse.move(720, 340)
  await page.mouse.down()
  await page.mouse.move(740, 410, { steps: 10 })
  await page.mouse.up()
  assert.notEqual(await page.getByText(/Perimeter/).innerText(), perimeter)
  console.log('Polygon vertex edit recalculated perimeter')
} catch (err) {
  console.log((await page.locator('body').innerText()).slice(-850))
  throw err
} finally {
  await browser.close()
}
