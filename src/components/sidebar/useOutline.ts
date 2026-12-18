import { useEffect } from 'react'
import type { GeoJSONSource } from 'maplibre-gl'

import { mapController } from '../../map/MapController'
import { areaColor } from '../../map/createTerraDraw'
import type { DrawnShape } from '../../store/useAppStore'
export function useOutline(shape: DrawnShape | null, bounds: boolean) {
  const id = 'bbox-outline'
  const selected = shape && !shape.hidden ? shape.id : null
  useEffect(() => {
    const map = mapController.getMap()
    return () => {
      if (map?.getLayer(id)) map.removeLayer(id)
      if (map?.getSource(id)) map.removeSource(id)
    }
  }, [selected, bounds])
  useEffect(() => {
    const map = mapController.getMap()
    if (!map || !shape || shape.hidden) return

    const b = shape.bbox
    const coordinates =
      bounds && b
        ? [
            [b.minLng, b.minLat],
            [b.maxLng, b.minLat],
            [b.maxLng, b.maxLat],
            [b.minLng, b.maxLat],
            [b.minLng, b.minLat],
          ]
        : shape.ring
    function render() {
      if (!map || !shape || !map.getStyle()) return
      const data: GeoJSON.LineString = { type: 'LineString', coordinates }
      const source = map.getSource<GeoJSONSource>(id)
      if (source) source.setData(data)
      else map.addSource(id, { type: 'geojson', data })
      if (!map.getLayer(id))
        map.addLayer({
          id,
          type: 'line',
          source: id,
          paint: {
            'line-width': 3,
            'line-color': areaColor(shape.id),
            ...(bounds ? { 'line-dasharray': [2, 2] } : {}),
          },
        })
    }
    render()
    window.addEventListener('map-draw-ready', render)
    return () => {
      window.removeEventListener('map-draw-ready', render)
    }
  }, [shape, bounds])
}
