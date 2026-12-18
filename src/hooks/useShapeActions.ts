import { useCallback, useEffect, useState } from 'react'
import type { LngLatBoundsLike, Map as MaplibreMap } from 'maplibre-gl'
import { toast } from 'react-hot-toast'

import { SIDEBAR_CONTENT_WIDTH_PX, SIDEBAR_RAIL_WIDTH_PX } from '../components/sidebar/sidebarLayout'
import { loadAreas } from '../map/drawStoreSync'
import { mapController } from '../map/MapController'
import { useAppStore, type DrawnShape } from '../store/useAppStore'
import { useSidebarStore } from '../store/useSidebarStore'
import { formatBBox } from '../utils/bbox'
import { onSuccessSound } from '../utils/feedback_sounds'

function flyToBounds(map: MaplibreMap, bounds: LngLatBoundsLike) {
  const narrow = map.getContainer().clientWidth < 768
  const sidebar = useSidebarStore.getState()
  const left = SIDEBAR_RAIL_WIDTH_PX + (!narrow && sidebar.contentOpen ? SIDEBAR_CONTENT_WIDTH_PX : 0) + 28
  const camera = map.cameraForBounds(bounds, {
    padding: { left, right: 72, top: 80, bottom: 72 },
    maxZoom: 16,
  })
  if (!camera?.center || camera.zoom == null) return
  map.flyTo({ center: camera.center, zoom: camera.zoom, duration: 900 })
}

function boundsOf(shapes: DrawnShape[]): LngLatBoundsLike | null {
  const boxes = shapes.flatMap(s => (s.bbox ? [s.bbox] : []))
  if (!boxes.length) return null
  return [
    [Math.min(...boxes.map(b => b.minLng)), Math.min(...boxes.map(b => b.minLat))],
    [Math.max(...boxes.map(b => b.maxLng)), Math.max(...boxes.map(b => b.maxLat))],
  ]
}

/**
 * Copy / delete / focus actions for drawn shapes, plus the transient "copied" state.
 */
export function useShapeActions() {
  const shapes = useAppStore(s => s.shapes)
  const selectedShapeId = useAppStore(s => s.selectedShapeId)
  const setSelectedShapeId = useAppStore(s => s.setSelectedShapeId)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    const onCopied = (e: Event) => setCopiedId((e as CustomEvent<string>).detail)
    window.addEventListener('bbox-copied', onCopied)
    return () => window.removeEventListener('bbox-copied', onCopied)
  }, [])

  useEffect(() => {
    if (!copiedId) return
    const t = window.setTimeout(() => setCopiedId(null), 1600)
    return () => window.clearTimeout(t)
  }, [copiedId])

  const selectedShape = shapes.find(s => s.id === selectedShapeId) ?? null

  const copyBbox = useCallback(
    async (shapeId: string) => {
      const shape = shapes.find(s => s.id === shapeId)
      if (!shape?.bbox) return
      try {
        await navigator.clipboard.writeText(
          formatBBox(shape.bbox, useAppStore.getState().format, useAppStore.getState().precision),
        )
        toast.success('Bounds copied')
        onSuccessSound()
        window.dispatchEvent(new CustomEvent('bbox-copied', { detail: shapeId }))
      } catch {
        toast.error('Copy failed')
      }
    },
    [shapes],
  )

  const removeShape = useCallback((shapeId: string) => {
    try {
      loadAreas(useAppStore.getState().shapes.filter(s => s.id !== shapeId))
    } catch {
      toast.error('Could not remove shape')
    }
  }, [])

  const clearAll = useCallback(() => {
    try {
      loadAreas([])
    } catch {
      toast.error('Could not clear shapes')
    }
  }, [])

  const focusShape = useCallback(
    (shapeId: string) => {
      const shape = shapes.find(s => s.id === shapeId)
      if (!shape) return
      setSelectedShapeId(shapeId)
      const map = mapController.getMap()
      const bounds = boundsOf([shape])
      if (!map || !bounds) return
      flyToBounds(map, bounds)
    },
    [shapes, setSelectedShapeId],
  )

  const fitAllShapes = useCallback(() => {
    const map = mapController.getMap()
    const bounds = boundsOf(shapes)
    if (!map || !bounds) return
    flyToBounds(map, bounds)
  }, [shapes])

  return { shapes, selectedShapeId, selectedShape, copiedId, copyBbox, removeShape, clearAll, focusShape, fitAllShapes }
}

export type ShapeActions = ReturnType<typeof useShapeActions>
