import { useState } from 'react'
import { Check, Copy, Trash2, X, Scan } from 'lucide-react'

import { DRAW_TOOLS } from '../drawToolConfig'
import type { useDrawTools } from '../../../hooks/useDrawTools'
import type { ShapeActions } from '../../../hooks/useShapeActions'
import { useAppStore } from '../../../store/useAppStore'
import { useSidebarStore } from '../../../store/useSidebarStore'
import { mapController } from '../../../map/MapController'
import GeocodingSearch from '../../GeocodingSearch'
import { BBOX_FORMATS, BOUNDS_WARNING, envelopeDigits, formatBBox, type BBoxFormatId } from '../../../utils/bbox'

import { BoundsEditor, Measurements, OriginalExport } from './StudyEditor'
import Projects from './Projects'
import PanelHeader from './PanelHeader'

const COACHMARK_KEY = 'geoenvelope-coachmark-dismissed'

interface DrawPanelProps {
  drawTools: ReturnType<typeof useDrawTools>
  shapeActions: ShapeActions
}

const DrawPanel = ({ drawTools, shapeActions }: DrawPanelProps) => {
  const { activeTool, activateTool, deactivateTool } = drawTools
  const { shapes, selectedShape, copiedId, copyBbox, removeShape } = shapeActions

  const [dismissedCoachmark, setDismissedCoachmark] = useState(() => {
    try {
      return localStorage.getItem(COACHMARK_KEY) === '1' || localStorage.getItem('boundr-coachmark-dismissed') === '1'
    } catch {
      return false
    }
  })

  const originalMode = useAppStore(s => s.originalMode)
  const setOriginalMode = useAppStore(s => s.setOriginalMode)
  const precision = useAppStore(s => s.precision)
  const digits = selectedShape?.bbox ? envelopeDigits(selectedShape.bbox, precision) : precision
  const format = useAppStore(s => s.format)
  const setFormat = useAppStore(s => s.setFormat)
  const closeOnMobile = () => {
    if (window.innerWidth < 768) useSidebarStore.getState().setContentOpen(false)
  }
  const activeConfig = DRAW_TOOLS.find(t => t.id === activeTool)
  const showCoachmark = !dismissedCoachmark && shapes.length === 0 && activeConfig !== undefined

  const dismissCoachmark = () => {
    setDismissedCoachmark(true)
    try {
      localStorage.setItem(COACHMARK_KEY, '1')
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-5">
      <GeocodingSearch
        onBounds={([w, s, e, n]) => {
          mapController.getMap()?.fitBounds(
            [
              [w, s],
              [e, n],
            ],
            { padding: 40, maxZoom: 20 },
          )
          closeOnMobile()
        }}
        onLocationSelect={(lat, lng) => {
          mapController.getMap()?.flyTo({ center: [lng, lat], zoom: 12 })
          closeOnMobile()
        }}
      />
      <section>
        <PanelHeader
          title="Drawing tools"
          action={
            activeTool ? (
              <button
                type="button"
                onClick={deactivateTool}
                className="text-[11px] text-text-muted transition-colors hover:text-text"
              >
                Cancel · Esc
              </button>
            ) : null
          }
        />
        <div className="grid grid-cols-3 gap-1 max-[360px]:grid-cols-2">
          {DRAW_TOOLS.map(({ id, label, icon: Icon, shortcut }) => {
            const selected = activeTool === id
            return (
              <button
                key={id}
                type="button"
                onClick={async () => {
                  if (await activateTool(id)) closeOnMobile()
                }}
                disabled={!drawTools.ready}
                aria-pressed={selected}
                className={`flex min-w-0 flex-col items-start gap-3 rounded-lg border p-2 text-xs font-medium transition-colors ${
                  selected ? 'border-primary bg-light-accent' : 'border-border bg-surface hover:border-accent'
                }`}
              >
                <span className="flex w-full items-center justify-between">
                  <Icon className={selected ? 'text-accent' : 'text-text'} size={21} />
                  <kbd className="rounded border border-border bg-sidebar px-1.5 text-[11px] text-text-muted">
                    {shortcut}
                  </kbd>
                </span>
                {label}
              </button>
            )
          })}
        </div>

        {activeConfig && !showCoachmark && <p className="mt-2 text-xs text-text-muted">{activeConfig.hint}</p>}

        {showCoachmark && activeConfig && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-border bg-light-accent px-3 py-2.5">
            <p className="flex-1 text-xs leading-relaxed text-text">
              {activeConfig.label} is ready — {activeConfig.hint.toLowerCase()} on the map, then copy the bbox.
            </p>
            <button
              type="button"
              onClick={dismissCoachmark}
              className="rounded-md p-0.5 text-text-muted hover:text-text"
              aria-label="Dismiss tip"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </section>

      <BoundsEditor shape={selectedShape} />
      <Projects />
      <section className="border-t border-border pt-5">
        <PanelHeader
          title="Selection"
          count={shapes.length}
          action={
            shapes.length > 0 && (
              <button type="button" className="text-xs text-danger" onClick={shapeActions.clearAll}>
                Clear all
              </button>
            )
          }
        />
        {(shapes.length > 1 || (shapes.length === 1 && !selectedShape)) && (
          <select
            aria-label="Selected shape"
            className="mb-3 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm capitalize"
            value={selectedShape?.id ?? ''}
            onChange={event => shapeActions.focusShape(event.target.value)}
          >
            <option disabled value="">
              Select a shape
            </option>
            {shapes.map((shape, i) => (
              <option key={shape.id} value={shape.id}>
                {shape.mode} {i + 1}
              </option>
            ))}
          </select>
        )}
        {selectedShape && !selectedShape.bbox ? (
          <div role="alert" className="space-y-3 rounded-lg border border-border p-3 text-sm">
            <p>{BOUNDS_WARNING} The area must also have nonzero width and height at six decimal places.</p>
            <button type="button" className="text-danger" onClick={() => removeShape(selectedShape.id)}>
              Delete shape
            </button>
          </div>
        ) : !selectedShape?.bbox ? (
          <div className="rounded-xl border border-border bg-surface pb-5 text-center">
            <svg viewBox="0 0 300 126" className="w-full text-secondary" aria-hidden="true">
              <g fill="none" stroke="currentColor" opacity=".23">
                {Array.from({ length: 24 }, (_, i) => (
                  <path
                    key={i}
                    transform={`translate(0 ${i * 6 - 68})`}
                    d="M-5 58 Q40 74 71 37 T158 45 T245 39 T310 25"
                  />
                ))}
              </g>
              <g stroke="currentColor" strokeWidth="2" className="text-accent">
                <rect x="103" y="34" width="94" height="58" fill="var(--color-primary)" fillOpacity=".22" />
                {[
                  [103, 34],
                  [197, 34],
                  [197, 92],
                  [103, 92],
                ].map(([x, y]) => (
                  <rect key={x + '-' + y} x={x - 4} y={y - 4} width="8" height="8" rx="2" fill="var(--color-sidebar)" />
                ))}
              </g>
            </svg>
            <h3 className="mt-4 text-sm font-semibold">No bounds yet</h3>
            <p className="mt-1 px-5 text-xs leading-5 text-text-muted">
              {activeConfig
                ? 'Draw on the map to see coordinates here.'
                : 'Choose a drawing tool to start drawing on the map.'}
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-surface p-3">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium capitalize">
              <Scan size={16} className="text-secondary" />
              {selectedShape.mode}
            </div>
            <Measurements shape={selectedShape} />
            <div className="mb-3 flex gap-2">
              {['Envelope', 'Original'].map((label, i) => (
                <button
                  type="button"
                  key={label}
                  aria-pressed={originalMode === Boolean(i)}
                  onClick={() => setOriginalMode(Boolean(i))}
                  className="flex-1 rounded-md border border-border py-2 text-xs aria-pressed:bg-primary aria-pressed:text-white"
                >
                  {label}
                </button>
              ))}
            </div>
            {originalMode ? (
              <OriginalExport shape={selectedShape} />
            ) : (
              <>
                <dl className="mb-3 grid grid-cols-2 gap-3 max-[350px]:grid-cols-1">
                  {Object.entries(selectedShape.bbox).map(([key, value]) => (
                    <div key={key}>
                      <dt className="text-xs text-text-muted">
                        {{ minLng: 'West', minLat: 'South', maxLng: 'East', maxLat: 'North' }[key]}
                      </dt>
                      <dd className="font-mono text-xs">{value.toFixed(digits)}</dd>
                    </div>
                  ))}
                </dl>
                <label className="mb-3 block text-xs text-text-muted">
                  Envelope format
                  <select
                    value={format}
                    onChange={e => setFormat(e.target.value as BBoxFormatId)}
                    className="mt-1 w-full rounded-lg border border-border bg-bg p-2 text-text"
                  >
                    {BBOX_FORMATS.map(f => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </label>
                {digits !== precision && (
                  <p className="text-xs text-accent">Using six decimals to preserve nonzero bounds.</p>
                )}
                <code className="block break-all rounded-md border border-border bg-bg px-3 py-2 text-[12px] leading-relaxed text-text">
                  {formatBBox(selectedShape.bbox, format, precision)}
                </code>
                <p className="mt-1.5 text-[11px] text-text-muted">{BBOX_FORMATS.find(f => f.id === format)?.hint}</p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => copyBbox(selectedShape.id)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dim"
                  >
                    {copiedId === selectedShape.id ? (
                      <>
                        <Check className="h-4 w-4" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Copy envelope
                        <kbd className="ml-1 rounded bg-bg/20 px-1.5 py-0.5 text-[10px] font-medium">C</kbd>
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={() => removeShape(selectedShape.id)}
                className="rounded-lg border border-border bg-surface-raised px-3 py-2.5 text-text-muted transition-colors hover:border-danger/40 hover:text-danger"
                aria-label="Delete shape"
                title="Delete · Del"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

export default DrawPanel
