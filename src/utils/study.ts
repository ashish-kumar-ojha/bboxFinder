import { geoArea, geoCentroid, geoLength } from 'd3-geo'

import { bboxFromCoordinates, parseEnvelope } from './bbox.ts'

export type Area = { name?: string; mode: string; ring: number[][] }
export type Project = { version: 1; name: string; areas: Area[] }
export type OriginalFormat = 'geojson' | 'wkt' | 'csv'
const radius = 6371008.8

export function measure(ring: number[][]) {
  // D3 uses clockwise exterior rings for spherical regions under a hemisphere.
  const polygon: GeoJSON.Polygon = { type: 'Polygon', coordinates: [ring] }
  if (geoArea(polygon) > 2 * Math.PI) polygon.coordinates = [ring.slice().reverse()]
  return {
    squareMeters: geoArea(polygon) * radius ** 2,
    meters: geoLength({ type: 'LineString', coordinates: ring }) * radius,
    center: geoCentroid(polygon),
  }
}

export function original(ring: number[][], format: OriginalFormat) {
  if (format === 'csv')
    return ['vertex,longitude,latitude', ...ring.slice(0, -1).map(([x, y], i) => [i + 1, x, y].join(','))].join('\n')
  if (format === 'wkt') return 'POLYGON ((' + ring.map(p => p.join(' ')).join(', ') + '))'
  return JSON.stringify({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } })
}

export function rectangle(raw: string, swap = false, digits = 6) {
  let values: unknown
  try {
    values = JSON.parse(raw.trim().startsWith('[') ? raw : '[' + raw + ']')
  } catch {
    return null
  }
  if (!Array.isArray(values) || values.length !== 4 || !values.every(Number.isFinite)) return null
  const [a, b, c, d] = values
  const parsed = parseEnvelope(JSON.stringify(swap ? [b, a, d, c] : values))
  if (!parsed) return null
  const [w, s, e, n] = parsed.map(v => Number(v.toFixed(digits)))
  const ring = [
    [w, s],
    [e, s],
    [e, n],
    [w, n],
    [w, s],
  ]
  return bboxFromCoordinates([ring]) ? ring : null
}

export function centered(lon: number, lat: number, width: number, height: number) {
  if (!(width > 0 && height > 0) || Math.abs(lat) >= 90) return ''
  const dy = (((height * 500) / radius) * 180) / Math.PI
  const dx = (((width * 500) / (radius * Math.cos((lat * Math.PI) / 180))) * 180) / Math.PI
  return [lon - dx, lat - dy, lon + dx, lat + dy].join(',')
}

export function readProject(raw: string): Project {
  const fail = () => {
    throw new Error('Invalid study area file or unsupported bounds')
  }
  if (raw.length > 5000000) fail()
  const p = JSON.parse(raw)
  if (
    p?.version !== 1 ||
    typeof p.name !== 'string' ||
    !p.name.trim() ||
    p.name.length > 80 ||
    !Array.isArray(p.areas) ||
    !p.areas.length ||
    p.areas.length > 1000
  )
    fail()
  const areas = p.areas.map((a: Area) => {
    if (
      (a?.name !== undefined && (typeof a.name !== 'string' || a.name.length > 80)) ||
      !['rectangle', 'polygon', 'circle'].includes(a?.mode) ||
      !Array.isArray(a.ring) ||
      !a.ring.every(pt => Array.isArray(pt) && pt.length === 2 && pt.every(Number.isFinite)) ||
      !bboxFromCoordinates([a.ring]) ||
      String(a.ring[0]) !== String(a.ring.at(-1)) ||
      !(measure(a.ring).squareMeters > 0)
    )
      fail()
    return { mode: a.mode, ring: a.ring, ...(a.name ? { name: a.name } : {}) }
  })
  return { version: 1, name: p.name, areas }
}

export function projectLink(project: Project, base: string) {
  const url = base.split('#')[0] + '#study=' + encodeURIComponent(JSON.stringify(project))
  if (url.length > 2000) throw new Error('Too large for a link. Download a project file instead.')
  return url
}

export function download(text: string, name: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function downloadShape(output: string, name: string, geometry: boolean, ext: string) {
  download(output, name.replace(/[^a-zA-Z0-9_-]/g, '_') + (geometry ? '-geometry.' : '-envelope.') + ext)
}
