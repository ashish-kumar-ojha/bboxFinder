import { Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'

import { mapController } from '../map/MapController'
import { useMapToolsStore } from '../store/useMapToolsStore'
import { COORD_FORMATS, formatCoordinate, type CoordFormat } from '../utils/coordinates'
import { onSuccessSound } from '../utils/feedback_sounds'

const MarkerCopyMenu = () => {
  const marker = useMapToolsStore(s => s.selectedMarker)
  const setSelectedMarker = useMapToolsStore(s => s.setSelectedMarker)
  const [format, setFormat] = useState<CoordFormat>('dd')
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null)

  useEffect(() => {
    if (!marker) {
      setPoint(null)
      return
    }

    let map = mapController.getMap()
    let retryId: ReturnType<typeof setTimeout> | null = null

    const update = () => {
      map = mapController.getMap()
      if (!map) {
        retryId = setTimeout(update, 100)
        return
      }
      const projected = map.project([marker.lng, marker.lat])
      setPoint({ x: projected.x, y: projected.y })
    }

    update()
    map?.on('move', update)
    return () => {
      if (retryId) clearTimeout(retryId)
      map?.off('move', update)
    }
  }, [marker])

  useEffect(() => {
    if (!marker) return
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.closest('[data-marker-menu]') || target?.closest('.maplibregl-marker')) return
      setSelectedMarker(null)
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [marker, setSelectedMarker])

  if (!marker || !point) return null

  const text = formatCoordinate(marker.lat, marker.lng, format)
  const below = point.y < 180

  const copy = () => {
    void navigator.clipboard.writeText(text).then(
      () => {
        toast.success('Coordinates copied')
        onSuccessSound()
      },
      () => toast.error('Copy failed'),
    )
  }

  return (
    <div
      data-ui-element
      data-marker-menu
      className="pointer-events-auto absolute z-50 w-56 rounded-lg border border-border bg-surface-raised p-2 shadow-xl"
      style={{
        left: point.x,
        top: below ? point.y + 18 : point.y - 10,
        transform: below ? 'translate(-50%, 0)' : 'translate(-50%, -100%)',
      }}
    >
      <p className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">Coordinates</p>
      <div className="mt-1.5 flex gap-1" role="radiogroup" aria-label="Coordinate format">
        {COORD_FORMATS.map(option => {
          const selected = format === option.id
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setFormat(option.id)}
              className={`flex-1 rounded-md px-1.5 py-1 text-[10px] font-semibold ${
                selected ? 'bg-primary text-white' : 'border border-border text-text-muted hover:text-text'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
      <p className="mt-2 break-words text-[11px] leading-snug text-text">{text}</p>
      <button
        type="button"
        onClick={copy}
        className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-md bg-primary px-2 py-1.5 text-[11px] font-semibold text-white hover:bg-primary-dim"
      >
        <Copy className="h-3.5 w-3.5" />
        Copy
      </button>
    </div>
  )
}

export default MarkerCopyMenu
