import { create } from 'zustand'

const HOME_KEY = 'geoenvelope-home'

export interface HomePoint {
  lng: number
  lat: number
  zoom: number
}

function readHome(): HomePoint | null {
  try {
    const raw = localStorage.getItem(HOME_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<HomePoint>
    if (
      typeof parsed.lng === 'number' &&
      typeof parsed.lat === 'number' &&
      typeof parsed.zoom === 'number' &&
      Number.isFinite(parsed.lng) &&
      Number.isFinite(parsed.lat) &&
      Number.isFinite(parsed.zoom)
    ) {
      return { lng: parsed.lng, lat: parsed.lat, zoom: parsed.zoom }
    }
  } catch {
    // ignore
  }
  return null
}

function persist(home: HomePoint | null) {
  try {
    if (!home) localStorage.removeItem(HOME_KEY)
    else localStorage.setItem(HOME_KEY, JSON.stringify(home))
  } catch {
    // ignore
  }
}

interface HomeState {
  /** Null means the full world. */
  home: HomePoint | null
  setHome: (home: HomePoint | null) => void
}

export const useHomeStore = create<HomeState>(set => ({
  home: readHome(),
  setHome: home => {
    persist(home)
    set({ home })
  },
}))
