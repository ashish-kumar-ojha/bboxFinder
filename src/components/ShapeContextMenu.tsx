import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Copy, Download, Scan, Shapes, Trash2, X } from 'lucide-react'
import { toast } from 'react-hot-toast'

import { mapController } from '../map/MapController'
import { loadAreas } from '../map/drawStoreSync'
import { areaColor } from '../map/createTerraDraw'
import { useAppStore } from '../store/useAppStore'
import { BBOX_FORMATS, BOUNDS_WARNING, extensions, formatBBox } from '../utils/bbox'
import { downloadShape, original } from '../utils/study'
import { onSuccessSound } from '../utils/feedback_sounds'

import ShapeFormat from './ShapeFormat'
import { areaName, DRAW_TOOLS } from './sidebar/drawToolConfig'

interface MenuState {
  x: number
  y: number
  shapeId: string
}

export default function ShapeContextMenu() {
  const [menu, setMenu] = useState<MenuState | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const shapes = useAppStore(s => s.shapes)
  const index = shapes.findIndex(s => s.id === menu?.shapeId && !s.hidden)
  const shape = shapes[index]
  const geometry = useAppStore(s => s.originalMode)
  const format = useAppStore(s => s.format)
  const originalFormat = useAppStore(s => s.originalFormat)
  const precision = useAppStore(s => s.precision)

  useEffect(() => {
    function open(e: MouseEvent) {
      if (
        !(e.target instanceof Element) ||
        !e.target.closest('.maplibregl-canvas') ||
        e.target.closest('[data-ui-element]')
      )
        return
      e.preventDefault()
      setMenu(null)
      try {
        const hits = mapController.getDraw().getFeaturesAtPointerEvent(e, {
          ignoreCurrentlyDrawing: true,
          ignoreCoordinatePoints: true,
          ignoreClosingPoints: true,
          ignoreSnappingPoints: true,
        })
        const state = useAppStore.getState()
        const feature = hits.find(
          f => f.geometry.type === 'Polygon' && state.shapes.some(s => s.id === String(f.id) && !s.hidden),
        )
        if (!feature) return
        const shapeId = String(feature.id)
        state.setSelectedShapeId(shapeId)
        setMenu({ x: e.clientX, y: e.clientY, shapeId })
      } catch {
        toast.error('Map is still loading.')
      }
    }
    function close() {
      setMenu(null)
    }
    function outside(e: Event) {
      if (!ref.current?.contains(e.target as Node)) close()
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape' && !(e.target instanceof HTMLOptionElement)) close()
    }
    document.addEventListener('contextmenu', open)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('contextmenu', open)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
      window.removeEventListener('resize', close)
    }
  }, [])
  useLayoutEffect(() => {
    const el = ref.current
    if (!menu || !el) return
    el.focus({ preventScroll: true })
    function position() {
      if (!el || !menu) return
      el.style.left = Math.max(8, Math.min(menu.x, innerWidth - el.offsetWidth - 8)) + 'px'
      el.style.top = Math.max(8, Math.min(menu.y, innerHeight - el.offsetHeight - 8)) + 'px'
    }
    position()
    const observer = new ResizeObserver(position)
    observer.observe(el)
    return () => observer.disconnect()
  }, [menu])

  if (!menu || !shape) return null
  const name = areaName(shape, index)
  const Icon = DRAW_TOOLS.find(t => t.id === shape.mode)?.icon ?? Shapes
  const output = geometry
    ? original(shape.ring, originalFormat)
    : shape.bbox
      ? formatBBox(shape.bbox, format, precision)
      : ''
  const ext = geometry ? originalFormat : extensions[format]
  async function copy() {
    try {
      await navigator.clipboard.writeText(output)
      toast.success('Copied ' + (geometry ? 'shape' : 'bounds'))
      onSuccessSound()
      window.dispatchEvent(new CustomEvent('bbox-copied', { detail: shape.id }))
      setMenu(current => (current === menu ? null : current))
    } catch {
      toast.error('Copy failed. Try exporting a file.')
    }
  }
  function remove() {
    try {
      loadAreas(useAppStore.getState().shapes.filter(s => s.id !== shape.id))
      setMenu(null)
      toast.success('Area removed. Use Undo in BBox to restore it.')
    } catch {
      toast.error('Could not remove this area.')
    }
  }
  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Drawing actions"
      tabIndex={-1}
      data-ui-element
      className="fixed z-[60] w-72 max-w-[calc(100vw-16px)] max-h-[calc(100dvh-16px)] overflow-auto rounded-xl border border-border bg-sidebar p-3 text-xs text-text shadow-xl outline-none sidebar-scroll"
    >
      <header className="mb-3 flex items-center gap-2">
        <Icon size={18} style={{ color: areaColor(shape.id) }} />
        <strong className="flex-1 truncate text-sm" title={name}>
          {name}
        </strong>
        <button
          aria-label="Close drawing actions"
          className="rounded-md p-1 text-text-muted hover:bg-surface"
          onClick={() => setMenu(null)}
        >
          <X size={16} />
        </button>
      </header>
      <div className="mb-3 flex rounded-lg bg-surface p-1">
        {[
          { label: 'Bounds', icon: Scan },
          { label: 'Actual shape', icon: Shapes },
        ].map(({ label, icon: Symbol }, i) => (
          <button
            key={label}
            aria-pressed={geometry === Boolean(i)}
            onClick={() => useAppStore.getState().setOriginalMode(Boolean(i))}
            className="flex flex-1 items-center justify-center gap-1 rounded-md py-2 font-medium text-text-muted aria-pressed:bg-surface-raised aria-pressed:text-accent aria-pressed:shadow-sm"
          >
            <Symbol size={15} />
            {label}
          </button>
        ))}
      </div>
      <ShapeFormat geometry={geometry} />
      <p className="mt-1.5 text-[11px] text-text-muted">
        {!output
          ? BOUNDS_WARNING
          : geometry
            ? 'Longitude, latitude · ' + (shape.ring.length - 1) + ' vertices'
            : BBOX_FORMATS.find(f => f.id === format)?.hint}
      </p>
      <div className="my-3 grid grid-cols-2 gap-2 font-medium">
        <button
          disabled={!output}
          className="flex items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-white hover:brightness-110 disabled:opacity-50"
          onClick={copy}
        >
          <Copy size={15} />
          Copy
        </button>
        <button
          disabled={!output}
          title={'Download .' + ext}
          className="flex items-center justify-center gap-2 rounded-lg border border-border hover:bg-surface disabled:opacity-50"
          onClick={() => {
            downloadShape(output, name, geometry, ext)
            setMenu(null)
          }}
        >
          <Download size={15} />
          Export
        </button>
      </div>
      <div className="border-t border-border pt-2">
        <button
          className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-danger hover:bg-danger/10"
          onClick={remove}
        >
          <Trash2 size={15} />
          Remove
        </button>
      </div>
    </div>
  )
}
