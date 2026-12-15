import type { StyleSpecification } from 'maplibre-gl'

export type BasemapId = 'dark' | 'light' | 'satellite' | 'topo' | 'liberty' | 'osm'

export interface BasemapOption {
  id: BasemapId
  label: string
  hint: string
  /** Small tile used as a menu thumbnail (not the live style). */
  preview: string
}

/** NYC-area tile used only for menu thumbnails. */
const PREVIEW_ZXY = '4/4/6'
const PREVIEW_ZYX = '4/6/4'

/** User-facing basemap choices (all free, no API key). */
export const BASEMAP_OPTIONS: BasemapOption[] = [
  {
    id: 'dark',
    label: 'Dark',
    hint: 'OpenFreeMap dark',
    preview: `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/${PREVIEW_ZYX}`,
  },
  {
    id: 'light',
    label: 'Light',
    hint: 'OpenFreeMap bright',
    preview: `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/${PREVIEW_ZYX}`,
  },
  {
    id: 'satellite',
    label: 'Satellite',
    hint: 'Esri World Imagery',
    preview: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${PREVIEW_ZYX}`,
  },
  {
    id: 'topo',
    label: 'Topo',
    hint: 'OpenTopoMap',
    preview: `https://tile.opentopomap.org/${PREVIEW_ZXY}.png`,
  },
  {
    id: 'liberty',
    label: 'Liberty',
    hint: 'OpenFreeMap liberty',
    preview: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${PREVIEW_ZYX}`,
  },
  {
    id: 'osm',
    label: 'Streets',
    hint: 'OpenStreetMap',
    preview: `https://tile.openstreetmap.org/${PREVIEW_ZXY}.png`,
  },
]

const OPENFREEMAP = {
  dark: 'https://tiles.openfreemap.org/styles/dark',
  light: 'https://tiles.openfreemap.org/styles/bright',
  liberty: 'https://tiles.openfreemap.org/styles/liberty',
} as const

const GLYPHS = 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf'

function rasterBasemap(name: string, sourceId: string, tiles: string[], attribution: string): StyleSpecification {
  return {
    version: 8,
    name,
    glyphs: GLYPHS,
    sources: {
      [sourceId]: {
        type: 'raster',
        tiles,
        tileSize: 256,
        attribution,
      },
    },
    layers: [{ id: sourceId, type: 'raster', source: sourceId }],
  }
}

const RASTER_BASEMAPS: Record<Exclude<BasemapId, 'dark' | 'light' | 'liberty'>, StyleSpecification> = {
  satellite: rasterBasemap(
    'Satellite',
    'esri-imagery',
    ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
    'Tiles © Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community',
  ),
  topo: rasterBasemap(
    'Topographic',
    'opentopomap',
    ['https://tile.opentopomap.org/{z}/{x}/{y}.png'],
    'Map data: © OpenStreetMap contributors, SRTM | Style: © OpenTopoMap (CC-BY-SA)',
  ),
  osm: rasterBasemap(
    'OpenStreetMap',
    'osm',
    ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
    '© OpenStreetMap contributors',
  ),
}

export function isBasemapId(value: string): value is BasemapId {
  return BASEMAP_OPTIONS.some(option => option.id === value)
}

export function getBasemapStyle(basemap: BasemapId): string | StyleSpecification {
  if (basemap === 'dark') return OPENFREEMAP.dark
  if (basemap === 'light') return OPENFREEMAP.light
  if (basemap === 'liberty') return OPENFREEMAP.liberty
  return RASTER_BASEMAPS[basemap]
}
