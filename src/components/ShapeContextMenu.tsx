import { useEffect, useRef, useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { toast } from 'react-hot-toast'

import { mapController } from '../map/MapController'
import { useAppStore } from '../store/useAppStore'
import {
  bboxFromCoordinates,
  BOUNDS_WARNING,
  BBOX_FORMATS,
  formatBBox,
  type BBox,
  type BBoxFormatId,
} from '../utils/bbox'
import { onSuccessSound } from '../utils/feedback_sounds'

interface MenuState {
  x: number
  y: number
  shapeId: string
  mode: string
  bbox: BBox
}

function clampPosition(x: number, y: number, width: number, height: number) {
  const pad = 8
  const maxX = window.innerWidth - width - pad
  const maxY = window.innerHeight - height - pad
  return {
    x: Math.max(pad, Math.min(x, maxX)),
    y: Math.max(pad, Math.min(y, maxY)),
  }
}

const ShapeContextMenu = () => {
  const [menu, setMenu] = useState<MenuState | null>(null)
  const [copiedFormat, setCopiedFormat] = useState<BBoxFormatId | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const setSelectedShapeId = useAppStore(s => s.setSelectedShapeId)

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      const onMap = target.closest('[data-map-container]') || target.closest('.maplibregl-canvas')
      const onUi =
        target.closest('[data-ui-element]') ||
        target.closest('button') ||
        target.closest('input') ||
        target.closest('select')

      if (!onMap || onUi) return

      let draw
      try {
        draw = mapController.getDraw()
      } catch {
        return
      }

      const hits = draw.getFeaturesAtPointerEvent(e, {
        ignoreCurrentlyDrawing: true,
        ignoreCoordinatePoints: true,
        ignoreClosingPoints: true,
        ignoreSnappingPoints: true,
      })
      const feature = hits.find(f => f.geometry.type === 'Polygon')
      if (!feature) {
        // Empty map right-click: suppress browser menu, show nothing.
        e.preventDefault()
        setMenu(null)
        return
      }

      e.preventDefault()

      const coords =
        feature.geometry.type === 'Polygon' ? feature.geometry.coordinates : feature.geometry.coordinates[0]
      const bbox = bboxFromCoordinates(coords as number[][][])
      if (!bbox) {
        toast.error(BOUNDS_WARNING)
        setMenu(null)
        return
      }

      const shapeId = String(feature.id)
      setSelectedShapeId(shapeId)
      setCopiedFormat(null)
      setMenu({
        x: e.clientX,
        y: e.clientY,
        shapeId,
        mode: String(feature.properties?.mode ?? 'polygon'),
        bbox,
      })
    }

    const handlePointerDown = (e: MouseEvent) => {
      if (!menuRef.current) return
      if (!menuRef.current.contains(e.target as Node)) {
        setMenu(null)
      }
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu(null)
    }

    document.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu)
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [setSelectedShapeId])

  useEffect(() => {
    if (!menu || !menuRef.current) return
    const rect = menuRef.current.getBoundingClientRect()
    const next = clampPosition(menu.x, menu.y, rect.width, rect.height)
    if (next.x === menu.x && next.y === menu.y) return
    menuRef.current.style.left = `${next.x}px`
    menuRef.current.style.top = `${next.y}px`
  }, [menu])

  const copyFormat = async (formatId: BBoxFormatId) => {
    if (!menu) return
    const text = formatBBox(menu.bbox, formatId, useAppStore.getState().precision)
    try {
      await navigator.clipboard.writeText(text)
      setCopiedFormat(formatId)
      toast.success('Copied')
      onSuccessSound()
      window.dispatchEvent(new CustomEvent('bbox-copied', { detail: menu.shapeId }))
      window.setTimeout(() => setMenu(null), 450)
    } catch {
      toast.error('Copy failed')
    }
  }

  if (!menu) return null

  return (
    <div
      ref={menuRef}
      data-ui-element
      role="menu"
      aria-label="Copy bounding box"
      className="fixed z-50 min-w-[280px] max-w-[340px] overflow-hidden rounded-2xl border border-border bg-surface-raised shadow-2xl"
      style={{ left: menu.x, top: menu.y }}
    >
      <div className="border-b border-border px-3.5 py-2.5">
        <p className="font-[family-name:var(--font-display)] text-sm font-semibold capitalize text-text">
          {(menu.mode || 'shape').replace(/_/g, ' ')}
        </p>
        <p className="mt-0.5 text-[11px] text-text-muted">Copy rectangular envelope as…</p>
      </div>
      <ul className="max-h-[min(70vh,420px)] overflow-y-auto py-1.5 sidebar-scroll">
        {BBOX_FORMATS.map(format => {
          const active = copiedFormat === format.id
          return (
            <li key={format.id}>
              <button
                type="button"
                role="menuitem"
                onClick={() => copyFormat(format.id)}
                className="flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-light-accent"
              >
                <span className="mt-0.5 text-text-muted">
                  {active ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-text">{format.label}</span>
                  <span className="mt-0.5 block text-[11px] text-text-muted">{format.hint}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default ShapeContextMenu
