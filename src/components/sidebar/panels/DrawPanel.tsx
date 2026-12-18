import { Undo2, SquareDashedMousePointer, PencilRuler, X } from 'lucide-react'
import { toast } from 'react-hot-toast'

import { undoEdit, useHistory } from '../../../map/drawStoreSync'
import type { useDrawTools } from '../../../hooks/useDrawTools'
import type { ShapeActions } from '../../../hooks/useShapeActions'
import { useSidebarStore } from '../../../store/useSidebarStore'
import { DRAW_TOOLS } from '../drawToolConfig'

import { BoundsEditor } from './StudyEditor'
import SelectedArea from './SelectedArea'

interface DrawPanelProps {
  drawTools: ReturnType<typeof useDrawTools>
  shapeActions: ShapeActions
}

const DrawPanel = ({ drawTools, shapeActions }: DrawPanelProps) => {
  const { activeTool, activateTool, deactivateTool } = drawTools
  const canUndo = useHistory(s => s.count > 0)
  const { selectedShape } = shapeActions
  const closeOnMobile = () => {
    if (window.innerWidth < 768) useSidebarStore.getState().setContentOpen(false)
  }
  const activeConfig = DRAW_TOOLS.find(t => t.id === activeTool)
  return (
    <div className="space-y-4">
      <section>
        <div className="mb-2 flex items-center justify-between text-xs">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <PencilRuler size={16} />
            Create area
          </h2>
          {activeTool ? (
            <button className="flex items-center gap-1 text-accent" onClick={deactivateTool}>
              <X size={14} />
              Cancel · Esc
            </button>
          ) : (
            canUndo && (
              <button
                className="flex items-center gap-1 text-text-muted hover:text-text"
                onClick={() => {
                  try {
                    undoEdit()
                  } catch {
                    toast.error('Could not undo')
                  }
                }}
              >
                <Undo2 size={14} />
                Undo
              </button>
            )
          )}
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {DRAW_TOOLS.map(({ id, label, icon: Icon, shortcut }) => (
            <button
              key={id}
              title={'Draw ' + label.toLowerCase() + ' (' + shortcut + ')'}
              disabled={!drawTools.ready}
              aria-pressed={activeTool === id}
              onClick={async () => {
                if (await activateTool(id)) closeOnMobile()
              }}
              className="flex flex-col items-center gap-1.5 rounded-lg border border-border bg-surface py-2.5 text-xs font-medium hover:border-accent aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white"
            >
              <Icon size={23} />
              {label}
            </button>
          ))}
        </div>
        {activeConfig ? (
          <div role="status" className="mt-3 rounded-lg bg-surface p-3 text-xs">
            <p className="mb-1 font-medium">Drawing {activeConfig.label.toLowerCase()}</p>
            <p className="text-text-muted">{activeConfig.hint}</p>
          </div>
        ) : (
          <div className="mt-2">
            <BoundsEditor shape={selectedShape} />
          </div>
        )}
      </section>
      {!activeTool &&
        (selectedShape ? (
          <SelectedArea shape={selectedShape} actions={shapeActions} closeOnMobile={closeOnMobile} />
        ) : (
          <div className="rounded-xl border border-dashed border-border px-5 py-7 text-center text-xs leading-5 text-text-muted">
            <SquareDashedMousePointer size={34} className="mx-auto mb-3 text-accent" strokeWidth={1.5} />
            <p className="mb-1 text-sm font-semibold text-text">Create your first area</p>
            Choose a drawing tool above or enter coordinates manually.
          </div>
        ))}
    </div>
  )
}
export default DrawPanel
