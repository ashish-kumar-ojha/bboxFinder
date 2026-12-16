import { useEffect, useRef } from 'react'
import maplibregl from 'maplibre-gl'

import { BASEMAP_CHANGE_EVENT, useBasemapStore } from '../store/useBasemapStore'
import { useAppStore } from '../store/useAppStore'

import { configureSmoothZoom, SMOOTH_ZOOM_MAP_OPTIONS } from './configureSmoothZoom'
import { getBasemapStyle, type BasemapId } from './basemap'
import { bindLayers } from './importedLayers'
import { createTerraDraw } from './createTerraDraw'
import { onDrawChange, syncShapesFromDraw } from './drawStoreSync'
import { mapController } from './MapController'
import { markBasemapApplied, resetBasemapThemeState, switchBasemapStyle } from './switchBasemapStyle'
import { deactivateDrawTool, ensureToolsReady, resetToolRuntime } from './toolRuntime'

const DEFAULT_CENTER: [number, number] = [-73.9857, 40.7484]
const DEFAULT_ZOOM = 11

const MapInitializer = () => {
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    let cancelled = false
    let unbindLayers: (() => void) | undefined
    let draw: ReturnType<typeof createTerraDraw> | null = null
    let mapReady = false
    let queuedBasemap: BasemapId | null = null

    const initialBasemap = useBasemapStore.getState().basemap

    const onBasemapChange = (event: Event) => {
      const basemap = (event as CustomEvent<BasemapId>).detail
      if (!mapReady) {
        queuedBasemap = basemap
        return
      }
      void switchBasemapStyle(basemap)
    }

    window.addEventListener(BASEMAP_CHANGE_EVENT, onBasemapChange)

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: getBasemapStyle(initialBasemap),
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      renderWorldCopies: true,
      ...SMOOTH_ZOOM_MAP_OPTIONS,
    })

    configureSmoothZoom(map)

    map.on('load', () => {
      if (cancelled) return

      mapController.setMap(map)
      unbindLayers = bindLayers(map)
      mapReady = true
      draw = createTerraDraw(map)
      mapController.setDraw(draw)
      draw.on('change', onDrawChange)
      syncShapesFromDraw(draw)

      void ensureToolsReady()
        .then(() => {
          if (cancelled) return
          deactivateDrawTool()
          window.dispatchEvent(new CustomEvent('map-draw-ready'))
        })
        .catch(err => console.error(err))

      const basemapNow = queuedBasemap ?? useBasemapStore.getState().basemap
      queuedBasemap = null
      if (basemapNow !== initialBasemap) {
        void switchBasemapStyle(basemapNow)
      } else {
        markBasemapApplied(basemapNow)
      }
    })

    return () => {
      cancelled = true
      unbindLayers?.()
      mapReady = false
      window.removeEventListener(BASEMAP_CHANGE_EVENT, onBasemapChange)
      if (draw) {
        try {
          draw.off('change', onDrawChange)
          draw.stop()
        } catch {
          // ignore
        }
        draw = null
      }
      resetToolRuntime()
      resetBasemapThemeState()
      map.remove()
      mapController.clear()
      useAppStore.getState().setShapes([])
      useAppStore.getState().setActiveTool(null)
      useAppStore.getState().setSelectedShapeId(null)
    }
  }, [])

  return <div ref={containerRef} className="w-full h-full" data-map-container />
}

export default MapInitializer
