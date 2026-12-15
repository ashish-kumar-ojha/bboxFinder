import { create } from 'zustand'
import type { TerraDraw, GeoJSONStoreFeatures } from 'terra-draw'

import { bboxFromCoordinates } from '../utils/bbox'
import { useAppStore } from '../store/useAppStore'
import { useMapToolsStore } from '../store/useMapToolsStore'
import type { Area } from '../utils/study'

import { deactivateDrawTool } from './toolRuntime'
import { mapController } from './MapController'

export const useHistory = create<{ count: number }>(() => ({ count: 0 }))
const history: Area[][] = []
let restoring = false
let lastEdit = 0

function remember(previous: Area[]) {
  history.push(previous)
  if (history.length > 30) history.shift()
  useHistory.setState({ count: history.length })
}

export function syncShapesFromDraw(draw: TerraDraw) {
  const shapes = draw.getSnapshot().flatMap(feature => {
    if (feature.geometry.type !== 'Polygon' || feature.properties.currentlyDrawing) return []
    const coordinates = feature.geometry.coordinates
    return [
      {
        id: String(feature.id),
        mode: String(feature.properties.mode),
        ring: coordinates[0],
        bbox: bboxFromCoordinates(coordinates),
      },
    ]
  })
  const state = useAppStore.getState()
  const prev = state.shapes
  if (!restoring && JSON.stringify(prev) !== JSON.stringify(shapes)) {
    const now = performance.now()
    // Coalesce the many vertex updates generated during a drag.
    if (prev.length !== shapes.length || !lastEdit || now - lastEdit > 450) remember(prev)
    lastEdit = prev.length === shapes.length ? now : 0
  }
  state.setShapes(shapes)
}

export function onDrawChange() {
  if (!restoring) syncShapesFromDraw(mapController.getDraw())
}

export function idle() {
  const tools = useMapToolsStore.getState()
  tools.setMarkerEnabled(false)
  tools.setRulerEnabled(false)
  deactivateDrawTool()
}

export function loadAreas(areas: Area[], undo = false) {
  const draw = mapController.getDraw()
  idle()
  const previous = useAppStore.getState().shapes
  const backup = draw.getSnapshot()
  const features: GeoJSONStoreFeatures[] = areas.map(({ mode, ring }) => ({
    type: 'Feature',
    id: crypto.randomUUID(),
    properties: { mode },
    geometry: { type: 'Polygon', coordinates: [ring] },
  }))
  restoring = true
  try {
    draw.clear()
    const results = features.length ? draw.addFeatures(features) : []
    if (results.some(r => !r.valid)) throw new Error('Unsupported geometry')
    if (!undo) remember(previous)
    syncShapesFromDraw(draw)
  } catch (err) {
    draw.clear()
    if (backup.length) draw.addFeatures(backup)
    syncShapesFromDraw(draw)
    throw err
  } finally {
    restoring = false
    lastEdit = 0
  }
}

export function undoEdit() {
  const previous = history.at(-1)
  if (!previous) return
  loadAreas(previous, true)
  history.pop()
  useHistory.setState({ count: history.length })
}

export function putRectangle(ring: number[][], id?: string) {
  idle()
  const draw = mapController.getDraw()
  const geometry: GeoJSON.Polygon = { type: 'Polygon', coordinates: [ring] }
  if (id) draw.updateFeatureGeometry(id, geometry)
  else if (
    !draw.addFeatures([{ type: 'Feature', id: crypto.randomUUID(), properties: { mode: 'rectangle' }, geometry }])[0]
      ?.valid
  )
    throw new Error('Invalid rectangle')
  syncShapesFromDraw(draw)
  lastEdit = 0
}
