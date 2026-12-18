import maplibregl from 'maplibre-gl'
import {
  TerraDraw,
  TerraDrawPointMode,
  TerraDrawCircleMode,
  TerraDrawPolygonMode,
  TerraDrawRectangleMode,
  TerraDrawSelectMode,
} from 'terra-draw'
import { TerraDrawMapLibreGLAdapter } from 'terra-draw-maplibre-gl-adapter'

import { useSidebarStore } from '../store/useSidebarStore'
import { useAppStore } from '../store/useAppStore'

import { deactivateDrawTool } from './toolRuntime'

const DRAW_ACCENT = '#4A8ADB'
const palette = ['#4488df', '#169b86', '#d58736', '#966bd1', '#cc597b', '#279dbf'] as const
export function areaColor(id: string) {
  let hash = 0
  for (const c of id) hash = (31 * hash + c.charCodeAt(0)) >>> 0
  return palette[hash % palette.length]
}
const color = (feature: { id?: string | number }) => areaColor(String(feature.id))

export function createTerraDraw(map: maplibregl.Map) {
  const draw = new TerraDraw({
    adapter: new TerraDrawMapLibreGLAdapter({ map }),
    modes: [
      new TerraDrawPolygonMode({
        modeName: 'polygon',
        styles: {
          fillColor: color,
          fillOpacity: 0.18,
          outlineColor: color,
          outlineWidth: 2,
          closingPointColor: DRAW_ACCENT,
          closingPointOutlineColor: '#121820',
          closingPointOutlineWidth: 2,
          closingPointWidth: 8,
        },
      }),
      new TerraDrawRectangleMode({
        modeName: 'rectangle',
        styles: {
          fillColor: color,
          fillOpacity: 0.18,
          outlineColor: color,
          outlineWidth: 2,
        },
      }),
      new TerraDrawCircleMode({
        modeName: 'circle',
        styles: { fillColor: color, fillOpacity: 0.18, outlineColor: color, outlineWidth: 2 },
      }),
      new TerraDrawPointMode({
        modeName: 'point',
      }),
      new TerraDrawSelectMode({
        modeName: 'select',
        flags: {
          polygon: { feature: { draggable: true, coordinates: { draggable: true, midpoints: true } } },
          rectangle: { feature: { draggable: true, coordinates: { resizable: 'opposite' } } },
          circle: { feature: { draggable: true, coordinates: { resizable: 'center-fixed' } } },
        },
      }),
    ],
  })

  draw.on('select', id => useAppStore.getState().setSelectedShapeId(String(id)))
  draw.on('finish', (id, ctx) => {
    if (ctx.mode !== useAppStore.getState().activeTool) return
    queueMicrotask(() => {
      if (!draw.enabled || !draw.hasFeature(id) || ctx.mode !== useAppStore.getState().activeTool) return
      deactivateDrawTool()
      useAppStore.getState().setSelectedShapeId(String(id))
      useSidebarStore.getState().selectSection('draw')
    })
  })
  draw.start()
  return draw
}
