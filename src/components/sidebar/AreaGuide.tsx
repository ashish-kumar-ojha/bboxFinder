import { useEffect, useRef, useState } from 'react'

import { mapController } from '../../map/MapController'
import type { DrawToolId } from '../../store/useAppStore'
import { useSidebarStore } from '../../store/useSidebarStore'

import { DRAW_TOOLS } from './drawToolConfig'

export function DrawingGuide({ tool, cancel }: { tool: DrawToolId; cancel: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [steps, setSteps] = useState(0)
  const open = useSidebarStore(s => s.contentOpen)
  const config = DRAW_TOOLS.find(t => t.id === tool)
  const hint =
    steps === 0
      ? tool === 'rectangle'
        ? 'Choose the first corner'
        : tool === 'circle'
          ? 'Choose the center'
          : 'Choose the first vertex'
      : tool === 'rectangle'
        ? 'Choose the opposite corner'
        : tool === 'circle'
          ? 'Choose the edge'
          : steps < 3
            ? 'Add another vertex'
            : 'Click the first vertex to finish'
  useEffect(() => {
    const canvas = mapController.getMap()?.getCanvas()
    if (!canvas || !tool) return
    function move(e: PointerEvent) {
      const el = ref.current
      if (!el || e.pointerType === 'touch') return
      el.style.left = Math.max(4, Math.min(e.clientX + 18, innerWidth - el.offsetWidth - 8)) + 'px'
      el.style.top = (e.clientY > innerHeight - 60 ? e.clientY - 48 : e.clientY + 18) + 'px'
      el.style.visibility = 'visible'
    }
    function leave() {
      if (ref.current) ref.current.style.visibility = 'hidden'
    }
    function advance() {
      setSteps(n => n + 1)
    }
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerleave', leave)
    canvas.addEventListener('click', advance)
    return () => {
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('click', advance)
    }
  }, [tool])
  if (!config) return null
  return (
    <>
      <div
        ref={ref}
        className="pointer-events-none invisible fixed z-50 rounded-lg bg-sidebar px-3 py-2 text-xs text-text shadow-lg max-md:hidden"
      >
        {hint}
      </div>
      {!open && (
        <div className="pointer-events-auto fixed bottom-16 left-20 z-40 flex max-w-[65vw] items-center gap-3 rounded-lg bg-sidebar p-3 text-xs text-text shadow-lg">
          <span role="status">{hint}</span>
          <button className="text-accent" onClick={cancel}>
            Cancel
          </button>
        </div>
      )}
    </>
  )
}
