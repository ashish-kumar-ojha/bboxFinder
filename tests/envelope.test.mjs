import test from 'node:test'
import assert from 'node:assert/strict'
import { parseEnvelope, bboxFromCoordinates, formatBBox, BBOX_FORMATS } from '../src/utils/bbox.ts'

const rectangle = [
  [-74, 40],
  [-72, 40],
  [-72, 43],
  [-74, 43],
  [-74, 40],
]
const concave = [
  [-73, 40],
  [-72, 41],
  [-73, 41],
  [-73, 43],
  [-74, 42],
  [-73, 40],
]
for (const [name, ring] of Object.entries({ rectangle, concave })) {
  test(name + ' exports the same rectangular envelope in all nine formats', () => {
    const box = bboxFromCoordinates([ring])
    assert.deepEqual(box, { minLng: -74, minLat: 40, maxLng: -72, maxLat: 43 })
    const out = Object.fromEntries(BBOX_FORMATS.map(f => [f.id, formatBBox(box, f.id)]))
    assert.equal(out['array-lnglat'], '[-74,40,-72,43]')
    assert.equal(out['array-latlng'], '[40,-74,43,-72]')
    assert.deepEqual(JSON.parse(out.object), box)
    assert.deepEqual(JSON.parse(out['geojson-bbox']), { bbox: [-74, 40, -72, 43] })
    assert.deepEqual(JSON.parse(out['geojson-polygon']).geometry, { type: 'Polygon', coordinates: [rectangle] })
    assert.equal(out.wkt, 'POLYGON((-74 40, -72 40, -72 43, -74 43, -74 40))')
    assert.equal(out.csv, '-74,40,-72,43')
    assert.equal(out.leaflet, '[[40,-74],[43,-72]]')
    assert.equal(out.postgis, 'ST_MakeEnvelope(-74, 40, -72, 43, 4326)')
  })
}
test('reject ambiguous date-line spans, invalid and collapsed bounds', () => {
  for (const x of [-179, 181, NaN, 179, 179.0000001]) {
    assert.equal(
      bboxFromCoordinates([
        [
          [179, 0],
          [x, 1],
          [179, 1],
          [179, 0],
        ],
      ]),
      null,
    )
  }
})

test('paste a copied envelope in default order', () => {
  assert.deepEqual(parseEnvelope(formatBBox(bboxFromCoordinates([concave]), 'array-lnglat')), [-74, 40, -72, 43])
  for (const raw of ['[179,0,-179,1]', '0,0,2,92', '[null,2,4,5]', '[]', '[0,0,0,1]'])
    assert.equal(parseEnvelope(raw), null)
})
