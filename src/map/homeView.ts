import type { Map as MaplibreMap } from 'maplibre-gl'

import type { HomePoint } from '../store/useHomeStore'

/** Web Mercator world. Used when no custom home coordinates are saved. */
const WORLD_BOUNDS: [[number, number], [number, number]] = [
  [-180, -85],
  [180, 85],
]

const FLY_MS = 800

export function fitWorld(map: MaplibreMap) {
  map.fitBounds(WORLD_BOUNDS, { padding: 24, duration: FLY_MS, maxZoom: 2 })
}

export function goToHome(map: MaplibreMap, home: HomePoint | null) {
  if (!home) {
    fitWorld(map)
    return
  }
  map.flyTo({
    center: [home.lng, home.lat],
    zoom: home.zoom,
    duration: FLY_MS,
  })
}
