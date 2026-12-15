import test from 'node:test'
import assert from 'node:assert/strict'
import { original, measure, rectangle, centered, readProject, projectLink } from '../src/utils/study.ts'
import { convertGeoFile } from '../src/utils/fileConvert.ts'
const ring = [
  [1, 1],
  [4, 1],
  [4, 5],
  [2, 3],
  [1, 5],
  [1, 1],
]
test('concave geometry round trips via Convert, CSV has each vertex once', () => {
  for (const fmt of ['geojson', 'wkt']) {
    const other = fmt === 'geojson' ? 'wkt' : 'geojson'
    const encoded = convertGeoFile(original(ring, fmt), fmt, other)
    const json = other === 'geojson' ? encoded : convertGeoFile(encoded, other, 'geojson')
    assert.deepEqual(JSON.parse(json).features[0].geometry.coordinates, [ring])
  }
  assert.equal(original(ring, 'csv'), 'vertex,longitude,latitude\n1,1,1\n2,4,1\n3,4,5\n4,2,3\n5,1,5')
})
test('spherical octant, reversed winding and small equatorial circle', () => {
  const R = 6371008.8
  const octant = [
    [0, 0],
    [90, 0],
    [0, 90],
    [0, 0],
  ]
  for (const r of [octant, octant.slice().reverse()]) {
    const m = measure(r)
    assert.ok(Math.abs(m.squareMeters - (Math.PI * R * R) / 2) < 1)
    assert.ok(Math.abs(m.meters - 1.5 * Math.PI * R) < 0.001)
    assert.ok(Math.abs(m.center[0] - 45) < 1e-6 && Math.abs(m.center[1] - 35.26439) < 1e-5)
  }
  const circle = Array.from({ length: 360 }, (_, i) => [
    (Math.cos((i * Math.PI) / 180) * 180000) / Math.PI / R,
    (Math.sin((i * Math.PI) / 180) * 180000) / Math.PI / R,
  ])
  const m = measure([...circle, circle[0]])
  assert.ok(Math.abs(m.squareMeters - Math.PI * 1e6) < 200)
  assert.ok(Math.abs(m.meters - 2 * Math.PI * 1000) < 1)
})
test('axis swaps, rounding, dimensions, range checks', () => {
  assert.deepEqual(rectangle('[10,120,11,121]', true), rectangle('120,10,121,11'))
  assert.equal(rectangle('10,120,11,121'), null)
  assert.equal(rectangle('1,1,1.001,3', false, 2), null)
  assert.equal(rectangle('179,1,-179,2'), null)
  const box = rectangle(centered(0, 0, 10, 20))
  assert.ok(Math.abs(measure(box).meters - 60000) < 1)
})
test('project preview validation, share URL and large file round trip', () => {
  const p = { version: 1, name: 'Test & 水', areas: [{ mode: 'polygon', ring }] }
  assert.deepEqual(readProject(decodeURIComponent(projectLink(p, 'https://example.org/#old').split('#study=')[1])), p)
  const large = { ...p, areas: Array(400).fill(p.areas[0]) }
  assert.throws(() => projectLink(large, 'https://example.org/'))
  assert.deepEqual(readProject(JSON.stringify(large)), large)
  assert.throws(() => readProject(JSON.stringify({ ...p, areas: [{ mode: 'polygon', ring: [[NaN, 5]] }] })))
})
