import maplibregl from 'maplibre-gl'

import { useMapToolsStore } from '../store/useMapToolsStore'

import { deactivateDrawTool } from './toolRuntime'
import { mapController } from './MapController'

type LngLat = [number, number]

const SOURCE_ID = 'geoenvelope-ruler'
const LINE_LAYER = 'geoenvelope-ruler-line'
const PREVIEW_LAYER = 'geoenvelope-ruler-preview'
const VERTEX_LAYER = 'geoenvelope-ruler-vertices'

let enabled = false
let points: LngLat[] = []
let preview: LngLat | null = null
const boundMaps = new WeakSet<maplibregl.Map>()

function distanceMeters(a: LngLat, b: LngLat) {
  return new maplibregl.LngLat(a[0], a[1]).distanceTo(new maplibregl.LngLat(b[0], b[1]))
}

function totalMeters(pts: LngLat[]) {
  let sum = 0
  for (let i = 1; i < pts.length; i++) sum += distanceMeters(pts[i - 1], pts[i])
  return sum
}

function lineCoordinates(pts: LngLat[], tail: LngLat | null) {
  if (!pts.length) return []
  if (!tail) return pts
  return [...pts, tail]
}

function syncStore() {
  const meters = totalMeters(points)
  useMapToolsStore.getState().setRulerMeasurement(meters, points.length)
}

function removeLayers(map: maplibregl.Map) {
  for (const id of [VERTEX_LAYER, PREVIEW_LAYER, LINE_LAYER]) {
    if (map.getLayer(id)) map.removeLayer(id)
  }
  if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID)
}

function ensureLayers(map: maplibregl.Map) {
  if (!map.getSource(SOURCE_ID)) {
    map.addSource(SOURCE_ID, {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] },
    })
    map.addLayer({
      id: LINE_LAYER,
      type: 'line',
      source: SOURCE_ID,
      filter: ['==', ['get', 'kind'], 'line'],
      paint: {
        'line-color': '#4A8ADB',
        'line-width': 3,
      },
    })
    map.addLayer({
      id: PREVIEW_LAYER,
      type: 'line',
      source: SOURCE_ID,
      filter: ['==', ['get', 'kind'], 'preview'],
      paint: {
        'line-color': '#4A8ADB',
        'line-width': 2,
        'line-dasharray': [2, 2],
        'line-opacity': 0.85,
      },
    })
    map.addLayer({
      id: VERTEX_LAYER,
      type: 'circle',
      source: SOURCE_ID,
      filter: ['==', ['get', 'kind'], 'vertex'],
      paint: {
        'circle-color': '#ffffff',
        'circle-radius': 5,
        'circle-stroke-color': '#4A8ADB',
        'circle-stroke-width': 2,
      },
    })
  }
}

function refreshData(map: maplibregl.Map) {
  ensureLayers(map)
  const source = map.getSource(SOURCE_ID) as maplibregl.GeoJSONSource
  const features: GeoJSON.Feature[] = []

  const committed = lineCoordinates(points, null)
  if (committed.length >= 2) {
    features.push({
      type: 'Feature',
      properties: { kind: 'line' },
      geometry: { type: 'LineString', coordinates: committed },
    })
  }

  const previewLine = lineCoordinates(points, preview)
  if (preview && points.length >= 1 && previewLine.length >= 2) {
    features.push({
      type: 'Feature',
      properties: { kind: 'preview' },
      geometry: { type: 'LineString', coordinates: previewLine },
    })
  }

  for (const coordinate of points) {
    features.push({
      type: 'Feature',
      properties: { kind: 'vertex' },
      geometry: { type: 'Point', coordinates: coordinate },
    })
  }

  source.setData({ type: 'FeatureCollection', features })
}

function setCrosshair(active: boolean) {
  const map = mapController.getMap()
  const container = map?.getContainer()
  if (!container) return
  const canvas = container.querySelector('.maplibregl-canvas') as HTMLElement | null
  const cursor = active ? 'crosshair' : ''
  container.style.cursor = cursor
  if (canvas) canvas.style.cursor = cursor
  if (active) container.dataset.rulerMode = '1'
  else delete container.dataset.rulerMode
}

function onMapClick(event: maplibregl.MapMouseEvent) {
  if (!enabled) return
  if ((event.originalEvent.target as HTMLElement | null)?.closest('[data-ui-element]')) return
  points.push([event.lngLat.lng, event.lngLat.lat])
  preview = [event.lngLat.lng, event.lngLat.lat]
  const map = mapController.getMap()
  if (map) refreshData(map)
  syncStore()
}

function onMapMove(event: maplibregl.MapMouseEvent) {
  if (!enabled || points.length === 0) return
  preview = [event.lngLat.lng, event.lngLat.lat]
  const map = mapController.getMap()
  if (map) refreshData(map)
}

function onContextMenu(event: maplibregl.MapMouseEvent) {
  if (!enabled) return
  event.preventDefault()
  if (points.length > 0) {
    points.pop()
    preview = points.at(-1) ?? null
    const map = mapController.getMap()
    if (map) refreshData(map)
    syncStore()
  }
}

function bindMap(map: maplibregl.Map) {
  if (boundMaps.has(map)) return
  boundMaps.add(map)
  map.on('style.load', () => {
    if (!enabled) return
    removeLayers(map)
    refreshData(map)
  })
}

function attachListeners(map: maplibregl.Map) {
  map.on('click', onMapClick)
  map.on('mousemove', onMapMove)
  map.on('contextmenu', onContextMenu)
}

function detachListeners(map: maplibregl.Map) {
  map.off('click', onMapClick)
  map.off('mousemove', onMapMove)
  map.off('contextmenu', onContextMenu)
}

export function clearRuler() {
  points = []
  preview = null
  const map = mapController.getMap()
  if (map && enabled) refreshData(map)
  useMapToolsStore.getState().clearRulerMeasurement()
}

export function enableRuler() {
  const map = mapController.getMap()
  if (!map) return

  const starting = !enabled
  enabled = true
  if (starting) {
    deactivateDrawTool()
    if (useMapToolsStore.getState().markerEnabled) {
      useMapToolsStore.getState().setMarkerEnabled(false)
    }
    attachListeners(map)
    setCrosshair(true)
  }
  bindMap(map)
  refreshData(map)
  syncStore()
}

export function disableRuler() {
  if (!enabled) return
  const map = mapController.getMap()

  enabled = false
  points = []
  preview = null

  if (map) {
    detachListeners(map)
    removeLayers(map)
  }

  setCrosshair(false)
  useMapToolsStore.getState().clearRulerMeasurement()
}
