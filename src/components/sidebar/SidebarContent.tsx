import { Scan } from 'lucide-react'

import type { useDrawTools } from '../../hooks/useDrawTools'
import type { ShapeActions } from '../../hooks/useShapeActions'
import { useSidebarStore, type SidebarSection } from '../../store/useSidebarStore'

import { SIDEBAR_CONTENT_WIDTH_PX, SIDEBAR_RAIL_WIDTH_PX } from './sidebarLayout'
import { SECTION_TITLES } from './sidebarNav'
import ConvertPanel from './panels/ConvertPanel'
import DrawPanel from './panels/DrawPanel'
import LayersPanel from './panels/LayersPanel'
import SettingsPanel from './panels/SettingsPanel'
import TipsPanel from './panels/TipsPanel'

interface SidebarContentProps {
  open: boolean
  drawTools: ReturnType<typeof useDrawTools>
  shapeActions: ShapeActions
}

function SectionBody({
  section,
  drawTools,
  shapeActions,
}: {
  section: SidebarSection
  drawTools: ReturnType<typeof useDrawTools>
  shapeActions: ShapeActions
}) {
  switch (section) {
    case 'draw':
      return <DrawPanel drawTools={drawTools} shapeActions={shapeActions} />
    case 'convert':
      return <ConvertPanel />
    case 'layers':
      return <LayersPanel />
    case 'tips':
      return <TipsPanel />
    case 'settings':
      return <SettingsPanel />
    default:
      return null
  }
}

const SidebarContent = ({ open, drawTools, shapeActions }: SidebarContentProps) => {
  const section = useSidebarStore(s => s.section)
  const meta = SECTION_TITLES[section]

  return (
    <div
      id="sidebar-content-panel"
      data-ui-element
      aria-hidden={!open}
      inert={!open}
      style={{
        left: SIDEBAR_RAIL_WIDTH_PX,
        width: `min(${SIDEBAR_CONTENT_WIDTH_PX}px, calc(100vw - ${SIDEBAR_RAIL_WIDTH_PX + 16}px))`,
      }}
      className={`geo-sidebar-panel fixed inset-y-0 z-30 flex h-dvh flex-col overflow-hidden rounded-tr-2xl rounded-br-2xl transition-transform duration-200 ease-out ${
        open ? 'translate-x-0' : 'pointer-events-none -translate-x-[calc(100%+0.75rem)]'
      }`}
    >
      <header className="flex h-16 shrink-0 items-center border-b border-border px-2 font-display text-xl font-semibold tracking-tight">
        Geo<span className="text-accent">Dock</span>
      </header>

      <div key={section} className="sidebar-scroll min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <h1 className="font-display mb-3 flex items-center gap-2 text-xl font-semibold tracking-tight">
          {section === 'draw' && <Scan size={21} className="text-accent" />}
          {meta.title}
        </h1>
        {meta.description && <p className="mt-1 mb-6 text-[13px] leading-5 text-text-muted">{meta.description}</p>}
        <SectionBody section={section} drawTools={drawTools} shapeActions={shapeActions} />
      </div>
      <div id="bbox-copy" />
      <footer className="flex items-center justify-between border-t border-border px-4 py-2 text-xs text-text-muted">
        <span className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-secondary" />
          WGS 84
        </span>
        <span className="font-mono">EPSG:4326</span>
      </footer>
    </div>
  )
}

export default SidebarContent
