import maplibregl from 'maplibre-gl'

import { useMapToolsStore } from '../store/useMapToolsStore'

import { deactivateDrawTool } from './toolRuntime'
import { mapController } from './MapController'

interface PlacedMarker {
  id: string
  lng: number
  lat: number
}

const MARKER_COLOR = '#4A8ADB'

let enabled = false
let markers: PlacedMarker[] = []
let instances: maplibregl.Marker[] = []
const boundMaps = new WeakSet<maplibregl.Map>()

function syncCount() {
  useMapToolsStore.getState().setMarkerCount(markers.length)
}

function removeInstances() {
  for (const marker of instances) marker.remove()
  instances = []
}

function render(map: maplibregl.Map) {
  removeInstances()
  instances = markers.map(item => {
    const marker = new maplibregl.Marker({ color: MARKER_COLOR }).setLngLat([item.lng, item.lat]).addTo(map)
    const element = marker.getElement()
    element.title = 'Copy coordinates'
    element.style.cursor = 'pointer'
    element.addEventListener('click', event => {
      event.stopPropagation()
      useMapToolsStore.getState().setSelectedMarker({ id: item.id, lng: item.lng, lat: item.lat })
    })
    return marker
  })
  syncCount()
}

function setCrosshair(active: boolean) {
  const map = mapController.getMap()
  const container = map?.getContainer()
  if (!container) return
  const canvas = container.querySelector('.maplibregl-canvas') as HTMLElement | null
  const cursor = active ? 'crosshair' : ''
  container.style.cursor = cursor
  if (canvas) canvas.style.cursor = cursor
  if (active) container.dataset.markerMode = '1'
  else delete container.dataset.markerMode
}

function onMapClick(event: maplibregl.MapMouseEvent) {
  if (!enabled) return
  const target = event.originalEvent.target as HTMLElement | null
  if (target?.closest('[data-ui-element]') || target?.closest('.maplibregl-marker')) return

  markers.push({
    id: crypto.randomUUID(),
    lng: event.lngLat.lng,
    lat: event.lngLat.lat,
  })
  const map = mapController.getMap()
  if (map) render(map)
}

function onContextMenu(event: maplibregl.MapMouseEvent) {
  if (!enabled || markers.length === 0) return
  const target = event.originalEvent.target as HTMLElement | null
  if (target?.closest('[data-ui-element]')) return
  event.preventDefault()
  const last = markers.at(-1)
  if (last) removeMarker(last.id)
}

function bindMap(map: maplibregl.Map) {
  if (boundMaps.has(map)) return
  boundMaps.add(map)
  map.on('style.load', () => {
    render(map)
    if (enabled) setCrosshair(true)
  })
}

function attachListeners(map: maplibregl.Map) {
  map.on('click', onMapClick)
  map.on('contextmenu', onContextMenu)
}

function detachListeners(map: maplibregl.Map) {
  map.off('click', onMapClick)
  map.off('contextmenu', onContextMenu)
}

function removeMarker(id: string) {
  markers = markers.filter(marker => marker.id !== id)
  if (useMapToolsStore.getState().selectedMarker?.id === id) {
    useMapToolsStore.getState().setSelectedMarker(null)
  }
  const map = mapController.getMap()
  if (map) render(map)
  else syncCount()
}

export function clearMarkers() {
  markers = []
  useMapToolsStore.getState().setSelectedMarker(null)
  const map = mapController.getMap()
  if (map) render(map)
  else {
    removeInstances()
    syncCount()
  }
}

export function enableMarker() {
  const map = mapController.getMap()
  if (!map) return

  const starting = !enabled
  enabled = true
  if (starting) {
    deactivateDrawTool()
    if (useMapToolsStore.getState().rulerEnabled) {
      useMapToolsStore.getState().setRulerEnabled(false)
    }
    attachListeners(map)
    setCrosshair(true)
  }
  bindMap(map)
  render(map)
}

export function disableMarker() {
  if (!enabled) return
  const map = mapController.getMap()
  enabled = false
  if (map) detachListeners(map)
  setCrosshair(false)
}
