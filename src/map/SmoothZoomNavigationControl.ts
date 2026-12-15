import type { IControl, Map as MaplibreMap } from 'maplibre-gl'

import { BUTTON_ZOOM_EASE } from './configureSmoothZoom'

/**
 * Zoom +/- control that uses eased `zoomIn` / `zoomOut` (default nav uses short/steppy feel).
 */
export class SmoothZoomNavigationControl implements IControl {
  private _map?: MaplibreMap
  private _container!: HTMLDivElement
  private _zoomInButton!: HTMLButtonElement
  private _zoomOutButton!: HTMLButtonElement
  private _onZoom = () => this._updateZoomButtons()

  onAdd(map: MaplibreMap) {
    this._map = map
    this._container = document.createElement('div')
    this._container.className = 'maplibregl-ctrl maplibregl-ctrl-group'
    this._container.addEventListener('contextmenu', e => e.preventDefault())

    this._zoomInButton = this._createButton('maplibregl-ctrl-zoom-in', e => {
      map.zoomIn(BUTTON_ZOOM_EASE, { originalEvent: e })
    })
    this._zoomOutButton = this._createButton('maplibregl-ctrl-zoom-out', e => {
      map.zoomOut(BUTTON_ZOOM_EASE, { originalEvent: e })
    })

    for (const button of [this._zoomInButton, this._zoomOutButton]) {
      const icon = document.createElement('span')
      icon.className = 'maplibregl-ctrl-icon'
      icon.setAttribute('aria-hidden', 'true')
      button.appendChild(icon)
    }

    map.on('zoom', this._onZoom)
    this._updateZoomButtons()
    return this._container
  }

  onRemove() {
    this._map?.off('zoom', this._onZoom)
    this._container.remove()
    delete this._map
  }

  private _createButton(className: string, onClick: (e: MouseEvent) => void) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = className
    button.addEventListener('click', onClick)
    this._container.appendChild(button)
    return button
  }

  private _updateZoomButtons() {
    const map = this._map
    if (!map) return
    const zoom = map.getZoom()
    const isMax = zoom >= map.getMaxZoom()
    const isMin = zoom <= map.getMinZoom()
    this._zoomInButton.disabled = isMax
    this._zoomOutButton.disabled = isMin
    this._zoomInButton.setAttribute('aria-disabled', String(isMax))
    this._zoomOutButton.setAttribute('aria-disabled', String(isMin))
    this._zoomInButton.title = 'Zoom in'
    this._zoomOutButton.title = 'Zoom out'
    this._zoomInButton.setAttribute('aria-label', 'Zoom in')
    this._zoomOutButton.setAttribute('aria-label', 'Zoom out')
  }
}
