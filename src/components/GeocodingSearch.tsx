import { Search } from 'lucide-react'
import { useState } from 'react'

import { parseEnvelope } from '../utils/bbox'

interface Place {
  display_name: string
  lat: string
  lon: string
}

let lastSearch = 0
const cache = new Map<string, Place[]>()

export default function GeocodingSearch({
  onLocationSelect,
  onBounds,
}: {
  onLocationSelect: (lat: number, lng: number) => void
  onBounds: (bounds: [number, number, number, number]) => void
}) {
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
      onBounds(bounds)
      setMessage('Map fitted to pasted envelope.')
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
  return (
    <form
      role="search"
      onSubmit={e => {
        e.preventDefault()
        void search()
      }}
    >
      <div className="flex rounded-lg border border-border bg-surface focus-within:border-accent">
        <input
          type="search"
          className="min-w-0 flex-1 p-2 text-sm"
          aria-label="Place or envelope"
          placeholder="Search place or paste [W,S,E,N]"
          value={query}
          readOnly={busy}
          onChange={e => {
            setQuery(e.target.value)
            setPlaces([])
            setMessage('')
          }}
        />
        <button
          type="submit"
          aria-label="Search or fit envelope"
          disabled={busy || !query.trim()}
          className="px-3 text-accent"
        >
          <Search size={17} />
        </button>
      </div>
      <div role="status" className="mt-1 text-xs text-text-muted">
        {busy ? 'Searching…' : message}
      </div>
      {places.map(place => (
        <button
          type="button"
          key={place.display_name}
          className="block w-full border-b border-border py-2 text-left text-xs"
          onClick={() => {
            setQuery(place.display_name)
            setPlaces([])
            onLocationSelect(Number(place.lat), Number(place.lon))
          }}
        >
          {place.display_name}
        </button>
      ))}
      <a
        className="text-[11px] text-text-muted"
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noreferrer"
      >
        Search © OpenStreetMap contributors
      </a>
    </form>
  )
}
