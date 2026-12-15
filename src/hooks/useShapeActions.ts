import { useCallback, useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'

import { mapController } from '../map/MapController'
import { deactivateDrawTool, ensureToolsReady } from '../map/toolRuntime'
import { useAppStore } from '../store/useAppStore'
import { formatBBox } from '../utils/bbox'
import { onSuccessSound } from '../utils/feedback_sounds'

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
        toast.success('Envelope copied')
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
      mapController.getDraw().removeFeatures([shapeId])
    } catch {
      toast.error('Could not remove shape')
    }
  }, [])

  const clearAll = useCallback(() => {
    try {
      const ids = shapes.map(s => s.id)
      if (ids.length) mapController.getDraw().removeFeatures(ids)
      setSelectedShapeId(null)
      void ensureToolsReady().then(() => deactivateDrawTool())
    } catch {
      toast.error('Could not clear shapes')
    }
  }, [shapes, setSelectedShapeId])

  const focusShape = useCallback(
    (shapeId: string) => {
      const shape = shapes.find(s => s.id === shapeId)
      const map = mapController.getMap()
      if (!shape?.bbox || !map) return

      setSelectedShapeId(shapeId)
      map.fitBounds(
        [
          [shape.bbox.minLng, shape.bbox.minLat],
          [shape.bbox.maxLng, shape.bbox.maxLat],
        ],
        { padding: 80, duration: 700 },
      )
    },
    [shapes, setSelectedShapeId],
  )

  return { shapes, selectedShapeId, selectedShape, copiedId, copyBbox, removeShape, clearAll, focusShape }
}

export type ShapeActions = ReturnType<typeof useShapeActions>
