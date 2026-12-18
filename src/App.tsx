import { useState } from 'react'

import GeocodingSearch from './components/GeocodingSearch'
import { importFiles } from './store/useLayers'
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
  const [drag, setDrag] = useState(false)
  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-bg text-text">
      <main
        className="absolute inset-0"
        onDragOver={e => {
          if (e.dataTransfer.types.includes('Files')) {
            e.preventDefault()
            setDrag(true)
          }
        }}
        onDragLeave={e => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDrag(false)
        }}
        onDrop={e => {
          e.preventDefault()
          setDrag(false)
          if (e.dataTransfer.files.length) void importFiles(Array.from(e.dataTransfer.files))
        }}
      >
        {drag && (
          <div className="pointer-events-none absolute inset-4 z-50 grid place-items-center rounded-xl border-2 border-dashed border-accent bg-sidebar/75 text-xl font-semibold">
            Drop files to add layers
          </div>
        )}
        <MapInitializer />
        <HoverCoordinates />
        <MapBottomRightControls />
        <GeocodingSearch />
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
