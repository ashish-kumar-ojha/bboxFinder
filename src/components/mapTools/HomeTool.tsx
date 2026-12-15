import { House } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { goToHome } from '../../map/homeView'
import { mapController } from '../../map/MapController'
import { useHomeStore, type HomePoint } from '../../store/useHomeStore'

import ToolButton from './ToolButton'

const HOME_ZOOM = 10

function parseCoordinates(latRaw: string, lngRaw: string): HomePoint | 'empty' | 'invalid' {
  if (!latRaw.trim() && !lngRaw.trim()) return 'empty'
  const lat = Number(latRaw)
  const lng = Number(lngRaw)
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) return 'invalid'
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) return 'invalid'
  return { lat, lng, zoom: HOME_ZOOM }
}

const HomeTool = () => {
  const [open, setOpen] = useState(false)
  const [lat, setLat] = useState('')
  const [lng, setLng] = useState('')
  const [error, setError] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const home = useHomeStore(s => s.home)
  const setHome = useHomeStore(s => s.setHome)

  useEffect(() => {
    if (!open) return
    setLat(home ? String(home.lat) : '')
    setLng(home ? String(home.lng) : '')
    setError(null)
  }, [open, home])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const fly = (next: HomePoint | null) => {
    const map = mapController.getMap()
    if (!map) return
    goToHome(map, next)
    setOpen(false)
  }

  const onGoHome = () => {
    const parsed = parseCoordinates(lat, lng)
    if (parsed === 'invalid') {
      setError('Use lat −90 to 90 and lng −180 to 180')
      return
    }
    if (parsed === 'empty') {
      setError(null)
      fly(home)
      return
    }
    setError(null)
    setHome(parsed)
    fly(parsed)
  }

  const onUseWorld = () => {
    setError(null)
    setLat('')
    setLng('')
    setHome(null)
    fly(null)
  }

  return (
    <div ref={rootRef} className="relative">
      <ToolButton
        active={open}
        expanded={open}
        label="Home"
        title={home ? 'Go to saved home' : 'Go to full world'}
        onClick={() => setOpen(value => !value)}
      >
        <House className="h-4 w-4" />
      </ToolButton>

      {open && (
        <div className="absolute right-full top-0 mr-3 w-52 max-w-[65vw] max-h-[65dvh] overflow-y-auto rounded-lg border border-border bg-surface-raised p-3 shadow-xl">
          <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">Home</p>
          <p className="mt-0.5 text-xs text-text-muted">{home ? 'Saved coordinates' : 'Full world'}</p>
          <label className="mt-2 block text-xs text-text-muted">
            Latitude
            <input
              value={lat}
              onChange={event => setLat(event.target.value)}
              inputMode="decimal"
              placeholder="40.7484"
              className="mt-0.5 w-full rounded-md border border-border bg-bg px-2 py-1 text-xs text-text outline-none focus:border-primary/50"
            />
          </label>
          <label className="mt-1.5 block text-xs text-text-muted">
            Longitude
            <input
              value={lng}
              onChange={event => setLng(event.target.value)}
              inputMode="decimal"
              placeholder="-73.9857"
              className="mt-0.5 w-full rounded-md border border-border bg-bg px-2 py-1 text-xs text-text outline-none focus:border-primary/50"
            />
          </label>
          {error && <p className="mt-1 text-xs text-danger">{error}</p>}
          <div className="mt-2 flex gap-1">
            <button
              type="button"
              onClick={onGoHome}
              className="flex-1 rounded-md bg-primary px-2 py-1 text-xs font-semibold text-white hover:bg-primary-dim"
            >
              Go home
            </button>
            <button
              type="button"
              onClick={onUseWorld}
              className="flex-1 rounded-md border border-border px-2 py-1 text-xs font-medium text-text-muted hover:text-text"
            >
              World
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default HomeTool
