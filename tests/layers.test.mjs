import assert from 'node:assert/strict'
import test from 'node:test'
import { zipSync } from 'fflate'
import { csvTable, csvPoints, dataset, parseLayer, shapefiles } from '../src/utils/layerData.ts'

test('CSV maps user columns and preserves quoted fields and zeroes', () => {
  const table = csvTable('station,east,north\n"Pier, A",0,2\nB,10,-1')
  assert.throws(() => csvPoints(table))
  assert.throws(() => csvPoints(table, { x: 1, y: 1 }))
  const layer = dataset('stations', csvPoints(table, { x: 1, y: 2 }))
  assert.equal(layer.data.features[0].properties.station, 'Pier, A')
  assert.deepEqual(layer.bounds, [0, -1, 10, 2])
  assert.throws(() => parseLayer('lon,lat\n,2', 'csv'))
  assert.throws(() => parseLayer('lon,lat\n90,91', 'csv'))
})
test('bounds include collection children and multipart coordinates', () => {
  const layer = dataset(
    'mixed',
    parseLayer(
      JSON.stringify({
        type: 'GeometryCollection',
        geometries: [
          {
            type: 'MultiPoint',
            coordinates: [
              [3, -2],
              [5, 7],
            ],
          },
          {
            type: 'LineString',
            coordinates: [
              [-3, 4],
              [0, 1],
            ],
          },
        ],
      }),
      'geojson',
    ),
  )
  assert.deepEqual(layer.bounds, [-3, -2, 5, 7])
  assert.deepEqual(layer.types, ['MultiPoint', 'LineString'])
  assert.throws(() => dataset('bad', parseLayer('{}', 'geojson')))
})
test('ZIP with two point layers, DBF and nested uppercase filenames', async () => {
  const shp = Buffer.alloc(128)
  shp.writeInt32BE(9994, 0)
  shp.writeInt32BE(64, 24)
  shp.writeInt32LE(1000, 28)
  shp.writeInt32LE(1, 32)
  shp.writeInt32BE(1, 100)
  shp.writeInt32BE(10, 104)
  shp.writeInt32LE(1, 108)
  for (const offset of [36, 52, 112]) {
    shp.writeDoubleLE(12, offset)
    shp.writeDoubleLE(13, offset + 8)
  }
  const dbf = Buffer.alloc(72)
  dbf[0] = 3
  dbf.writeUInt32LE(1, 4)
  dbf.writeUInt16LE(65, 8)
  dbf.writeUInt16LE(6, 10)
  dbf.write('name', 32)
  dbf[43] = 67
  dbf[48] = 5
  dbf[64] = 13
  dbf.write(' Paris', 65)
  dbf[71] = 26
  const zip = zipSync({ 'dir/A.SHP': shp, 'dir/A.DBF': dbf, 'b.shp': shp })
  const layers = await shapefiles(new File([zip], 'example.zip'))
  assert.equal(layers.length, 2)
  assert.deepEqual(layers[0].bounds, [12, 13, 12, 13])
  assert.equal(layers[0].data.features[0].properties.name, 'Paris')
  await assert.rejects(shapefiles(new File([zipSync({})], 'empty.zip')))
})
