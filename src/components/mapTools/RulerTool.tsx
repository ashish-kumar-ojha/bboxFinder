import { Ruler } from 'lucide-react'

import { clearRuler } from '../../map/rulerTool'
import { useMapToolsStore } from '../../store/useMapToolsStore'

import ToolButton from './ToolButton'

function formatDistance(meters: number) {
  if (!Number.isFinite(meters) || meters <= 0) return '0 m'
  if (meters < 1000) return `${meters.toFixed(meters < 100 ? 1 : 0)} m`
  if (meters < 10000) return `${(meters / 1000).toFixed(2)} km`
  return `${(meters / 1000).toFixed(1)} km`
}

const RulerTool = () => {
  const rulerEnabled = useMapToolsStore(s => s.rulerEnabled)
  const rulerMeters = useMapToolsStore(s => s.rulerMeters)
  const rulerPointCount = useMapToolsStore(s => s.rulerPointCount)
  const toggleRuler = useMapToolsStore(s => s.toggleRuler)

  return (
    <div className="relative">
      <ToolButton
        active={rulerEnabled}
        pressed={rulerEnabled}
        label={rulerEnabled ? 'Turn off ruler' : 'Ruler'}
        title={rulerEnabled ? 'Ruler on — click map to measure · right-click map to undo point' : 'Measure distance'}
        onClick={() => toggleRuler()}
      >
        <Ruler className="h-4 w-4" />
      </ToolButton>

      {rulerEnabled && rulerPointCount > 0 && (
        <div className="absolute right-full top-0 mr-3 w-40 rounded-lg border border-border bg-surface-raised p-3 shadow-xl">
          <p className="text-xs text-text-muted">Distance</p>
          <p className="text-xs font-semibold text-text">{formatDistance(rulerMeters)}</p>
          <button
            type="button"
            onClick={() => clearRuler()}
            className="mt-1.5 w-full rounded-md border border-border px-1.5 py-1.5 text-xs font-medium text-text-muted transition-colors hover:border-primary/40 hover:text-text"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  )
}

export default RulerTool
