export interface BBox {
  minLng: number
  minLat: number
  maxLng: number
  maxLat: number
}

export type BBoxFormatId =
  | 'array-lnglat'
  | 'array-latlng'
  | 'object'
  | 'wkt'
  | 'geojson-bbox'
  | 'geojson-polygon'
  | 'leaflet'
  | 'csv'
  | 'postgis'

export interface BBoxFormatOption {
  id: BBoxFormatId
  label: string
  hint: string
}

export const BBOX_FORMATS: BBoxFormatOption[] = [
  { id: 'array-lnglat', label: 'Array [minLng, minLat, maxLng, maxLat]', hint: 'West, south, east, north' },
  { id: 'array-latlng', label: 'Array [minLat, minLng, maxLat, maxLng]', hint: 'South, west, north, east' },
  { id: 'object', label: 'Object { minLng, minLat, … }', hint: 'West, south, east, north' },
  { id: 'wkt', label: 'WKT envelope', hint: 'Longitude latitude, starting southwest' },
  { id: 'geojson-bbox', label: 'JSON bbox member', hint: 'West, south, east, north' },
  { id: 'geojson-polygon', label: 'GeoJSON envelope polygon', hint: 'Longitude, latitude · starting southwest' },
  { id: 'leaflet', label: 'Leaflet bounds', hint: '[[south, west], [north, east]]' },
  { id: 'csv', label: 'CSV', hint: 'minLng,minLat,maxLng,maxLat' },
  { id: 'postgis', label: 'PostGIS ST_MakeEnvelope', hint: 'West, south, east, north · SRID 4326' },
]

function n(value: number) {
  return Number(value.toFixed(6))
}

export const BOUNDS_WARNING =
  'Cannot export this envelope. Date-line crossings and spans over 180° are unsupported. Draw separate areas on either side or check the coordinates.'

export function bboxFromCoordinates(coordinates: number[][][]): BBox | null {
  const ring = coordinates[0]
  if (!ring || ring.length < 4) return null

  let minLng = Infinity
  let minLat = Infinity
  let maxLng = -Infinity
  let maxLat = -Infinity

  for (const point of ring) {
    const [lng, lat] = point
    if (!Number.isFinite(lng) || !Number.isFinite(lat) || Math.abs(lng) > 180 || Math.abs(lat) > 90) return null
    if (lng < minLng) minLng = lng
    if (lat < minLat) minLat = lat
    if (lng > maxLng) maxLng = lng
    if (lat > maxLat) maxLat = lat
  }

  // A wrapped edge can look like a nearly global rectangle after min/max.
  if (maxLng - minLng > 180 || n(minLng) === n(maxLng) || n(minLat) === n(maxLat)) return null

  return { minLng, minLat, maxLng, maxLat }
}

export function formatBBoxArray(bbox: BBox): string {
  return formatBBox(bbox, 'array-lnglat')
}

export function envelopeDigits(bbox: BBox, digits: number) {
  if (
    Number(bbox.minLng.toFixed(digits)) === Number(bbox.maxLng.toFixed(digits)) ||
    Number(bbox.minLat.toFixed(digits)) === Number(bbox.maxLat.toFixed(digits))
  )
    digits = Math.max(6, digits)
  return digits
}
export function formatBBox(bbox: BBox, format: BBoxFormatId, digits = 6): string {
  digits = envelopeDigits(bbox, digits)
  const minLng = Number(bbox.minLng.toFixed(digits))
  const minLat = Number(bbox.minLat.toFixed(digits))
  const maxLng = Number(bbox.maxLng.toFixed(digits))
  const maxLat = Number(bbox.maxLat.toFixed(digits))

  switch (format) {
    case 'array-lnglat':
      return JSON.stringify([minLng, minLat, maxLng, maxLat])
    case 'array-latlng':
      return JSON.stringify([minLat, minLng, maxLat, maxLng])
    case 'object':
      return JSON.stringify({ minLng, minLat, maxLng, maxLat }, null, 2)
    case 'wkt':
      return `POLYGON((${minLng} ${minLat}, ${maxLng} ${minLat}, ${maxLng} ${maxLat}, ${minLng} ${maxLat}, ${minLng} ${minLat}))`
    case 'geojson-bbox':
      return JSON.stringify({ bbox: [minLng, minLat, maxLng, maxLat] }, null, 2)
    case 'geojson-polygon':
      return JSON.stringify(
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'Polygon',
            coordinates: [
              [
                [minLng, minLat],
                [maxLng, minLat],
                [maxLng, maxLat],
                [minLng, maxLat],
                [minLng, minLat],
              ],
            ],
          },
        },
        null,
        2,
      )
    case 'leaflet':
      return JSON.stringify([
        [minLat, minLng],
        [maxLat, maxLng],
      ])
    case 'csv':
      return `${minLng},${minLat},${maxLng},${maxLat}`
    case 'postgis':
      return `ST_MakeEnvelope(${minLng}, ${minLat}, ${maxLng}, ${maxLat}, 4326)`
    default:
      return JSON.stringify([minLng, minLat, maxLng, maxLat])
  }
}

export function parseEnvelope(raw: string): [number, number, number, number] | null {
  try {
    const text = raw.trim()
    const arr = JSON.parse(text.startsWith('[') ? text : '[' + text + ']')
    if (!Array.isArray(arr) || arr.length !== 4 || !arr.every(Number.isFinite)) return null
    const [w, s, e, n] = arr
    if (w < -180 || e > 180 || s < -90 || n > 90 || w >= e || s >= n || e - w > 180) return null
    return [w, s, e, n]
  } catch {
    return null
  }
}

export const extensions: Record<BBoxFormatId, string> = {
  'array-lnglat': 'json',
  'array-latlng': 'json',
  object: 'json',
  wkt: 'wkt',
  'geojson-bbox': 'json',
  'geojson-polygon': 'geojson',
  leaflet: 'json',
  csv: 'csv',
  postgis: 'sql',
}
