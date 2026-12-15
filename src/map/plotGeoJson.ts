import type { Feature, FeatureCollection, Geometry, Position } from 'geojson'
import type maplibregl from 'maplibre-gl'

import { mapController } from './MapController'

const SOURCE_ID = 'geoenvelope-plot'
const FILL_ID = 'geoenvelope-plot-fill'
const LINE_ID = 'geoenvelope-plot-line'
const CIRCLE_ID = 'geoenvelope-plot-circle'

const boundMaps = new WeakSet<maplibregl.Map>()
let plotted: FeatureCollection | null = null

function asFeatureCollection(data: unknown): FeatureCollection {
  if (!data || typeof data !== 'object') throw new Error('File is not GeoJSON')
  const value = data as { type?: string; geometry?: Geometry | null; features?: Feature[] }

  if (value.type === 'FeatureCollection' && Array.isArray(value.features)) {
    return value as FeatureCollection
  }
  if (value.type === 'Feature' && value.geometry) {
    return { type: 'FeatureCollection', features: [value as Feature] }
  }
  if (value.type && 'coordinates' in (data as object)) {
    return {
      type: 'FeatureCollection',
      features: [{ type: 'Feature', properties: {}, geometry: data as Geometry }],
    }
  }
  throw new Error('Use a GeoJSON Feature or FeatureCollection')
}

function walkPositions(coords: unknown, visit: (position: Position) => void) {
  if (!Array.isArray(coords)) return
  if (typeof coords[0] === 'number') {
    visit(coords as Position)
    return
  }
  for (const child of coords) walkPositions(child, visit)
}

function boundsOf(collection: FeatureCollection): [[number, number], [number, number]] | null {
  let minLng = Infinity
  let minLat = Infinity
  let maxLng = -Infinity
  let maxLat = -Infinity

  for (const feature of collection.features) {
    walkPositions(
      feature.geometry && 'coordinates' in feature.geometry ? feature.geometry.coordinates : null,
      position => {
        const [lng, lat] = position
        if (lng < minLng) minLng = lng
        if (lat < minLat) minLat = lat
        if (lng > maxLng) maxLng = lng
        if (lat > maxLat) maxLat = lat
      },
    )
  }

  if (!Number.isFinite(minLng)) return null
  return [
    [minLng, minLat],
    [maxLng, maxLat],
  ]
}

function apply(map: maplibregl.Map, data: FeatureCollection) {
  const existing = map.getSource(SOURCE_ID) as maplibregl.GeoJSONSource | undefined
  if (existing) {
    existing.setData(data)
    return
  }

  map.addSource(SOURCE_ID, { type: 'geojson', data })
  map.addLayer({
    id: FILL_ID,
    type: 'fill',
    source: SOURCE_ID,
    filter: ['==', ['geometry-type'], 'Polygon'],
    paint: { 'fill-color': '#6BB0C9', 'fill-opacity': 0.28 },
  })
  map.addLayer({
    id: LINE_ID,
    type: 'line',
    source: SOURCE_ID,
    filter: ['!=', ['geometry-type'], 'Point'],
    paint: { 'line-color': '#4A8ADB', 'line-width': 2 },
  })
  map.addLayer({
    id: CIRCLE_ID,
    type: 'circle',
    source: SOURCE_ID,
    filter: ['==', ['geometry-type'], 'Point'],
    paint: {
      'circle-color': '#4A8ADB',
      'circle-radius': 5,
      'circle-stroke-color': '#0c0c0c',
      'circle-stroke-width': 1,
    },
  })
}

function bind(map: maplibregl.Map) {
  if (boundMaps.has(map)) return
  boundMaps.add(map)
  map.on('style.load', () => {
    if (plotted) apply(map, plotted)
  })
}

export function plotGeoJson(data: unknown) {
  const collection = asFeatureCollection(data)
  if (!collection.features.length) throw new Error('GeoJSON has no features')

  const map = mapController.getMap()
  if (!map) throw new Error('Map is not ready')

  plotted = collection
  bind(map)
  apply(map, collection)

  const bounds = boundsOf(collection)
  if (!bounds) return collection
  const samePoint = bounds[0][0] === bounds[1][0] && bounds[0][1] === bounds[1][1]
  if (samePoint) {
    map.flyTo({ center: bounds[0], zoom: 14, duration: 700 })
  } else {
    map.fitBounds(bounds, { padding: 80, duration: 700 })
  }
  return collection
}

export function clearPlottedGeoJson() {
  plotted = null
  const map = mapController.getMap()
  if (!map) return
  for (const id of [CIRCLE_ID, LINE_ID, FILL_ID]) {
    if (map.getLayer(id)) map.removeLayer(id)
  }
  if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID)
}
