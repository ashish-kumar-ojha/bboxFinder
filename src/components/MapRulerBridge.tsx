import { useEffect } from 'react'

import { disableRuler, enableRuler } from '../map/rulerTool'
import { deactivateDrawTool } from '../map/toolRuntime'
import { useMapToolsStore } from '../store/useMapToolsStore'

/** Keeps the map ruler in sync with UI state and basemap reloads. */
const MapRulerBridge = () => {
  const rulerEnabled = useMapToolsStore(s => s.rulerEnabled)

  useEffect(() => {
    if (!rulerEnabled) {
      disableRuler()
      return
    }

    enableRuler()
    return () => {
      disableRuler()
      deactivateDrawTool()
    }
  }, [rulerEnabled])

  useEffect(() => {
    const onReady = () => {
      if (useMapToolsStore.getState().rulerEnabled) enableRuler()
    }
    window.addEventListener('map-draw-ready', onReady)
    return () => window.removeEventListener('map-draw-ready', onReady)
  }, [])

  return null
}

export default MapRulerBridge
