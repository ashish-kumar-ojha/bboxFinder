import { MapPin } from 'lucide-react'

import { clearMarkers } from '../../map/markerTool'
import { useMapToolsStore } from '../../store/useMapToolsStore'

import ToolButton from './ToolButton'

const MarkerTool = () => {
  const markerEnabled = useMapToolsStore(s => s.markerEnabled)
  const markerCount = useMapToolsStore(s => s.markerCount)
  const toggleMarker = useMapToolsStore(s => s.toggleMarker)

  return (
    <div className="relative">
      <ToolButton
        active={markerEnabled}
        pressed={markerEnabled}
        label={markerEnabled ? 'Turn off marker' : 'Marker'}
        title={
          markerEnabled ? 'Click the map to drop a pin · click a pin to copy · Esc exits' : 'Drop markers on the map'
        }
        onClick={() => toggleMarker()}
      >
        <MapPin className="h-4 w-4" />
      </ToolButton>

      {markerEnabled && (
        <div className="absolute right-full top-0 mr-3 w-40 rounded-lg border border-border bg-surface-raised p-3 shadow-xl">
          <p className="text-xs text-text-muted">Markers</p>
          <p className="text-xs font-semibold text-text">{markerCount}</p>
          <button
            type="button"
            onClick={() => clearMarkers()}
            disabled={markerCount === 0}
            className="mt-1.5 w-full rounded-md border border-border px-1.5 py-1.5 text-xs font-medium text-text-muted transition-colors hover:border-primary/40 hover:text-text disabled:cursor-default disabled:opacity-50"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  )
}

export default MarkerTool
