import type { Map as MapLibreMap } from 'maplibre-gl'

import { useLayers, type Layer } from '../store/useLayers'
import { useSidebarStore } from '../store/useSidebarStore'
import { SIDEBAR_CONTENT_WIDTH_PX, SIDEBAR_RAIL_WIDTH_PX } from '../components/sidebar/sidebarLayout'

function attach(map: MapLibreMap, { data, id, color }: Layer) {
  map.addSource(id, { type: 'geojson', data })
  map.addLayer({
    id: id + '-fill',
    type: 'fill',
    source: id,
    filter: ['==', ['geometry-type'], 'Polygon'],
    paint: { 'fill-color': color, 'fill-opacity': 0.22 },
  })
  map.addLayer({
    id: id + '-line',
    type: 'line',
    source: id,
    filter: ['!=', ['geometry-type'], 'Point'],
    paint: { 'line-color': color, 'line-width': 2.5 },
  })
  map.addLayer({
    id: id + '-point',
    type: 'circle',
    source: id,
    filter: ['==', ['geometry-type'], 'Point'],
    paint: { 'circle-color': color, 'circle-radius': 6, 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5 },
  })
}
function fit(map: MapLibreMap, layers: Layer[]) {
  const sidebar = useSidebarStore.getState()
  const narrow = map.getContainer().clientWidth < 768
  if (narrow) sidebar.setContentOpen(false)
  const left = SIDEBAR_RAIL_WIDTH_PX + (!narrow && sidebar.contentOpen ? SIDEBAR_CONTENT_WIDTH_PX : 0) + 20
  const bounds = layers.map(l => l.bounds)
  map.fitBounds(
    [
      [Math.min(...bounds.map(b => b[0])), Math.min(...bounds.map(b => b[1]))],
      [Math.max(...bounds.map(b => b[2])), Math.max(...bounds.map(b => b[3]))],
    ],
    { padding: { left, right: 65, top: 50, bottom: 65 }, maxZoom: 14, duration: 650 },
  )
}
export function bindLayers(map: MapLibreMap) {
  let mounted = new Set<string>()
  let lastFocus: string[] = []
  function sync() {
    const { layers, focus } = useLayers.getState()
    const current = new Set(layers.map(l => l.id))
    for (const id of mounted) {
      if (current.has(id)) continue
      for (const part of ['fill', 'line', 'point']) if (map.getLayer(id + '-' + part)) map.removeLayer(id + '-' + part)
      if (map.getSource(id)) map.removeSource(id)
    }
    for (const layer of layers) {
      if (!map.getSource(layer.id)) attach(map, layer)
      for (const part of ['fill', 'line', 'point'])
        map.setLayoutProperty(layer.id + '-' + part, 'visibility', layer.visible ? 'visible' : 'none')
    }
    mounted = current
    if (lastFocus !== focus) {
      if (useLayers.getState().pending.length) return
      lastFocus = focus
      const targets = layers.filter(l => focus.includes(l.id))
      if (targets.length) fit(map, targets)
    }
  }
  const unsubscribe = useLayers.subscribe((state, prev) => {
    if (
      (state.layers !== prev.layers || state.focus !== prev.focus || state.pending !== prev.pending) &&
      map.getStyle()?.layers
    )
      sync()
  })
  map.on('style.load', sync)
  sync()
  return () => {
    unsubscribe()
    map.off('style.load', sync)
  }
}
