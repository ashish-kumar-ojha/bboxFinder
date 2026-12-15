import BasemapTool from './BasemapTool'
import HomeTool from './HomeTool'
import MarkerTool from './MarkerTool'
import RulerTool from './RulerTool'

/**
 * Grouped map tools (top right). Add new tools as children of this stack.
 */
const MapTools = () => (
  <div className="pointer-events-auto absolute right-4 top-4 z-20" data-ui-element role="group" aria-label="Map tools">
    <div className="map-dock">
      <BasemapTool />
      <RulerTool />
      <MarkerTool />
      <HomeTool />
    </div>
  </div>
)

export default MapTools
