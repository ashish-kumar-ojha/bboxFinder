import { useEffect } from 'react'
import { toast } from 'react-hot-toast'

import { original } from '../utils/study'
import { formatBBox } from '../utils/bbox'
import { loadAreas } from '../map/drawStoreSync'
import { useAppStore } from '../store/useAppStore'
import { useSidebarStore } from '../store/useSidebarStore'
import { onSuccessSound } from '../utils/feedback_sounds'
import { activateDrawTool, deactivateDrawTool } from '../map/toolRuntime'
import { useMapToolsStore } from '../store/useMapToolsStore'

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'SELECT' || tag === 'OPTION' || tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable
}

/**
 * R rectangle · P polygon · C copy · Esc cancel · Del delete selected · [ toggle content panel
 */
export function useMapHotkeys() {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]') || isTypingTarget(e.target) || e.metaKey || e.ctrlKey || e.altKey)
        return

      const key = e.key.toLowerCase()
      const { shapes, selectedShapeId, originalMode, originalFormat } = useAppStore.getState()

      if (key === 'o') {
        e.preventDefault()
        activateDrawTool('circle', { toggleOff: false })
        return
      }
      if (key === 'r') {
        e.preventDefault()
        activateDrawTool('rectangle', { toggleOff: false })
        return
      }

      if (key === 'p') {
        e.preventDefault()
        activateDrawTool('polygon', { toggleOff: false })
        return
      }

      if (key === '[') {
        e.preventDefault()
        useSidebarStore.getState().toggleContent()
        return
      }

      if (key === 'escape') {
        e.preventDefault()
        deactivateDrawTool()
        const tools = useMapToolsStore.getState()
        if (tools.rulerEnabled) tools.setRulerEnabled(false)
        if (tools.markerEnabled) tools.setMarkerEnabled(false)
        tools.setSelectedMarker(null)
        return
      }

      if (key === 'c') {
        const shape = shapes.find(s => s.id === selectedShapeId)
        if (!shape?.bbox) return
        e.preventDefault()
        void navigator.clipboard
          .writeText(
            originalMode
              ? original(shape.ring, originalFormat)
              : formatBBox(shape.bbox, useAppStore.getState().format, useAppStore.getState().precision),
          )
          .then(
            () => {
              toast.success(originalMode ? 'Geometry copied' : 'Bounds copied')
              onSuccessSound()
              window.dispatchEvent(new CustomEvent('bbox-copied', { detail: shape.id }))
            },
            () => toast.error('Copy failed'),
          )
        return
      }

      if (key === 'delete' || key === 'backspace') {
        if (useAppStore.getState().activeTool || !selectedShapeId) return
        e.preventDefault()
        try {
          loadAreas(shapes.filter(s => s.id !== selectedShapeId))
        } catch {
          toast.error('Could not remove shape')
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}
