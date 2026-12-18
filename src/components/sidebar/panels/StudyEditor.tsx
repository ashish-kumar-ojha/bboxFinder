import { Keyboard, ChevronDown } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'react-hot-toast'

import { useAppStore, type DrawnShape } from '../../../store/useAppStore'
import { centered, rectangle } from '../../../utils/study'
import { mapController } from '../../../map/MapController'
import { putRectangle } from '../../../map/drawStoreSync'

export const field = 'w-full min-w-0 rounded-lg border border-border bg-bg p-2 text-xs text-text'
export const action = 'rounded-lg border border-border bg-surface-raised px-2 py-2 text-xs hover:border-accent'
export const primary = 'rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white'
export function BoundsEditor({ shape }: { shape: DrawnShape | null }) {
  const editor = useRef<HTMLDetailsElement>(null)
  const [raw, setRaw] = useState('')
  const [swap, setSwap] = useState(false)
  const [dimensions, setDimensions] = useState(false)
  const [values, setValues] = useState(['', '', '', ''])
  const precision = useAppStore(s => s.precision)
  const setPrecision = useAppStore(s => s.setPrecision)
  const [lon, lat, width, height] = values.map(v => (v.trim() ? Number(v) : NaN))
  const text = dimensions ? centered(lon, lat, width, height) : raw
  const ring = rectangle(text, !dimensions && swap, precision)
  const bounds = shape?.mode === 'rectangle' && !shape.hidden ? shape.bbox : null
  function fill(data: string) {
    setDimensions(false)
    setSwap(false)
    setRaw(data)
  }
  function apply(id?: string) {
    if (!ring) return
    try {
      putRectangle(ring, id)
      mapController.getMap()?.fitBounds(
        [
          [ring[0][0], ring[0][1]],
          [ring[2][0], ring[2][1]],
        ],
        { padding: 40, maxZoom: 20 },
      )
      if (editor.current) editor.current.open = false
      toast.success(id ? 'Rectangle updated' : 'Rectangle added')
    } catch {
      toast.error('Could not apply bounds. Check the map and coordinates.')
    }
  }
  return (
    <details ref={editor} className="group text-xs">
      <summary className="flex items-center gap-2 cursor-pointer py-1 text-xs font-medium text-text-muted hover:text-accent">
        <Keyboard size={16} />
        Enter coordinates
        <ChevronDown size={14} className="ml-auto group-open:rotate-180" />
      </summary>
      <div className="mt-3 space-y-2">
        <div className="flex flex-wrap gap-1">
          <button
            className={action}
            onClick={() => {
              const b = mapController.getMap()?.getBounds()
              if (b) fill(b.toArray().flat().join(','))
            }}
          >
            Viewport
          </button>
          <button className={action} onClick={() => setDimensions(!dimensions)}>
            {dimensions ? 'Paste bounds' : 'Center + size'}
          </button>
          {bounds && (
            <button
              className={action}
              onClick={() => fill([bounds.minLng, bounds.minLat, bounds.maxLng, bounds.maxLat].join(','))}
            >
              Use selected
            </button>
          )}
        </div>
        {dimensions ? (
          <div className="grid grid-cols-2 gap-2">
            {['Longitude', 'Latitude', 'Width (km)', 'Height (km)'].map((label, i) => (
              <label key={label}>
                {label}
                <input
                  type="number"
                  className={field}
                  value={values[i]}
                  onChange={e => setValues(values.map((v, j) => (i === j ? e.target.value : v)))}
                />
              </label>
            ))}
            <p className="col-span-2">Approximate dimensions at center latitude.</p>
          </div>
        ) : (
          <>
            <label className="block">
              {swap ? 'South, west, north, east' : 'West, south, east, north'}
              <input className={field} placeholder="-74,40,-72,43" value={raw} onChange={e => setRaw(e.target.value)} />
            </label>
            <button className={action} onClick={() => setSwap(!swap)}>
              Swap axes
            </button>
          </>
        )}
        <label className="block">
          Bounds decimals{' '}
          <select className="compact" value={precision} onChange={e => setPrecision(Number(e.target.value))}>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        {ring ? (
          <>
            <p className="break-words text-accent">
              West {ring[0][0]}, south {ring[0][1]}, east {ring[2][0]}, north {ring[2][1]}
            </p>
            <div className="flex gap-2">
              <button className={primary} onClick={() => apply()}>
                Add rectangle
              </button>
              {bounds && (
                <button className={action} onClick={() => apply(shape?.id)}>
                  Update selected
                </button>
              )}
            </div>
          </>
        ) : (
          <p className="text-text-muted">
            {text ? 'Check ranges, order and precision. Maximum span 180°.' : 'Enter four values for a preview.'}
          </p>
        )}
      </div>
    </details>
  )
}
