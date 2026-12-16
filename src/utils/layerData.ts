import { kml, gpx } from '@tmcw/togeojson'
import Papa from 'papaparse'
import type { FeatureCollection, Geometry, Feature } from 'geojson'

export type Bounds = [number, number, number, number]
export type Dataset = { name: string; data: FeatureCollection; bounds: Bounds; types: string[] }
export type Mapping = { x: number; y: number }
export type Table = { headers: string[]; rows: string[][]; mapping: Mapping }

export function csvTable(text: string): Table {
  const { data, errors } = Papa.parse<string[]>(text.trim(), {
    skipEmptyLines: 'greedy',
    delimitersToGuess: [',', ';', '\t', '|'],
  })
  if (errors.length || !data.length || data[0].length < 2) throw new Error('Check CSV delimiters and quotes.')
  const first = data[0].map(s => s.trim())
  const headerless = first.slice(0, 2).every(v => v !== '' && Number.isFinite(Number(v)))
  const headers = headerless ? first.map((_, i) => 'Column ' + (i + 1)) : first
  if (headers.some(h => !h) || new Set(headers).size !== headers.length)
    throw new Error('CSV columns need unique, nonempty names.')
  const rows = headerless ? data : data.slice(1)
  if (!rows.length) throw new Error('CSV has no data rows.')
  return {
    headers,
    rows,
    mapping: headerless
      ? { x: 0, y: 1 }
      : {
          x: headers.findIndex(h => /^(lng|lon|long|longitude|x)$/i.test(h)),
          y: headers.findIndex(h => /^(lat|latitude|y)$/i.test(h)),
        },
  }
}

export function csvPoints(table: Table, { x, y } = table.mapping): FeatureCollection {
  if (x < 0 || y < 0 || x === y) throw new Error('Choose different longitude and latitude columns.')
  return {
    type: 'FeatureCollection',
    features: table.rows.map((row, i) => {
      const coords = [row[x], row[y]].map(v => (v?.trim() ? Number(v) : NaN))
      if (
        row.length !== table.headers.length ||
        !coords.every(Number.isFinite) ||
        Math.abs(coords[0]) > 180 ||
        Math.abs(coords[1]) > 90
      )
        throw new Error('Check coordinates and columns in data row ' + (i + 1) + '.')
      return {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: coords },
        properties: Object.fromEntries(table.headers.map((h, j) => [h, row[j]])),
      }
    }),
  }
}

export function parseLayer(
  text: string,
  format: 'geojson' | 'kml' | 'gpx' | 'csv',
  mapping?: Mapping,
): FeatureCollection {
  if (format === 'csv') return csvPoints(csvTable(text), mapping)
  if (format === 'geojson') {
    const value = JSON.parse(text)
    if (value?.type === 'FeatureCollection') return value
    return {
      type: 'FeatureCollection',
      features: [value?.type === 'Feature' ? value : { type: 'Feature', properties: {}, geometry: value }],
    }
  }
  const doc = new DOMParser().parseFromString(text, 'application/xml')
  if (doc.querySelector('parsererror') || doc.documentElement.localName.toLowerCase() !== format)
    throw new Error('Invalid ' + format.toUpperCase() + ' document.')
  return (format === 'kml' ? kml(doc) : gpx(doc)) as FeatureCollection
}

export function dataset(name: string, data: FeatureCollection): Dataset {
  const bounds: Bounds = [Infinity, Infinity, -Infinity, -Infinity]
  const types = new Set<string>()
  function visit(coords: unknown, depth: number) {
    if (!Array.isArray(coords) || !coords.length) throw new Error('Missing geometry coordinates.')
    if (depth) {
      for (const child of coords) visit(child, depth - 1)
      return
    }
    const [x, y] = coords
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 180 || Math.abs(y) > 90)
      throw new Error('Expected WGS 84 longitude and latitude. Check coordinate order and projection.')
    bounds[0] = Math.min(bounds[0], x)
    bounds[1] = Math.min(bounds[1], y)
    bounds[2] = Math.max(bounds[2], x)
    bounds[3] = Math.max(bounds[3], y)
  }
  function walk(g: Geometry) {
    if (g.type === 'GeometryCollection') {
      g.geometries.forEach(walk)
      return
    }
    const depth = { Point: 0, MultiPoint: 1, LineString: 1, MultiLineString: 2, Polygon: 2, MultiPolygon: 3 }[g.type]
    if (typeof depth !== 'number') throw new Error('Unsupported geometry.')
    types.add(g.type)
    visit(g.coordinates, depth)
  }
  if (!Array.isArray(data.features)) throw new Error('Invalid feature collection.')
  for (const feature of data.features) {
    if (feature?.type !== 'Feature') throw new Error('Expected GeoJSON features.')
    if (feature.geometry) walk(feature.geometry)
  }
  if (!types.size) throw new Error('No mappable features found.')
  return { name, data, bounds, types: [...types] }
}

export async function shapefiles(file: File) {
  const [{ unzipSync }, shp] = await Promise.all([import('fflate'), import('shpjs')])
  let total = 0
  const archive = unzipSync(new Uint8Array(await file.arrayBuffer()), {
    filter(entry) {
      if (!/\.(shp|dbf|prj|cpg)$/i.test(entry.name) || entry.name.startsWith('__MACOSX/')) return false
      total += entry.originalSize
      if (total > 64 * 1024 * 1024) throw new Error('Expanded archive exceeds 64 MB.')
      return true
    },
  })
  const parts = new Map(Object.entries(archive).map(([key, val]) => [key.toLowerCase(), val] as const))
  const keys = Array.from(parts.keys()).filter(k => k.endsWith('.shp'))
  if (!keys.length) throw new Error('ZIP needs at least one .shp file.')
  return keys.map(key => {
    const stem = key.slice(0, -4)
    const dbf = parts.get(stem + '.dbf')
    const prj = parts.get(stem + '.prj')
    const geometry = shp.parseShp(parts.get(key)!.slice().buffer, prj ? new TextDecoder().decode(prj) : undefined)
    const rows = dbf
      ? shp.parseDbf(dbf.slice().buffer, parts.get(stem + '.cpg')?.slice().buffer ?? new ArrayBuffer(0))
      : null
    if (rows && rows.length !== geometry.length) throw new Error('Shapefile and DBF record counts differ.')
    const features: Feature[] = geometry.map((g, i) => ({ type: 'Feature', properties: rows?.[i] ?? {}, geometry: g }))
    return dataset(file.name + ' · ' + stem, { type: 'FeatureCollection', features })
  })
}
