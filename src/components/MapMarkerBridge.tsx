import { useEffect } from 'react'

import { disableMarker, enableMarker } from '../map/markerTool'
import { useMapToolsStore } from '../store/useMapToolsStore'

/** Keeps marker placement in sync with the tool toggle and basemap reloads. */
const MapMarkerBridge = () => {
  const markerEnabled = useMapToolsStore(s => s.markerEnabled)

  useEffect(() => {
    if (!markerEnabled) {
      disableMarker()
      return
    }
    enableMarker()
    return () => disableMarker()
  }, [markerEnabled])

  useEffect(() => {
    const onReady = () => {
      if (useMapToolsStore.getState().markerEnabled) enableMarker()
    }
    window.addEventListener('map-draw-ready', onReady)
    return () => window.removeEventListener('map-draw-ready', onReady)
  }, [])

  return null
}

export default MapMarkerBridge
