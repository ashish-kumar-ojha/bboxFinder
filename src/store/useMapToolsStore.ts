import { create } from 'zustand'

export interface SelectedMarker {
  id: string
  lng: number
  lat: number
}

interface MapToolsState {
  rulerEnabled: boolean
  /** Cumulative length of the current measurement (meters). */
  rulerMeters: number
  rulerPointCount: number
  markerEnabled: boolean
  markerCount: number
  selectedMarker: SelectedMarker | null
  setRulerEnabled: (enabled: boolean) => void
  toggleRuler: () => void
  setRulerMeasurement: (meters: number, pointCount: number) => void
  clearRulerMeasurement: () => void
  setMarkerEnabled: (enabled: boolean) => void
  toggleMarker: () => void
  setMarkerCount: (count: number) => void
  setSelectedMarker: (marker: SelectedMarker | null) => void
}

export const useMapToolsStore = create<MapToolsState>((set, get) => ({
  rulerEnabled: false,
  rulerMeters: 0,
  rulerPointCount: 0,
  markerEnabled: false,
  markerCount: 0,
  selectedMarker: null,
  setRulerEnabled: enabled =>
    set({ rulerEnabled: enabled, ...(enabled ? {} : { rulerMeters: 0, rulerPointCount: 0 }) }),
  toggleRuler: () => {
    const next = !get().rulerEnabled
    set({
      rulerEnabled: next,
      ...(next ? {} : { rulerMeters: 0, rulerPointCount: 0 }),
    })
  },
  setRulerMeasurement: (rulerMeters, rulerPointCount) => set({ rulerMeters, rulerPointCount }),
  clearRulerMeasurement: () => set({ rulerMeters: 0, rulerPointCount: 0 }),
  setMarkerEnabled: enabled => set({ markerEnabled: enabled }),
  toggleMarker: () => set({ markerEnabled: !get().markerEnabled }),
  setMarkerCount: markerCount => set({ markerCount }),
  setSelectedMarker: selectedMarker => set({ selectedMarker }),
}))
