import type { EaseToOptions, Map as MaplibreMap } from 'maplibre-gl'

/** Passed to `new maplibregl.Map()` for less abrupt tile swaps while zooming. */
export const SMOOTH_ZOOM_MAP_OPTIONS = {
  cancelPendingTileRequestsWhileZooming: false,
} as const

export const BUTTON_ZOOM_EASE: EaseToOptions = {
  duration: 520,
  easing: (t: number) => 1 - (1 - t) ** 3,
}

/** Tune wheel / trackpad zoom after the map is created. */
export function configureSmoothZoom(map: MaplibreMap) {
  map.scrollZoom.setWheelZoomRate(1 / 520)
  map.scrollZoom.setZoomRate(1 / 90)
}
