import { useState } from 'react'
import { toast } from 'react-hot-toast'

import { useAppStore, type DrawnShape } from '../../../store/useAppStore'
import { centered, rectangle, measure, original, download, type OriginalFormat } from '../../../utils/study'
import { mapController } from '../../../map/MapController'
import { idle, putRectangle } from '../../../map/drawStoreSync'
import { useSidebarStore } from '../../../store/useSidebarStore'

export const field = 'w-full min-w-0 rounded-lg border border-border bg-bg p-2 text-xs text-text'
export const action = 'rounded-lg border border-border bg-surface-raised px-2 py-2 text-xs hover:border-accent'
export const primary = 'rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white'
export function BoundsEditor({ shape }: { shape: DrawnShape | null }) {
  const [raw, setRaw] = useState('')
  const [swap, setSwap] = useState(false)
  const [dimensions, setDimensions] = useState(false)
  const [values, setValues] = useState(['', '', '', ''])
  const precision = useAppStore(s => s.precision)
  const setPrecision = useAppStore(s => s.setPrecision)
  const [lon, lat, width, height] = values.map(v => (v.trim() ? Number(v) : NaN))
  const text = dimensions ? centered(lon, lat, width, height) : raw
  const ring = rectangle(text, !dimensions && swap, precision)
  const bounds = shape?.mode === 'rectangle' ? shape.bbox : null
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
      toast.success(id ? 'Rectangle updated' : 'Rectangle added')
    } catch {
      toast.error('Could not apply bounds. Check the map and coordinates.')
    }
  }
  return (
    <details className="rounded-lg border border-border p-3 text-xs">
      <summary className="cursor-pointer text-sm font-medium">Enter or edit bounds</summary>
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
          Envelope decimals{' '}
          <select value={precision} onChange={e => setPrecision(Number(e.target.value))}>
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

export function Measurements({ shape }: { shape: DrawnShape }) {
  const [unit, setUnit] = useState('ha')
  const { squareMeters, meters, center } = measure(shape.ring)
  const divisor: Record<string, number> = { 'm²': 1, 'km²': 1e6, ha: 10000, acres: 4046.8564224 }
  return (
    <div className="my-3 space-y-2 text-xs">
      <div className="flex justify-between">
        Area{' '}
        <span>
          {(squareMeters / divisor[unit]).toLocaleString(undefined, { maximumSignificantDigits: 7 })}{' '}
          <select className="bg-surface" aria-label="Area unit" value={unit} onChange={e => setUnit(e.target.value)}>
            {Object.keys(divisor).map(u => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </span>
      </div>
      <div className="flex justify-between">
        Perimeter <span>{meters >= 1000 ? (meters / 1000).toFixed(3) + ' km' : meters.toFixed(2) + ' m'}</span>
      </div>
      <p>Centroid (lon, lat) · {center.map(c => c.toFixed(6)).join(', ')}</p>
      <p className="text-text-muted">Spherical measurements of the drawn outline. Circles use polygon segments.</p>
      <button
        className={action}
        onClick={() => {
          idle()
          mapController.getDraw().selectFeature(shape.id)
          if (innerWidth < 768) useSidebarStore.getState().setContentOpen(false)
        }}
      >
        Edit on map
      </button>
    </div>
  )
}

export function OriginalExport({ shape }: { shape: DrawnShape }) {
  const format = useAppStore(s => s.originalFormat)
  const setFormat = useAppStore(s => s.setOriginalFormat)
  const data = original(shape.ring, format)
  return (
    <div className="space-y-2 text-xs">
      <label>
        Original geometry
        <select className={field} value={format} onChange={e => setFormat(e.target.value as OriginalFormat)}>
          <option value="geojson">GeoJSON</option>
          <option value="wkt">WKT</option>
          <option value="csv">CSV vertices</option>
        </select>
      </label>
      <p>Longitude, latitude · {shape.ring.length - 1} vertices</p>
      <textarea readOnly aria-label="Original output" className={field} rows={4} value={data} />
      <div className="flex gap-2">
        <button
          className={primary}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(data)
              toast.success('Geometry copied')
            } catch {
              toast.error('Copy failed')
            }
          }}
        >
          Copy original
        </button>
        <button className={action} onClick={() => download(data, shape.mode + '.' + format)}>
          Download {format.toUpperCase()}
        </button>
      </div>
    </div>
  )
}
