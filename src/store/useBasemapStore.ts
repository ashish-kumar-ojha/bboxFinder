import { create } from 'zustand'

import { isBasemapId, type BasemapId } from '../map/basemap'

const BASEMAP_KEY = 'geoenvelope-basemap'
const THEME_KEY = 'geoenvelope-theme'
const LEGACY_THEME_KEY = 'boundr-theme'

export const BASEMAP_CHANGE_EVENT = 'geoenvelope-basemap'

function readInitialBasemap(): BasemapId {
  try {
    const saved = localStorage.getItem(BASEMAP_KEY)
    if (saved && isBasemapId(saved)) return saved
  } catch {
    // ignore
  }

  try {
    const theme = (localStorage.getItem(THEME_KEY) || localStorage.getItem(LEGACY_THEME_KEY)) as 'light' | 'dark' | null
    if (theme === 'light') return 'light'
  } catch {
    // ignore
  }

  return 'dark'
}

function persistBasemap(basemap: BasemapId) {
  try {
    localStorage.setItem(BASEMAP_KEY, basemap)
  } catch {
    // ignore
  }
}

function notifyBasemapChange(basemap: BasemapId) {
  window.dispatchEvent(new CustomEvent<BasemapId>(BASEMAP_CHANGE_EVENT, { detail: basemap }))
}

interface BasemapState {
  basemap: BasemapId
  setBasemap: (basemap: BasemapId) => void
}

export const useBasemapStore = create<BasemapState>((set, get) => ({
  basemap: readInitialBasemap(),
  setBasemap: basemap => {
    if (get().basemap === basemap) return
    persistBasemap(basemap)
    notifyBasemapChange(basemap)
    set({ basemap })
  },
}))
