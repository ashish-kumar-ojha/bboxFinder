import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  for (const width of [1280, 360]) {
    const page = await browser.newPage({
      viewport: { width, height: 820 },
      hasTouch: width === 360,
      isMobile: width === 360,
    })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.setDefaultTimeout(12000)
    const panel = page.locator('#sidebar-content-panel')
    const click = name => page.getByRole('button', { name, exact: true }).click()
    const open = async () => {
      if (!(await panel.getByRole('heading', { name: 'Layers', exact: true }).isVisible())) await click('Layers')
    }
    await page.goto(process.argv[2] || 'http://127.0.0.1:4173/app/', { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.maplibregl-ctrl-scale')
    const files = [
      ['stations.csv', 'place,east,north\n"Pier, A",12,13\nNext,10,14'],
      [
        'route.gpx',
        '<gpx version="1.1"><trk><name>Track</name><trkseg><trkpt lon="12" lat="13"/><trkpt lon="12.1" lat="13.1"/></trkseg></trk></gpx>',
      ],
      [
        'place.kml',
        '<kml><Document><Placemark><name>Port</name><Point><coordinates>12,13</coordinates></Point></Placemark></Document></kml>',
      ],
      ['town.geojson', '{"type":"Point","coordinates":[11,13]}'],
    ]
    const transfer = await page.evaluateHandle(files => {
      const dt = new DataTransfer()
      for (const [name, data] of files) dt.items.add(new File([data], name))
      return dt
    }, files)
    await page.locator('main').dispatchEvent('drop', { dataTransfer: transfer })
    await panel.getByLabel('Longitude (X)').selectOption('1')
    await panel.getByLabel('Latitude (Y)').selectOption('2')
    await click('Add points')
    await open()
    await panel.getByText('stations.csv', { exact: true }).waitFor()
    assert.equal(await panel.locator('article').count(), 4)
    for (const [file, attr] of [
      ['place.kml', 'Port'],
      ['route.gpx', 'Track'],
      ['stations.csv', 'Pier, A'],
    ]) {
      const card = panel.locator('article').filter({ hasText: file })
      await card.locator('summary').click()
      await card.getByText(attr, { exact: true }).waitFor()
    }
    await click('Hide town.geojson')
    if (width === 1280) {
      await page.evaluate(() => {
        window.readyForLayers = false
        window.addEventListener(
          'map-draw-ready',
          () => {
            window.readyForLayers = true
          },
          { once: true },
        )
      })
      await click('Basemap')
      await page.getByRole('menuitemradio', { name: /Liberty/ }).click()
      await page.waitForFunction(() => window.readyForLayers)
      if (process.argv[2]?.includes('5173')) {
        const layers = await page.evaluate(async () => {
          const { mapController } = await import('/src/map/MapController.tsx')
          const map = mapController.getMap()
          return map
            .getStyle()
            .layers.filter(l => l.id.startsWith('import-'))
            .map(l => l.layout?.visibility)
        })
        assert.equal(layers.length, 12)
        assert.equal(layers.filter(v => v === 'none').length, 3)
      }
    }
    await click('Show town.geojson')
    await click('Remove town.geojson')
    assert.equal(await panel.locator('article').count(), 3)
    await panel.locator('article').filter({ hasText: 'stations.csv' }).getByRole('button', { name: 'Convert' }).click()
    await click('Convert to GeoJSON')
    const out = JSON.parse(await panel.getByLabel('Converted data').inputValue())
    assert.equal(out.features[0].properties.place, 'Pier, A')
    await open()
    assert.equal(await panel.locator('article').count(), 3)
    assert.ok(await panel.locator('.sidebar-scroll').evaluate(el => el.scrollWidth <= el.clientWidth))
    await panel
      .locator('input[type=file]')
      .setInputFiles({
        name: 'bad.geojson',
        mimeType: 'application/json',
        buffer: Buffer.from('{"type":"Point","coordinates":[20,130]}'),
      })
    await panel.getByRole('alert').waitFor()
    assert.equal(await panel.locator('article').count(), 3)
    assert.deepEqual(errors, [])
    console.log(width, 'drop, mapping, layers, metadata, visibility, removal and conversion passed')
    await page.close()
  }
} finally {
  await browser.close()
}
