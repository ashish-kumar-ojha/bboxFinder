import { create } from 'zustand'

import type { OriginalFormat } from '../utils/study'
import { BBOX_FORMATS, type BBoxFormatId } from '../utils/bbox'

export type DrawToolId = 'rectangle' | 'polygon' | 'circle' | null

export interface DrawnShape {
  hidden?: boolean
  name?: string
  id: string
  mode: string
  ring: number[][]
  bbox: {
    minLng: number
    minLat: number
    maxLng: number
    maxLat: number
  } | null
}

interface AppState {
  originalMode: boolean
  originalFormat: OriginalFormat
  setOriginalMode: (value: boolean) => void
  setOriginalFormat: (format: OriginalFormat) => void
  precision: number
  setPrecision: (precision: number) => void
  format: BBoxFormatId
  setFormat: (format: BBoxFormatId) => void
  activeTool: DrawToolId
  shapes: DrawnShape[]
  selectedShapeId: string | null
  setActiveTool: (tool: DrawToolId) => void
  setShapes: (shapes: DrawnShape[]) => void
  setSelectedShapeId: (id: string | null) => void
}

function preferences() {
  try {
    const p = JSON.parse(localStorage.getItem('geodock-bbox') || '{}')
    return {
      format: BBOX_FORMATS.find(f => f.id === p.format)?.id ?? 'array-lnglat',
      originalMode: p.originalMode === true,
      originalFormat: (['csv', 'wkt', 'geojson'] as const).find(f => f === p.originalFormat) ?? 'geojson',
      precision: Number.isInteger(p.precision) && p.precision >= 0 && p.precision <= 9 ? p.precision : 6,
    }
  } catch {
    return {}
  }
}
export const useAppStore = create<AppState>((set, get) => ({
  precision: 6,
  setPrecision: precision => set({ precision }),
  format: 'array-lnglat',
  setFormat: format => set({ format }),
  originalMode: false,
  originalFormat: 'geojson',
  setOriginalMode: originalMode => set({ originalMode }),
  setOriginalFormat: originalFormat => set({ originalFormat }),
  ...preferences(),
  activeTool: null,
  shapes: [],
  selectedShapeId: null,
  setActiveTool: activeTool => set({ activeTool }),
  setShapes: shapes => {
    const prev = get().shapes
    const prevIds = new Set(prev.map(s => s.id))
    const added = shapes.filter(s => !prevIds.has(s.id))
    const selectedStillExists = shapes.some(s => s.id === get().selectedShapeId)

    let selectedShapeId = get().selectedShapeId
    if (added.length > 0) {
      // Newest finished shape becomes the focus for copy.
      selectedShapeId = added[added.length - 1].id
    } else if (!selectedStillExists) {
      selectedShapeId = shapes[shapes.length - 1]?.id ?? null
    }

    set({ shapes, selectedShapeId })
  },
  setSelectedShapeId: selectedShapeId => set({ selectedShapeId }),
}))

useAppStore.subscribe(({ format, originalFormat, originalMode, precision }, prev) => {
  if (
    format === prev.format &&
    originalFormat === prev.originalFormat &&
    originalMode === prev.originalMode &&
    precision === prev.precision
  )
    return
  try {
    localStorage.setItem('geodock-bbox', JSON.stringify({ format, originalFormat, originalMode, precision }))
  } catch {
    /* Storage disabled */
  }
})
