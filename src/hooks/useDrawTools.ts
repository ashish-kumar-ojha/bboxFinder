import { useCallback, useEffect, useState } from 'react'

import { mapController } from '../map/MapController'
import { activateDrawTool, deactivateDrawTool, ensureToolsReady } from '../map/toolRuntime'
import { useAppStore, type DrawToolId } from '../store/useAppStore'
import { useMapToolsStore } from '../store/useMapToolsStore'

/** Shared draw-tool activation and map cursor. */
export function useDrawTools() {
  const activeTool = useAppStore(s => s.activeTool)
  const rulerEnabled = useMapToolsStore(s => s.rulerEnabled)
  const markerEnabled = useMapToolsStore(s => s.markerEnabled)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false

    const boot = () => {
      ensureToolsReady()
        .then(() => {
          if (cancelled) return
          setReady(true)
        })
        .catch(err => {
          console.error(err)
        })
    }

    boot()
    window.addEventListener('map-draw-ready', boot)
    return () => {
      cancelled = true
      window.removeEventListener('map-draw-ready', boot)
    }
  }, [])

  // Crosshair while drawing; default cursor when idle/select.
  useEffect(() => {
    let cancelled = false
    let retryId: ReturnType<typeof setTimeout> | null = null

    const applyCursor = () => {
      if (cancelled) return
      const map = mapController.getMap()
      const container = map?.getContainer()
      if (!container) {
        retryId = setTimeout(applyCursor, 100)
        return
      }

      const canvas = container.querySelector('.maplibregl-canvas') as HTMLElement | null
      const targets = [container, canvas].filter(Boolean) as HTMLElement[]

      if (rulerEnabled || markerEnabled) {
        delete container.dataset.drawMode
        for (const el of targets) el.style.cursor = 'crosshair'
      } else if (activeTool !== null) {
        container.dataset.drawMode = activeTool
        for (const el of targets) el.style.cursor = 'crosshair'
      } else {
        delete container.dataset.drawMode
        for (const el of targets) el.style.cursor = ''
      }
    }

    applyCursor()

    return () => {
      cancelled = true
      if (retryId) clearTimeout(retryId)
      const map = mapController.getMap()
      const container = map?.getContainer()
      if (container) {
        delete container.dataset.drawMode
        container.style.cursor = ''
        const canvas = container.querySelector('.maplibregl-canvas') as HTMLElement | null
        if (canvas) canvas.style.cursor = ''
      }
    }
  }, [activeTool, rulerEnabled, markerEnabled])

  const activateTool = useCallback(async (toolId: Exclude<DrawToolId, null>, opts?: { toggleOff?: boolean }) => {
    try {
      await ensureToolsReady()
    } catch (err) {
      console.error(err)
      return false
    }
    if (useMapToolsStore.getState().rulerEnabled) {
      useMapToolsStore.getState().setRulerEnabled(false)
    }
    if (useMapToolsStore.getState().markerEnabled) {
      useMapToolsStore.getState().setMarkerEnabled(false)
    }
    return activateDrawTool(toolId, opts)
  }, [])

  const deactivateTool = useCallback(() => {
    deactivateDrawTool()
  }, [])

  return {
    activeTool,
    activateTool,
    deactivateTool,
    ready,
  }
}
