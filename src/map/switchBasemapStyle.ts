import type { GeoJSONStoreFeatures } from 'terra-draw'
import type { LngLatLike } from 'maplibre-gl'

import { useAppStore, type DrawToolId } from '../store/useAppStore'

import { configureSmoothZoom } from './configureSmoothZoom'
import { getBasemapStyle, type BasemapId } from './basemap'
import { createTerraDraw } from './createTerraDraw'
import { onDrawChange, syncShapesFromDraw } from './drawStoreSync'
import { mapController } from './MapController'
import { activateDrawTool, ensureToolsReady, resetToolRuntime } from './toolRuntime'

let appliedBasemap: BasemapId | null = null
let switchChain: Promise<void> = Promise.resolve()

interface CameraSnapshot {
  center: LngLatLike
  zoom: number
  bearing: number
  pitch: number
}

function waitForStyleLoad() {
  const map = mapController.getMap()
  if (!map) return Promise.reject(new Error('Map not ready'))

  return new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      map.off('style.load', onLoad)
      reject(new Error('Basemap style load timed out'))
    }, 25000)

    const onLoad = () => {
      window.clearTimeout(timeout)
      resolve()
    }

    map.once('style.load', onLoad)
  })
}

async function attachDraw(snapshot: GeoJSONStoreFeatures[], activeTool: DrawToolId, selectedShapeId: string | null) {
  const map = mapController.getMap()
  if (!map) throw new Error('Map not ready')

  const draw = createTerraDraw(map)
  mapController.setDraw(draw)
  draw.on('change', onDrawChange)

  if (snapshot.length > 0) {
    const results = draw.addFeatures(snapshot)
    const failed = results.filter(r => !r.valid)
    if (failed.length > 0) {
      console.warn('Some shapes could not be restored after basemap change', failed)
    }
  }

  syncShapesFromDraw(draw)
  resetToolRuntime()
  await ensureToolsReady()

  if (selectedShapeId && draw.hasFeature(selectedShapeId)) {
    try {
      draw.setMode('select')
      draw.selectFeature(selectedShapeId)
    } catch {
      // ignore stale selection
    }
  }

  if (activeTool !== null) {
    activateDrawTool(activeTool, { toggleOff: false })
  } else {
    try {
      draw.setMode('select')
    } catch {
      // ignore
    }
    useAppStore.getState().setActiveTool(null)
  }

  map.resize()
  window.dispatchEvent(new CustomEvent('map-draw-ready'))
}

function teardownDraw() {
  try {
    const draw = mapController.getDraw()
    draw.off('change', onDrawChange)
    draw.stop()
  } catch {
    // draw not mounted
  }
  mapController.clearDraw()
  resetToolRuntime()
}

async function runSwitch(basemap: BasemapId) {
  const map = mapController.getMap()
  if (!map) return
  if (appliedBasemap === basemap) return

  const camera: CameraSnapshot = {
    center: map.getCenter(),
    zoom: map.getZoom(),
    bearing: map.getBearing(),
    pitch: map.getPitch(),
  }

  let snapshot: GeoJSONStoreFeatures[] = []
  const { activeTool, selectedShapeId } = useAppStore.getState()
  try {
    snapshot = mapController.getDraw().getSnapshot()
  } catch {
    // no features yet
  }

  const styleLoaded = waitForStyleLoad()
  try {
    teardownDraw()
  } catch (err) {
    console.error(err)
  }
  map.setStyle(getBasemapStyle(basemap), { diff: false })
  await styleLoaded

  map.jumpTo(camera)
  configureSmoothZoom(map)
  await attachDraw(snapshot, activeTool, selectedShapeId)
  appliedBasemap = basemap
}

/** Swap basemap style and restore Terra Draw features. */
export function switchBasemapStyle(basemap: BasemapId): Promise<void> {
  const run = switchChain.then(() => runSwitch(basemap))
  switchChain = run.catch(err => {
    console.error(err)
  })
  return switchChain
}

export function markBasemapApplied(basemap: BasemapId) {
  appliedBasemap = basemap
}

export function resetBasemapThemeState() {
  appliedBasemap = null
  switchChain = Promise.resolve()
}
