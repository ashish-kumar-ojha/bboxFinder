import { ChevronLeft, ChevronRight } from 'lucide-react'

import { useDrawTools } from '../../hooks/useDrawTools'
import { useMapHotkeys } from '../../hooks/useMapHotkeys'
import { useShapeActions } from '../../hooks/useShapeActions'
import { useSidebarStore } from '../../store/useSidebarStore'

import { DrawingGuide } from './AreaGuide'
import SidebarContent from './SidebarContent'
import { SIDEBAR_CONTENT_WIDTH_PX, SIDEBAR_RAIL_WIDTH_PX } from './sidebarLayout'
import SidebarRail from './SidebarRail'
import SidebarTooltip from './SidebarTooltip'

/** Icon rail + floating content panel over the map (map stays full viewport). */
const Sidebar = () => {
  const contentOpen = useSidebarStore(s => s.contentOpen)
  const toggleContent = useSidebarStore(s => s.toggleContent)

  const drawTools = useDrawTools()
  const shapeActions = useShapeActions()
  useMapHotkeys()

  return (
    <div className="pointer-events-none absolute inset-y-0 left-0 z-30" aria-label="GeoDock sidebar">
      <SidebarRail />
      <DrawingGuide key={drawTools.activeTool} tool={drawTools.activeTool} cancel={drawTools.deactivateTool} />
      <div className="pointer-events-auto">
        <SidebarContent open={contentOpen} drawTools={drawTools} shapeActions={shapeActions} />
      </div>

      <button
        type="button"
        onClick={toggleContent}
        aria-label={contentOpen ? 'Collapse panel' : 'Expand panel'}
        aria-expanded={contentOpen}
        aria-controls="sidebar-content-panel"
        style={{
          left: contentOpen
            ? `calc(${SIDEBAR_RAIL_WIDTH_PX}px + min(${SIDEBAR_CONTENT_WIDTH_PX}px, 100vw - ${SIDEBAR_RAIL_WIDTH_PX + 16}px))`
            : SIDEBAR_RAIL_WIDTH_PX,
        }}
        className="group pointer-events-auto fixed top-1/2 z-50 flex h-11 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-sidebar text-text-muted shadow-md transition-[left,color] duration-200 ease-out hover:text-text"
      >
        {contentOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        <SidebarTooltip label={contentOpen ? 'Collapse panel' : 'Expand panel'} hint="[" />
      </button>
    </div>
  )
}

export default Sidebar
