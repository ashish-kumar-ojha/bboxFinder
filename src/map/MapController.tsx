import type maplibregl from 'maplibre-gl'
import { TerraDraw } from 'terra-draw'

class MapController {
  private map: maplibregl.Map | null = null
  private draw: TerraDraw | null = null

  setMap(map: maplibregl.Map) {
    this.map = map
  }

  getMap() {
    return this.map
  }

  setDraw(draw: TerraDraw) {
    this.draw = draw
  }

  getDraw() {
    if (!this.draw) throw new Error('TerraDraw not initialized')
    return this.draw
  }

  clearDraw() {
    this.draw = null
  }

  clear() {
    this.draw = null
    this.map = null
  }
}

export const mapController = new MapController()
