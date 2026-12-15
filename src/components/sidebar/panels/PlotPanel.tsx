import { useState } from 'react'
import { UploadCloud, X } from 'lucide-react'
import { toast } from 'react-hot-toast'

import { clearPlottedGeoJson, plotGeoJson } from '../../../map/plotGeoJson'

const PlotPanel = () => {
  const [fileName, setFileName] = useState<string | null>(null)
  const [featureCount, setFeatureCount] = useState(0)
  const [dragging, setDragging] = useState(false)

  const loadFile = async (file: File) => {
    const name = file.name.toLowerCase()
    if (!name.endsWith('.geojson') && !name.endsWith('.json')) {
      toast.error('Only GeoJSON is supported for now')
      return
    }

    try {
      const data = JSON.parse(await file.text()) as unknown
      const collection = plotGeoJson(data)
      setFileName(file.name)
      setFeatureCount(collection.features.length)
      toast.success('GeoJSON plotted')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not plot file')
    }
  }

  const clear = () => {
    clearPlottedGeoJson()
    setFileName(null)
    setFeatureCount(0)
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={event => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={event => {
          event.preventDefault()
          setDragging(false)
          const file = event.dataTransfer.files[0]
          if (file) void loadFile(file)
        }}
        className={`rounded-lg border border-dashed px-3 py-8 text-center transition-colors ${
          dragging ? 'border-primary bg-light-accent' : 'border-border bg-surface/40'
        }`}
      >
        <UploadCloud className="mx-auto mb-4 text-accent" size={30} />
        <p className="text-sm font-medium text-text">Drop a GeoJSON file</p>
        <p className="mt-1 text-xs text-text-muted">.geojson or .json</p>
        <label className="focus-within:ring-2 focus-within:ring-accent mt-3 inline-flex cursor-pointer rounded-lg border border-border bg-surface-raised px-3 py-2 text-xs font-medium text-text hover:border-primary/40">
          Choose file
          <input
            type="file"
            accept=".geojson,.json,application/geo+json,application/json"
            className="sr-only"
            onChange={event => {
              const file = event.target.files?.[0]
              if (file) void loadFile(file)
              event.target.value = ''
            }}
          />
        </label>
      </div>

      {fileName && (
        <div className="flex items-center gap-2 rounded-lg border border-border bg-surface-raised px-3 py-2.5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-text">{fileName}</p>
            <p className="text-[11px] text-text-muted">
              {featureCount} {featureCount === 1 ? 'feature' : 'features'} on the map
            </p>
          </div>
          <button
            type="button"
            onClick={clear}
            className="rounded-lg p-1.5 text-text-muted hover:bg-bg hover:text-danger"
            aria-label="Remove plotted file"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}

export default PlotPanel
