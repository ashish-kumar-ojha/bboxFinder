import {
  Check,
  CopyPlus,
  Ellipsis,
  Eraser,
  Eye,
  EyeOff,
  Focus,
  Layers,
  Pencil,
  Scan,
  TextCursorInput,
  Trash2,
} from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { toast } from 'react-hot-toast'

import type { ShapeActions } from '../../../hooks/useShapeActions'
import { mapController } from '../../../map/MapController'
import { idle, loadAreas } from '../../../map/drawStoreSync'
import { areaColor } from '../../../map/createTerraDraw'
import type { DrawnShape } from '../../../store/useAppStore'
import { measure } from '../../../utils/study'
import { DRAW_TOOLS, areaName } from '../drawToolConfig'

import { field, primary } from './StudyEditor'

export const icon =
  'grid size-8 shrink-0 place-items-center rounded-lg text-text-muted hover:bg-surface-raised hover:text-accent'
const menuItem = 'flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs hover:bg-surface'
export interface Props {
  shape: DrawnShape
  actions: ShapeActions
  closeOnMobile: () => void
}

export default function AreaList({
  shape,
  actions,
  closeOnMobile,
  hover,
}: Props & { hover: (id: string | null) => void }) {
  const { shapes, focusShape, fitAllShapes, removeShape, clearAll } = actions
  const [menu, setMenu] = useState<{ id: string; anchor: HTMLButtonElement } | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const pendingSelect = useRef<number | undefined>(undefined)
  const multi = shapes.length > 1
  function selectShape(id: string) {
    window.clearTimeout(pendingSelect.current)
    pendingSelect.current = window.setTimeout(() => {
      idle()
      closeOnMobile()
      focusShape(id)
    }, 220)
  }
  function renameShape(id: string) {
    window.clearTimeout(pendingSelect.current)
    setMenu(null)
    setEditing(id)
  }
  function change(next: DrawnShape[]) {
    try {
      loadAreas(next)
      setMenu(null)
      setEditing(null)
      hover(null)
    } catch {
      toast.error('Could not update areas. Wait for the map and try again.')
    }
  }
  const open = menu ? shapes.find(s => s.id === menu.id) : undefined
  const openName = open
    ? areaName(
        open,
        shapes.findIndex(s => s.id === open.id),
      )
    : ''
  return (
    <section className="space-y-1">
      {multi && (
        <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold">
          <Layers size={16} />
          My areas <span className="rounded-md bg-surface px-2 text-xs text-text-muted">{shapes.length}</span>
          <button
            type="button"
            title="Fit all areas in view"
            aria-label="Fit all areas in view"
            className={icon + ' ml-auto'}
            disabled={!shapes.some(s => s.bbox)}
            onClick={() => {
              closeOnMobile()
              fitAllShapes()
            }}
          >
            <Scan size={16} />
          </button>
        </h2>
      )}
      <div className={multi ? 'max-h-48 overflow-y-auto sidebar-scroll' : ''}>
        {shapes.map((s, i) => {
          const name = areaName(s, i)
          const active = shape.id === s.id
          const Icon = DRAW_TOOLS.find(t => t.id === s.mode)?.icon ?? Layers
          const visibility = (s.hidden ? 'Show ' : 'Hide ') + name
          const focus = multi ? 'Zoom to ' + name : 'Zoom to area'
          const options = multi ? 'Actions for ' + name : 'Area actions'
          const row = (
            <>
              <Icon size={18} className="shrink-0" style={{ color: areaColor(s.id) }} />
              <span className="min-w-0">
                <span className="block truncate">{name}</span>
                {multi && (
                  <span className="block text-[11px] font-normal text-text-muted">
                    {s.hidden ? 'Hidden · ' : ''}
                    {(measure(s.ring).squareMeters / 1e6).toLocaleString(undefined, {
                      maximumSignificantDigits: 5,
                    })}{' '}
                    km²
                  </span>
                )}
              </span>
            </>
          )
          return (
            <div
              key={s.id}
              className={'rounded-lg ' + (multi && active ? 'bg-light-accent ring-1 ring-inset ring-accent/50' : '')}
              onMouseEnter={() => hover(s.id)}
              onMouseLeave={() => hover(null)}
              onKeyDown={e => {
                if (e.key === 'Escape') {
                  setMenu(null)
                  setEditing(null)
                }
              }}
            >
              <div className="flex items-center gap-0.5 py-1">
                {multi ? (
                  <button
                    aria-pressed={active}
                    title={'Select ' + name + '. Double-click to rename'}
                    className="flex min-w-0 flex-1 select-none items-center gap-2 px-2 text-left text-xs font-semibold"
                    onClick={() => selectShape(s.id)}
                    onDoubleClick={e => {
                      e.preventDefault()
                      renameShape(s.id)
                    }}
                  >
                    {row}
                  </button>
                ) : (
                  <h3
                    title={name + '. Double-click to rename'}
                    className="flex min-w-0 flex-1 select-none items-center gap-2 text-sm font-semibold"
                    onDoubleClick={e => {
                      e.preventDefault()
                      renameShape(s.id)
                    }}
                  >
                    {row}
                  </h3>
                )}
                {(multi || s.hidden) && (
                  <button
                    title={visibility}
                    aria-label={visibility}
                    className={icon}
                    onClick={() => change(shapes.map(a => (a.id === s.id ? { ...a, hidden: !a.hidden } : a)))}
                  >
                    {s.hidden ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                )}
                <button
                  aria-label={focus}
                  title={focus}
                  className={icon}
                  disabled={!s.bbox}
                  onClick={() => {
                    focusShape(s.id)
                    closeOnMobile()
                  }}
                >
                  <Focus size={16} />
                </button>
                {active && !s.hidden && (
                  <button
                    aria-label="Edit on map"
                    title="Edit on map"
                    className={icon}
                    onClick={() => {
                      try {
                        idle()
                        mapController.getDraw().selectFeature(s.id)
                        closeOnMobile()
                      } catch {
                        toast.error('Map is still loading.')
                      }
                    }}
                  >
                    <Pencil size={15} />
                  </button>
                )}
                <button
                  className={icon + (menu?.id === s.id ? ' bg-surface-raised text-accent' : '')}
                  aria-label={options}
                  title={options}
                  aria-haspopup="menu"
                  aria-expanded={menu?.id === s.id}
                  aria-controls={menu?.id === s.id ? 'shape-actions-menu' : undefined}
                  onClick={e => setMenu(menu?.id === s.id ? null : { id: s.id, anchor: e.currentTarget })}
                >
                  <Ellipsis size={17} />
                </button>
              </div>
              {editing === s.id && (
                <form
                  className="flex gap-2 p-1"
                  onSubmit={e => {
                    e.preventDefault()
                    const value = String(new FormData(e.currentTarget).get('name')).trim()
                    if (value) change(shapes.map(a => (a.id === s.id ? { ...a, name: value } : a)))
                  }}
                >
                  <input
                    autoFocus
                    name="name"
                    aria-label="Area name"
                    required
                    maxLength={80}
                    defaultValue={name}
                    className={field}
                    onFocus={e => e.currentTarget.select()}
                  />
                  <button className={primary} aria-label="Save">
                    <Check size={14} />
                  </button>
                  <button type="button" className="text-xs" onClick={() => setEditing(null)}>
                    Cancel
                  </button>
                </form>
              )}
            </div>
          )
        })}
      </div>
      {menu && open && (
        <ShapeActionsMenu anchor={menu.anchor} label={'Actions for ' + openName} onClose={() => setMenu(null)}>
          <button
            type="button"
            role="menuitem"
            className={menuItem}
            onClick={() => {
              setMenu(null)
              setEditing(open.id)
            }}
          >
            <TextCursorInput size={14} />
            Rename
          </button>
          <button
            type="button"
            role="menuitem"
            className={menuItem}
            onClick={() =>
              change([
                ...shapes,
                { ...open, id: crypto.randomUUID(), name: openName.slice(0, 75) + ' copy', hidden: false },
              ])
            }
          >
            <CopyPlus size={14} />
            Duplicate
          </button>
          <button
            type="button"
            role="menuitem"
            className={menuItem + ' text-danger'}
            onClick={() => {
              setMenu(null)
              hover(null)
              removeShape(open.id)
            }}
          >
            <Trash2 size={14} />
            Delete
          </button>
          <div className="my-1 border-t border-border" role="separator" />
          <button
            type="button"
            role="menuitem"
            className={menuItem + ' text-danger'}
            onClick={() => {
              if (!multi || confirm('Clear all drawn areas?')) clearAll()
              setMenu(null)
            }}
          >
            <Eraser size={14} />
            Clear all
          </button>
        </ShapeActionsMenu>
      )}
    </section>
  )
}

function ShapeActionsMenu({
  anchor,
  label,
  onClose,
  children,
}: {
  anchor: HTMLButtonElement
  label: string
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    function position() {
      if (!el || !anchor.isConnected) {
        close.current()
        return
      }
      const rect = anchor.getBoundingClientRect()
      const clip = anchor.closest('.sidebar-scroll')?.getBoundingClientRect()
      const offScreen = rect.bottom < 0 || rect.top > innerHeight
      const offList = clip ? rect.bottom < clip.top || rect.top > clip.bottom : false
      if (offScreen || offList) {
        close.current()
        return
      }
      const margin = 8
      const width = el.offsetWidth
      const height = el.offsetHeight
      const left = Math.max(margin, Math.min(rect.right - width, innerWidth - width - margin))
      const below = rect.bottom + 6
      const top = below + height <= innerHeight - margin ? below : Math.max(margin, rect.top - height - 6)
      el.style.left = left + 'px'
      el.style.top = top + 'px'
    }
    position()
    const observer = new ResizeObserver(position)
    observer.observe(el)
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', position)
      window.removeEventListener('scroll', position, true)
    }
  }, [anchor])
  useEffect(() => {
    function outside(e: Event) {
      const target = e.target
      if (!(target instanceof Node) || ref.current?.contains(target) || anchor.contains(target)) return
      close.current()
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') close.current()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [anchor])
  return createPortal(
    <div
      ref={ref}
      id="shape-actions-menu"
      role="menu"
      aria-label={label}
      tabIndex={-1}
      data-ui-element
      onMouseDown={e => e.preventDefault()}
      className="fixed z-[70] w-44 rounded-xl border border-border bg-surface-raised p-1 text-text shadow-xl outline-none"
    >
      {children}
    </div>,
    document.body,
  )
}
