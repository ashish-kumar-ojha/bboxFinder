import { Search, MapPin, X } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'

import { mapController } from '../map/MapController'
import { useSidebarStore } from '../store/useSidebarStore'
import { parseEnvelope } from '../utils/bbox'

import { SIDEBAR_CONTENT_WIDTH_PX, SIDEBAR_RAIL_WIDTH_PX } from './sidebar/sidebarLayout'

interface Place {
  display_name: string
  lat: string
  lon: string
}

let lastSearch = 0
const cache = new Map<string, Place[]>()

export default function GeocodingSearch() {
  const panel = useSidebarStore(s => s.contentOpen)
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLFormElement>(null)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    function outside(e: Event) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [])
  const inset = SIDEBAR_RAIL_WIDTH_PX + (panel ? SIDEBAR_CONTENT_WIDTH_PX : 0)
  function moveTo(place?: Place, bounds?: [number, number, number, number]) {
    const map = mapController.getMap()
    if (!map) {
      setMessage('Map is loading. Try again in a moment.')
      return
    }
    const mobile = window.innerWidth < 768
    if (mobile) useSidebarStore.getState().setContentOpen(false)
    const left = mobile ? SIDEBAR_RAIL_WIDTH_PX : inset
    if (bounds) {
      const [w, s, e, n] = bounds
      map.fitBounds(
        [
          [w, s],
          [e, n],
        ],
        { padding: { top: 90, left: left + 20, bottom: 50, right: 70 }, maxZoom: 20 },
      )
      setMessage('Map fitted to pasted bounds.')
    } else if (place) {
      map.flyTo({ center: [Number(place.lon), Number(place.lat)], zoom: 12, offset: [(left - 64) / 2, 0] })
      setQuery(place.display_name)
      setPlaces([])
      setOpen(false)
      input.current?.blur()
    }
  }
  const [query, setQuery] = useState('')
  const [places, setPlaces] = useState<Place[]>([])
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function search() {
    const q = query.trim()
    setPlaces([])
    setMessage('')
    if (!q) return
    if (q.startsWith('[') || q.startsWith('{') || (q.includes(',') && !/[a-z]/i.test(q))) {
      const bounds = parseEnvelope(q)
      if (!bounds) return setMessage('Use west, south, east, north in degrees. Date-line crossings are unsupported.')
      moveTo(undefined, bounds)
      return
    }
    setBusy(true)
    try {
      let results = cache.get(q)
      if (!results) {
        if (Date.now() - lastSearch < 1100) return setMessage('Wait a moment before searching again.')
        lastSearch = Date.now()
        const url = new URL(import.meta.env.VITE_SEARCH_URL || 'https://nominatim.openstreetmap.org/search')
        url.search = new URLSearchParams({ format: 'jsonv2', limit: '5', q }).toString()
        const response = await fetch(url, { signal: AbortSignal.timeout(10000) })
        if (!response.ok) throw new Error()
        results = (await response.json()) as Place[]
        if (!Array.isArray(results)) throw new Error()
        cache.set(q, results)
      }
      setPlaces(results)
      if (!results.length) setMessage('No places found.')
    } catch {
      setMessage('Place search unavailable. Pan the map or paste bounds.')
    } finally {
      setBusy(false)
    }
  }
  function close() {
    setOpen(false)
    input.current?.blur()
  }
  return (
    <form
      role="search"
      data-ui-element
      ref={ref}
      style={{ '--map-left': inset + 'px' } as React.CSSProperties}
      className="geo-search pointer-events-auto fixed top-3 z-20 md:top-4"
      onKeyDown={e => {
        if (e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          close()
        }
      }}
      onSubmit={e => {
        e.preventDefault()
        setOpen(true)
        void search()
      }}
    >
      <div className="overflow-hidden rounded-xl border border-border bg-sidebar shadow-lg">
        <div className="flex items-center gap-1 pr-1.5">
          <button
            type="submit"
            aria-label="Search or fit bounds"
            className="grid size-10 shrink-0 place-items-center text-accent"
          >
            <Search size={16} />
          </button>
          <input
            type="search"
            ref={input}
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            className="min-w-0 flex-1 appearance-none bg-transparent py-2.5 text-sm text-text placeholder:text-text-muted [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
            aria-label="Place or coordinates"
            placeholder="Search place or coordinates"
            value={query}
            readOnly={busy}
            onChange={e => {
              setQuery(e.target.value)
              setPlaces([])
              setMessage('')
            }}
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              className="grid size-8 shrink-0 place-items-center rounded-lg text-text-muted hover:bg-surface hover:text-text"
              onClick={() => {
                setQuery('')
                setPlaces([])
                setMessage('')
                input.current?.focus()
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>
        {open && (
          <div className="border-t border-border">
            {(busy || message) && (
              <p role="status" className="px-3 pt-2.5 text-xs text-text-muted">
                {busy ? 'Searching…' : message}
              </p>
            )}
            {!busy && !message && places.length === 0 && (
              <p className="px-3 pt-2.5 text-xs leading-5 text-text-muted">
                Search a place, or paste <span className="text-text">west, south, east, north</span>.
              </p>
            )}
            {places.length > 0 && (
              <ul className="sidebar-scroll max-h-64 overflow-auto px-1.5 py-1.5">
                {places.map(place => (
                  <li key={place.lat + place.lon + place.display_name}>
                    <button
                      type="button"
                      className="flex w-full items-start gap-2 rounded-lg px-2 py-2 text-left text-xs leading-5 hover:bg-surface"
                      onClick={() => moveTo(place)}
                    >
                      <MapPin size={14} className="mt-0.5 shrink-0 text-accent" />
                      <span className="line-clamp-2">{place.display_name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2 border-t border-border px-3 py-2 text-[11px] text-text-muted">
              <a
                className="hover:text-text"
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noreferrer"
              >
                Search © OpenStreetMap contributors
              </a>
            </p>
          </div>
        )}
      </div>
    </form>
  )
}
