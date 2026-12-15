import MapInitializer from './map/MapInitializer'
import MarkerCopyMenu from './components/MarkerCopyMenu'
import MapMarkerBridge from './components/MapMarkerBridge'
import MapRulerBridge from './components/MapRulerBridge'
import MapTools from './components/mapTools/MapTools'
import Sidebar from './components/sidebar/Sidebar'
import ShapeContextMenu from './components/ShapeContextMenu'
import HoverCoordinates from './widgets/HoverCoordinates'
import MapBottomRightControls from './widgets/MapBottomRightControls'

const App = () => {
  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-bg text-text">
      <main className="absolute inset-0">
        <MapInitializer />
        <HoverCoordinates />
        <MapBottomRightControls />
        <MapTools />
        <MapRulerBridge />
        <MapMarkerBridge />
        <MarkerCopyMenu />
        <ShapeContextMenu />
      </main>
      <Sidebar />
    </div>
  )
}

export default App
