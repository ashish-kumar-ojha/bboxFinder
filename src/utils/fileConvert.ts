export type GeoFormat = 'geojson' | 'kml' | 'wkt' | 'gpx' | 'csv'

export const GEO_FORMATS: { id: GeoFormat; label: string; ext: string }[] = [
  { id: 'geojson', label: 'GeoJSON', ext: 'geojson' },
  { id: 'kml', label: 'KML', ext: 'kml' },
  { id: 'wkt', label: 'WKT', ext: 'wkt' },
  { id: 'gpx', label: 'GPX', ext: 'gpx' },
  { id: 'csv', label: 'CSV', ext: 'csv' },
]

type LngLat = [number, number]

type SimpleGeometry =
  | { type: 'Point'; coordinates: LngLat }
  | { type: 'LineString'; coordinates: LngLat[] }
  | { type: 'Polygon'; coordinates: LngLat[][] }

interface SimpleFeature {
  geometry: SimpleGeometry
  name?: string
}

function num(value: string) {
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

function parseCoordPair(raw: string): LngLat | null {
  const parts = raw
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
  const lng = num(parts[0] ?? '')
  const lat = num(parts[1] ?? '')
  if (lng === null || lat === null) return null
  return [lng, lat]
}

function xmlEscape(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function coordText(points: LngLat[]) {
  return points.map(([lng, lat]) => `${lng},${lat}`).join(' ')
}

function flattenGeometry(geometry: GeoJSONGeometry, name?: string): SimpleFeature[] {
  switch (geometry.type) {
    case 'Point':
      return [{ geometry: { type: 'Point', coordinates: geometry.coordinates.slice(0, 2) as LngLat }, name }]
    case 'LineString':
      return [
        { geometry: { type: 'LineString', coordinates: geometry.coordinates.map(c => c.slice(0, 2) as LngLat) }, name },
      ]
    case 'Polygon':
      return [
        {
          geometry: {
            type: 'Polygon',
            coordinates: geometry.coordinates.map(ring => ring.map(c => c.slice(0, 2) as LngLat)),
          },
          name,
        },
      ]
    case 'MultiPoint':
      return geometry.coordinates.map((c, i) => ({
        geometry: { type: 'Point' as const, coordinates: c.slice(0, 2) as LngLat },
        name: name ? `${name} ${i + 1}` : undefined,
      }))
    case 'MultiLineString':
      return geometry.coordinates.map((line, i) => ({
        geometry: { type: 'LineString' as const, coordinates: line.map(c => c.slice(0, 2) as LngLat) },
        name: name ? `${name} ${i + 1}` : undefined,
      }))
    case 'MultiPolygon':
      return geometry.coordinates.map((poly, i) => ({
        geometry: { type: 'Polygon' as const, coordinates: poly.map(ring => ring.map(c => c.slice(0, 2) as LngLat)) },
        name: name ? `${name} ${i + 1}` : undefined,
      }))
    case 'GeometryCollection':
      return geometry.geometries.flatMap(child => flattenGeometry(child, name))
    default:
      return []
  }
}

type GeoJSONGeometry =
  | { type: 'Point'; coordinates: number[] }
  | { type: 'LineString'; coordinates: number[][] }
  | { type: 'Polygon'; coordinates: number[][][] }
  | { type: 'MultiPoint'; coordinates: number[][] }
  | { type: 'MultiLineString'; coordinates: number[][][] }
  | { type: 'MultiPolygon'; coordinates: number[][][][] }
  | { type: 'GeometryCollection'; geometries: GeoJSONGeometry[] }

function parseGeoJSON(text: string): SimpleFeature[] {
  const data = JSON.parse(text) as {
    type?: string
    features?: { geometry?: GeoJSONGeometry | null; properties?: { name?: string } | null }[]
    geometries?: GeoJSONGeometry[]
    geometry?: GeoJSONGeometry | null
    properties?: { name?: string } | null
    coordinates?: unknown
  }

  if (data.type === 'FeatureCollection' && Array.isArray(data.features)) {
    return data.features.flatMap(feature =>
      feature.geometry ? flattenGeometry(feature.geometry, feature.properties?.name) : [],
    )
  }

  if (data.type === 'Feature' && data.geometry) {
    return flattenGeometry(data.geometry, data.properties?.name)
  }

  if (data.type === 'GeometryCollection' && Array.isArray(data.geometries)) {
    return data.geometries.flatMap(geometry => flattenGeometry(geometry))
  }

  if (data.type && data.coordinates) {
    return flattenGeometry(data as GeoJSONGeometry)
  }

  throw new Error('Unrecognized GeoJSON')
}

function kmlCoordinates(node: Element): LngLat[] {
  const text = node.querySelector(':scope > coordinates')?.textContent ?? ''
  return text
    .trim()
    .split(/\s+/)
    .map(token => {
      const [lng, lat] = token.split(',')
      const pair = parseCoordPair(`${lng ?? ''} ${lat ?? ''}`)
      return pair
    })
    .filter((pair): pair is LngLat => pair !== null)
}

function kmlGeometry(node: Element, name?: string): SimpleFeature[] {
  const tag = node.localName
  if (tag === 'Point') {
    const point = kmlCoordinates(node)[0]
    return point ? [{ geometry: { type: 'Point', coordinates: point }, name }] : []
  }
  if (tag === 'LineString') {
    const line = kmlCoordinates(node)
    return line.length ? [{ geometry: { type: 'LineString', coordinates: line }, name }] : []
  }
  if (tag === 'Polygon') {
    const rings = [...node.querySelectorAll('LinearRing')].map(ring => kmlCoordinates(ring)).filter(ring => ring.length)
    return rings.length ? [{ geometry: { type: 'Polygon', coordinates: rings }, name }] : []
  }
  if (tag === 'MultiGeometry') {
    return [...node.children].flatMap(child => kmlGeometry(child as Element, name))
  }
  return []
}

function parseKml(text: string): SimpleFeature[] {
  const doc = new DOMParser().parseFromString(text, 'text/xml')
  if (doc.querySelector('parsererror')) throw new Error('Invalid KML')
  const placemarks = [...doc.getElementsByTagName('Placemark')]
  const features = placemarks.flatMap(placemark => {
    const name = placemark.querySelector(':scope > name')?.textContent?.trim() || undefined
    return [...placemark.children].flatMap(child => kmlGeometry(child as Element, name))
  })
  if (!features.length) throw new Error('No KML placemarks found')
  return features
}

function parseGpx(text: string): SimpleFeature[] {
  const doc = new DOMParser().parseFromString(text, 'text/xml')
  if (doc.querySelector('parsererror')) throw new Error('Invalid GPX')
  const features: SimpleFeature[] = []

  for (const wpt of doc.getElementsByTagName('wpt')) {
    const lat = num(wpt.getAttribute('lat') ?? '')
    const lng = num(wpt.getAttribute('lon') ?? '')
    if (lat === null || lng === null) continue
    features.push({
      geometry: { type: 'Point', coordinates: [lng, lat] },
      name: wpt.querySelector('name')?.textContent?.trim() || undefined,
    })
  }

  for (const trk of doc.getElementsByTagName('trk')) {
    const name = trk.querySelector(':scope > name')?.textContent?.trim() || undefined
    const points: LngLat[] = []
    for (const pt of trk.getElementsByTagName('trkpt')) {
      const lat = num(pt.getAttribute('lat') ?? '')
      const lng = num(pt.getAttribute('lon') ?? '')
      if (lat !== null && lng !== null) points.push([lng, lat])
    }
    if (points.length) features.push({ geometry: { type: 'LineString', coordinates: points }, name })
  }

  if (!features.length) throw new Error('No GPX waypoints or tracks found')
  return features
}

function parseWktBody(body: string, type: SimpleGeometry['type']): SimpleFeature | null {
  if (type === 'Point') {
    const point = parseCoordPair(body)
    return point ? { geometry: { type: 'Point', coordinates: point } } : null
  }
  if (type === 'LineString') {
    const line = body
      .split(',')
      .map(parseCoordPair)
      .filter((pair): pair is LngLat => pair !== null)
    return line.length ? { geometry: { type: 'LineString', coordinates: line } } : null
  }
  const rings = body
    .split('),')
    .map(ring =>
      ring
        .replace(/[()]/g, '')
        .split(',')
        .map(parseCoordPair)
        .filter((pair): pair is LngLat => pair !== null),
    )
    .filter(ring => ring.length)
  return rings.length ? { geometry: { type: 'Polygon', coordinates: rings } } : null
}

function parseWkt(text: string): SimpleFeature[] {
  const pattern = /(MULTI)?(POINT|LINESTRING|POLYGON)\s*\((.*)\)/gi
  const features: SimpleFeature[] = []
  let match: RegExpExecArray | null
  const source = text.trim()
  while ((match = pattern.exec(source))) {
    const multi = Boolean(match[1])
    const kind = match[2].toUpperCase()
    const body = match[3]
    const type: SimpleGeometry['type'] = kind === 'POINT' ? 'Point' : kind === 'LINESTRING' ? 'LineString' : 'Polygon'
    if (!multi) {
      const feature = parseWktBody(body, type)
      if (feature) features.push(feature)
      continue
    }
    const parts = body.split(/\)\s*,\s*\(/)
    for (const part of parts) {
      const feature = parseWktBody(part, type)
      if (feature) features.push(feature)
    }
  }
  if (!features.length) throw new Error('No WKT geometries found')
  return features
}

function parseCsv(text: string): SimpleFeature[] {
  const rows = text
    .trim()
    .split(/\r?\n/)
    .map(row => row.split(',').map(cell => cell.trim()))
    .filter(row => row.some(Boolean))
  if (!rows.length) throw new Error('Empty CSV')

  const header = rows[0].map(cell => cell.toLowerCase())
  const lngIndex = header.findIndex(cell => ['lng', 'lon', 'long', 'longitude', 'x'].includes(cell))
  const latIndex = header.findIndex(cell => ['lat', 'latitude', 'y'].includes(cell))
  const hasHeader = lngIndex >= 0 && latIndex >= 0
  const data = hasHeader ? rows.slice(1) : rows
  const lngCol = hasHeader ? lngIndex : 0
  const latCol = hasHeader ? latIndex : 1

  const features = data.flatMap(row => {
    const lng = num(row[lngCol] ?? '')
    const lat = num(row[latCol] ?? '')
    if (lng === null || lat === null) return []
    return [{ geometry: { type: 'Point' as const, coordinates: [lng, lat] as LngLat } }]
  })
  if (!features.length) throw new Error('No coordinate rows found in CSV')
  return features
}

export function detectGeoFormat(text: string, filename?: string): GeoFormat | null {
  const ext = filename?.split('.').pop()?.toLowerCase()
  if (ext === 'geojson' || ext === 'json') return 'geojson'
  if (ext === 'kml') return 'kml'
  if (ext === 'gpx') return 'gpx'
  if (ext === 'wkt' || ext === 'txt') return 'wkt'
  if (ext === 'csv') return 'csv'

  const sample = text.trim().slice(0, 200).toLowerCase()
  if (sample.startsWith('{') || sample.startsWith('[')) return 'geojson'
  if (sample.includes('<kml')) return 'kml'
  if (sample.includes('<gpx')) return 'gpx'
  if (/^(multi)?(point|linestring|polygon)\b/.test(sample)) return 'wkt'
  if (sample.includes(',') && /lat|lng|lon/.test(sample)) return 'csv'
  return null
}

function parseFeatures(text: string, format: GeoFormat): SimpleFeature[] {
  const trimmed = text.trim()
  if (!trimmed) throw new Error('Nothing to convert')
  switch (format) {
    case 'geojson':
      return parseGeoJSON(trimmed)
    case 'kml':
      return parseKml(trimmed)
    case 'gpx':
      return parseGpx(trimmed)
    case 'wkt':
      return parseWkt(trimmed)
    case 'csv':
      return parseCsv(trimmed)
    default:
      return []
  }
}

function toWkt(geometry: SimpleGeometry) {
  if (geometry.type === 'Point') return `POINT (${geometry.coordinates[0]} ${geometry.coordinates[1]})`
  if (geometry.type === 'LineString') {
    return `LINESTRING (${geometry.coordinates.map(([lng, lat]) => `${lng} ${lat}`).join(', ')})`
  }
  const rings = geometry.coordinates.map(ring => `(${ring.map(([lng, lat]) => `${lng} ${lat}`).join(', ')})`).join(', ')
  return `POLYGON (${rings})`
}

function toGeoJSON(features: SimpleFeature[]) {
  return JSON.stringify(
    {
      type: 'FeatureCollection',
      features: features.map(feature => ({
        type: 'Feature',
        properties: feature.name ? { name: feature.name } : {},
        geometry: feature.geometry,
      })),
    },
    null,
    2,
  )
}

function toKml(features: SimpleFeature[]) {
  const placemarks = features
    .map(feature => {
      const name = feature.name ? `<name>${xmlEscape(feature.name)}</name>` : ''
      if (feature.geometry.type === 'Point') {
        return `<Placemark>${name}<Point><coordinates>${coordText([feature.geometry.coordinates])}</coordinates></Point></Placemark>`
      }
      if (feature.geometry.type === 'LineString') {
        return `<Placemark>${name}<LineString><coordinates>${coordText(feature.geometry.coordinates)}</coordinates></LineString></Placemark>`
      }
      const rings = feature.geometry.coordinates
        .map(ring => `<LinearRing><coordinates>${coordText(ring)}</coordinates></LinearRing>`)
        .join('')
      return `<Placemark>${name}<Polygon><outerBoundaryIs>${rings}</outerBoundaryIs></Polygon></Placemark>`
    })
    .join('')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document>${placemarks}</Document></kml>`
}

function toGpx(features: SimpleFeature[]) {
  const points = features
    .filter(feature => feature.geometry.type === 'Point')
    .map(feature => {
      const [lng, lat] = feature.geometry.coordinates as LngLat
      const name = feature.name ? `<name>${xmlEscape(feature.name)}</name>` : ''
      return `<wpt lat="${lat}" lon="${lng}">${name}</wpt>`
    })
    .join('')
  const tracks = features
    .filter(feature => feature.geometry.type !== 'Point')
    .map(feature => {
      const geometry = feature.geometry
      const coords: LngLat[] =
        geometry.type === 'LineString'
          ? geometry.coordinates
          : geometry.type === 'Polygon'
            ? geometry.coordinates[0]
            : []
      const name = feature.name ? `<name>${xmlEscape(feature.name)}</name>` : ''
      const pts = coords.map(([lng, lat]) => `<trkpt lat="${lat}" lon="${lng}"></trkpt>`).join('')
      return `<trk>${name}<trkseg>${pts}</trkseg></trk>`
    })
    .join('')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="GeoDock">${points}${tracks}</gpx>`
}

function csvEscape(value: string) {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

function toCsv(features: SimpleFeature[]) {
  const rows = ['name,type,lng,lat']
  features.forEach(feature => {
    const name = csvEscape(feature.name ?? '')
    const points =
      feature.geometry.type === 'Point'
        ? [feature.geometry.coordinates]
        : feature.geometry.type === 'LineString'
          ? feature.geometry.coordinates
          : feature.geometry.coordinates.flat()
    for (const [lng, lat] of points) rows.push(`${name},${feature.geometry.type},${lng},${lat}`)
  })
  return rows.join('\n')
}

export function convertGeoFile(text: string, from: GeoFormat, to: GeoFormat) {
  const features = parseFeatures(text, from)
  if (!features.length) throw new Error('No geometries found')

  switch (to) {
    case 'geojson':
      return toGeoJSON(features)
    case 'kml':
      return toKml(features)
    case 'wkt':
      return features.map(feature => toWkt(feature.geometry)).join('\n')
    case 'gpx':
      return toGpx(features)
    case 'csv':
      return toCsv(features)
    default:
      return ''
  }
}
