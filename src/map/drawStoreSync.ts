import { create } from 'zustand'
import type { TerraDraw, GeoJSONStoreFeatures } from 'terra-draw'

import { bboxFromCoordinates } from '../utils/bbox'
import { useAppStore, type DrawnShape } from '../store/useAppStore'
import { useMapToolsStore } from '../store/useMapToolsStore'
import type { Area } from '../utils/study'

import { deactivateDrawTool } from './toolRuntime'
import { mapController } from './MapController'

export const useHistory = create<{ count: number }>(() => ({ count: 0 }))
type Snapshot = Area & { id?: string; hidden?: boolean }
const history: Snapshot[][] = []
let restoring = false
let lastEdit = 0

function remember(previous: Snapshot[]) {
  history.push(previous)
  if (history.length > 30) history.shift()
  useHistory.setState({ count: history.length })
}

export function syncShapesFromDraw(draw: TerraDraw, order: Snapshot[] = useAppStore.getState().shapes) {
  const visible = draw.getSnapshot().flatMap(feature => {
    if (feature.geometry.type !== 'Polygon' || feature.properties.currentlyDrawing) return []
    const coordinates = feature.geometry.coordinates
    return [
      {
        id: String(feature.id),
        mode: String(feature.properties.mode),
        name: typeof feature.properties.areaName === 'string' ? feature.properties.areaName : undefined,
        ring: coordinates[0],
        bbox: bboxFromCoordinates(coordinates),
      },
    ]
  })
  // Hidden areas stay in the project but outside TerraDraw's hit testing.
  const remaining = new Map(visible.map(s => [s.id, s]))
  const shapes: DrawnShape[] = []
  for (const area of order) {
    if (!area.id) continue
    const current = remaining.get(area.id)
    if (current) shapes.push(current)
    else if (area.hidden) shapes.push({ ...area, id: area.id, bbox: bboxFromCoordinates([area.ring]) })
    remaining.delete(area.id)
  }
  shapes.push(...remaining.values())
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

export function loadAreas(areas: Snapshot[], undo = false) {
  const draw = mapController.getDraw()
  idle()
  const previous = useAppStore.getState().shapes
  const backup = draw.getSnapshot()
  const features: GeoJSONStoreFeatures[] = areas
    .filter(a => !a.hidden)
    .map(
      ({ mode, ring, name, id }): GeoJSONStoreFeatures => ({
        type: 'Feature',
        id: id ?? crypto.randomUUID(),
        properties: name ? { mode, areaName: name } : { mode },
        geometry: { type: 'Polygon', coordinates: [ring] },
      }),
    )
  restoring = true
  try {
    draw.clear()
    const results = features.length ? draw.addFeatures(features) : []
    if (results.some(r => !r.valid)) throw new Error('Unsupported geometry')
    if (!undo) remember(previous)
    syncShapesFromDraw(draw, areas)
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
