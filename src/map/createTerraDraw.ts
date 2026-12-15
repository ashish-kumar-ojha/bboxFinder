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

import { useAppStore } from '../store/useAppStore'

const DRAW_ACCENT = '#4A8ADB'
const DRAW_FILL = '#6BB0C9'

export function createTerraDraw(map: maplibregl.Map) {
  const draw = new TerraDraw({
    adapter: new TerraDrawMapLibreGLAdapter({ map }),
    modes: [
      new TerraDrawPolygonMode({
        modeName: 'polygon',
        styles: {
          fillColor: DRAW_FILL,
          fillOpacity: 0.18,
          outlineColor: DRAW_ACCENT,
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
          fillColor: DRAW_FILL,
          fillOpacity: 0.18,
          outlineColor: DRAW_ACCENT,
          outlineWidth: 2,
        },
      }),
      new TerraDrawCircleMode({
        modeName: 'circle',
        styles: { fillColor: DRAW_FILL, fillOpacity: 0.18, outlineColor: DRAW_ACCENT, outlineWidth: 2 },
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
  draw.start()
  return draw
}
