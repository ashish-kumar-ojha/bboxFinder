import { Check, Copy, Hexagon, Square, Trash2 } from 'lucide-react'

import type { ShapeActions } from '../../../hooks/useShapeActions'
import { formatBBoxArray } from '../../../utils/bbox'

import PanelHeader from './PanelHeader'

interface ShapesPanelProps {
  shapeActions: ShapeActions
}

const ShapesPanel = ({ shapeActions }: ShapesPanelProps) => {
  const { shapes, selectedShapeId, copiedId, copyBbox, removeShape, clearAll, focusShape } = shapeActions

  return (
    <section>
      <PanelHeader
        title="Shapes"
        count={shapes.length}
        action={
          shapes.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="text-[11px] text-text-muted transition-colors hover:text-danger"
            >
              Clear all
            </button>
          )
        }
      />

      {shapes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface/40 px-4 py-6 text-center">
          <p className="text-sm text-text-muted">No shapes yet</p>
          <p className="mt-1 text-xs text-text-muted/80">Draw on the map to get a bbox you can copy.</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {shapes.map((shape, index) => {
            const active = selectedShapeId === shape.id
            return (
              <li
                key={shape.id}
                role="button"
                tabIndex={0}
                onClick={() => focusShape(shape.id)}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    focusShape(shape.id)
                  }
                }}
                className={`w-full cursor-pointer rounded-2xl border px-3 py-3 text-left transition-all ${
                  active ? 'border-primary/40 bg-light-accent' : 'border-border bg-surface-raised'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-bg text-primary">
                    {shape.mode === 'rectangle' ? <Square className="h-4 w-4" /> : <Hexagon className="h-4 w-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-[family-name:var(--font-display)] text-sm font-medium capitalize text-text">
                        {shape.mode || 'shape'} {index + 1}
                      </span>
                      {active && <span className="text-[11px] text-text-muted">selected</span>}
                    </div>
                    {shape.bbox ? (
                      <code className="mt-1 block truncate text-[11px] text-text-muted">
                        {formatBBoxArray(shape.bbox)}
                      </code>
                    ) : (
                      <span className="mt-1 block text-[11px] text-text-muted">No bbox</span>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      aria-label="Copy bbox"
                      onClick={e => {
                        e.stopPropagation()
                        copyBbox(shape.id)
                      }}
                      className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-bg hover:text-primary"
                    >
                      {copiedId === shape.id ? (
                        <Check className="h-3.5 w-3.5 text-primary" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label="Remove shape"
                      onClick={e => {
                        e.stopPropagation()
                        removeShape(shape.id)
                      }}
                      className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-bg hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default ShapesPanel
