import { Check, Copy, Download, Info, Route, Scaling, Maximize2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { toast } from 'react-hot-toast'

import { areaName } from '../drawToolConfig'
import { useOutline } from '../useOutline'
import { useAppStore } from '../../../store/useAppStore'
import { BBOX_FORMATS, BOUNDS_WARNING, envelopeDigits, formatBBox, extensions } from '../../../utils/bbox'
import { downloadShape, measure, original } from '../../../utils/study'
import ShapeFormat from '../../ShapeFormat'

import AreaList, { icon, type Props } from './AreaList'
import { primary } from './StudyEditor'

const units = { 'm²': 1, 'km²': 1e6, ha: 10000, acres: 4046.8564224 }
export default function SelectedArea({ shape, actions, closeOnMobile }: Props) {
  const { shapes } = actions
  const [hover, setHover] = useState<string | null>(null)
  const [bounds, setBounds] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const footer = document.getElementById('bbox-copy')
  useOutline(shapes.find(s => s.id === hover && !s.hidden) ?? shape, bounds)
  const [unit, setUnit] = useState<keyof typeof units>(() => {
    try {
      return (Object.keys(units).find(k => k === localStorage.getItem('geodock-unit')) as keyof typeof units) || 'km²'
    } catch {
      return 'km²'
    }
  })
  const name = areaName(
    shape,
    shapes.findIndex(s => s.id === shape.id),
  )
  const { squareMeters, meters, center } = measure(shape.ring)
  const { bbox } = shape
  const precision = useAppStore(s => s.precision)
  const digits = bbox ? envelopeDigits(bbox, precision) : precision
  const format = useAppStore(s => s.format)
  const geometry = useAppStore(s => s.originalMode)
  const setGeometry = useAppStore(s => s.setOriginalMode)
  const originalFormat = useAppStore(s => s.originalFormat)
  const output = geometry ? original(shape.ring, originalFormat) : bbox ? formatBBox(bbox, format, precision) : ''
  const ext = geometry ? originalFormat : extensions[format]
  const [copied, setCopied] = useState('')
  const timer = useRef<number | undefined>(undefined)
  async function copy() {
    try {
      await navigator.clipboard.writeText(output)
      setCopied(output)
      clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(''), 1600)
    } catch {
      toast.error('Copy failed. Select the coordinates to copy manually.')
    }
  }
  return (
    <div className="space-y-3">
      <AreaList shape={shape} actions={actions} closeOnMobile={closeOnMobile} hover={setHover} />
      {shapes.length > 1 && (
        <h3 className="truncate text-sm font-semibold" title={name}>
          {name}
        </h3>
      )}
      {!bbox ? (
        <p role="alert" className="text-xs text-danger">
          {BOUNDS_WARNING} Check that the shape has a nonzero width and height.
        </p>
      ) : (
        <>
          <dl className="grid grid-cols-2 divide-x divide-border rounded-lg bg-surface py-2.5 text-xs tabular-nums">
            <div className="px-2.5">
              <dt className="mb-1 text-text-muted">
                <Scaling className="inline mr-1" size={13} />
                Area
              </dt>
              <dd>
                {(squareMeters / units[unit]).toLocaleString(undefined, { maximumSignificantDigits: 5 })}{' '}
                <select
                  aria-label="Area unit"
                  className="compact"
                  value={unit}
                  onChange={e => {
                    setUnit(e.target.value as keyof typeof units)
                    try {
                      localStorage.setItem('geodock-unit', e.target.value)
                    } catch {
                      /* private browsing */
                    }
                  }}
                >
                  {Object.keys(units).map(u => (
                    <option key={u}>{u}</option>
                  ))}
                </select>
              </dd>
            </div>
            <div className="px-2.5">
              <dt className="mb-1 text-text-muted">
                <Route className="inline mr-1" size={13} />
                Perimeter
              </dt>
              <dd>{meters >= 1000 ? (meters / 1000).toFixed(2) + ' km' : meters.toFixed(2) + ' m'}</dd>
            </div>
          </dl>
          <div className="flex rounded-lg bg-surface p-1">
            {['Bounds', 'Actual shape'].map((tab, i) => (
              <button
                key={tab}
                title={
                  i
                    ? 'Geometry · the original drawn outline'
                    : 'Envelope · the smallest axis-aligned rectangle around your area'
                }
                onMouseEnter={() => setBounds(!i)}
                onMouseLeave={() => setBounds(false)}
                onFocus={() => setBounds(!i)}
                onBlur={() => setBounds(false)}
                className="flex items-center justify-center gap-1.5 flex-1 rounded-md py-2 text-xs font-medium text-text-muted aria-pressed:bg-surface-raised aria-pressed:text-accent aria-pressed:shadow-sm"
                aria-pressed={geometry === Boolean(i)}
                onClick={() => setGeometry(Boolean(i))}
              >
                <svg
                  width="30"
                  height="24"
                  viewBox="0 0 32 26"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  aria-hidden="true"
                >
                  <path d="M3 16 13 3 29 9 22 23 9 20Z" fill="currentColor" fillOpacity=".15" />
                  {!i && <rect x="3" y="3" width="26" height="20" strokeDasharray="3 2" />}
                </svg>
                {tab}
              </button>
            ))}
          </div>
          <ShapeFormat geometry={geometry} />
          <div>
            <div className="relative">
              <button
                title="Expand preview"
                aria-label="Expand preview"
                className={icon + ' absolute top-1 right-1'}
                onClick={() => dialog.current?.showModal()}
              >
                <Maximize2 size={14} />
              </button>
              <dialog
                ref={dialog}
                aria-label="Coordinate preview"
                className="m-auto max-h-[75vh] w-[min(90vw,660px)] rounded-xl border border-border bg-sidebar p-4 text-text backdrop:bg-black/50"
              >
                <div className="flex items-center justify-between font-semibold">
                  Coordinate preview
                  <button aria-label="Close preview" className={icon} onClick={() => dialog.current?.close()}>
                    <X size={16} />
                  </button>
                </div>
                <pre className="mt-3 select-all whitespace-pre-wrap break-all text-xs">{output}</pre>
              </dialog>
              <code className="block max-h-24 pr-10 select-all overflow-auto whitespace-pre-wrap break-all rounded-lg border border-border bg-bg px-3 py-2 text-xs leading-5">
                {output}
              </code>
            </div>
            <p className="mt-1 text-xs text-text-muted">
              {geometry
                ? 'Longitude, latitude · ' + (shape.ring.length - 1) + ' vertices'
                : BBOX_FORMATS.find(f => f.id === format)?.hint}
            </p>
            {!geometry && precision !== digits && (
              <p className="text-xs text-accent">Using six decimals to preserve nonzero bounds.</p>
            )}
          </div>
          {footer &&
            createPortal(
              <div className="flex gap-2 px-4 py-3">
                <button
                  className={primary + ' flex flex-1 items-center justify-center gap-2'}
                  title="Copy to clipboard (C)"
                  onClick={copy}
                  aria-live="polite"
                >
                  {copied === output ? (
                    <>
                      <Check size={16} />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy size={16} />
                      Copy{' '}
                      {ext === 'geojson'
                        ? 'GeoJSON'
                        : ext === 'json' && format.startsWith('array')
                          ? 'coordinates'
                          : ext.toUpperCase()}
                    </>
                  )}
                </button>
                <button
                  className={icon + ' size-10 border border-border'}
                  aria-label={'Download ' + ext.toUpperCase()}
                  title={'Download ' + ext.toUpperCase()}
                  onClick={() => downloadShape(output, name, geometry, ext)}
                >
                  <Download size={16} />
                </button>
              </div>,
              footer,
            )}
          <details className="text-xs text-text-muted">
            <summary className="cursor-pointer py-1">
              <Info size={13} className="inline mr-1" />
              Area details
            </summary>
            <dl className="my-2 grid grid-cols-2 gap-2">
              {Object.entries(bbox).map(([key, value]) => (
                <div key={key}>
                  <dt>{{ minLng: 'West', minLat: 'South', maxLng: 'East', maxLat: 'North' }[key]}</dt>
                  <dd className="break-all font-mono text-text">{value.toFixed(digits)}</dd>
                </div>
              ))}
            </dl>
            <p>Centroid (lon, lat) · {center.map(c => c.toFixed(6)).join(', ')}</p>
            <p className="mt-2">Measurements use the drawn outline on a sphere. Circles use polygon segments.</p>
          </details>
        </>
      )}
    </div>
  )
}
