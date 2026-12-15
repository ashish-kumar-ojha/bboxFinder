import { Minus, Plus } from 'lucide-react'
import maplibregl from 'maplibre-gl'
import { useEffect, useRef, useState } from 'react'

import { BUTTON_ZOOM_EASE } from '../map/configureSmoothZoom'
import { mapController } from '../map/MapController'

interface Coordinates {
  lat: number
  lng: number
}

function getMapSafe() {
  try {
    return mapController.getMap()
  } catch {
    return null
  }
}

const MapBottomRightControls = () => {
  const scaleHostRef = useRef<HTMLDivElement>(null)
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null)
  const [zoom, setZoom] = useState<number | null>(null)
  const [zoomLimits, setZoomLimits] = useState({ min: 0, max: 22 })

  useEffect(() => {
    let cancelled = false
    let cleanup: (() => void) | undefined
    let retryId: ReturnType<typeof setTimeout> | null = null

    const attach = () => {
      if (cancelled) return

      const map = getMapSafe()
      const host = scaleHostRef.current
      if (!map || !host) {
        retryId = setTimeout(attach, 100)
        return
      }

      setZoom(map.getZoom())
      setZoomLimits({ min: map.getMinZoom(), max: map.getMaxZoom() })

      const scaleControl = new maplibregl.ScaleControl({ maxWidth: 100, unit: 'metric' })
      host.replaceChildren(scaleControl.onAdd(map))

      const onMove = (event: maplibregl.MapMouseEvent) => {
        setCoordinates({
          lat: Number(event.lngLat.lat.toFixed(6)),
          lng: Number(event.lngLat.lng.toFixed(6)),
        })
      }
      const onZoom = () => setZoom(map.getZoom())

      map.on('mousemove', onMove)
      map.on('zoom', onZoom)

      cleanup = () => {
        map.off('mousemove', onMove)
        map.off('zoom', onZoom)
        scaleControl.onRemove()
        host.replaceChildren()
      }
    }

    const onReady = () => {
      cleanup?.()
      cleanup = undefined
      attach()
    }

    attach()
    window.addEventListener('map-draw-ready', onReady)

    return () => {
      cancelled = true
      if (retryId) clearTimeout(retryId)
      cleanup?.()
      window.removeEventListener('map-draw-ready', onReady)
    }
  }, [])

  const zoomIn = () => {
    getMapSafe()?.zoomIn(BUTTON_ZOOM_EASE)
  }

  const zoomOut = () => {
    getMapSafe()?.zoomOut(BUTTON_ZOOM_EASE)
  }

  const atMax = zoom !== null && zoom >= zoomLimits.max
  const atMin = zoom !== null && zoom <= zoomLimits.min

  return (
    <div
      className="pointer-events-none geo-zoom absolute bottom-8 right-4 z-20 flex flex-col items-end gap-2"
      data-ui-element
    >
      <div className="pointer-events-auto map-dock">
        <button
          type="button"
          className="grid size-9 place-items-center rounded-lg hover:bg-light-accent hover:text-accent"
          aria-label="Zoom in"
          title="Zoom in"
          disabled={atMax}
          onClick={zoomIn}
        >
          <Plus size={17} aria-hidden />
        </button>
        <button
          type="button"
          className="grid size-9 place-items-center rounded-lg hover:bg-light-accent hover:text-accent"
          aria-label="Zoom out"
          title="Zoom out"
          disabled={atMin}
          onClick={zoomOut}
        >
          <Minus size={17} aria-hidden />
        </button>
      </div>

      <div
        ref={scaleHostRef}
        className="pointer-events-none min-h-[1.25rem] self-end [&_.maplibregl-ctrl-scale]:!m-0"
      />

      <div className="geoenvelope-coords-ctrl pointer-events-none">
        {coordinates ? (
          <span className="geoenvelope-coords-label">
            {coordinates.lat.toFixed(6)}, {coordinates.lng.toFixed(6)}
          </span>
        ) : (
          <span className="geoenvelope-coords-label geoenvelope-coords-placeholder">Move over map</span>
        )}
      </div>
    </div>
  )
}

export default MapBottomRightControls
