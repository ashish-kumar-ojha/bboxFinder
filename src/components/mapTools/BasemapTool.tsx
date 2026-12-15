import { Layers } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

import { BASEMAP_OPTIONS, type BasemapOption } from '../../map/basemap'
import { useBasemapStore } from '../../store/useBasemapStore'

import ToolButton from './ToolButton'

const BasemapPreview = ({ option, selected }: { option: BasemapOption; selected: boolean }) => {
  const [failed, setFailed] = useState(false)

  return (
    <span
      className={`relative block h-7 w-10 shrink-0 overflow-hidden rounded-md ${
        selected ? 'ring-2 ring-primary' : 'ring-1 ring-border'
      }`}
    >
      {failed ? (
        <span className="block h-full w-full bg-surface" />
      ) : (
        <img
          src={option.preview}
          alt=""
          className="h-full w-full object-cover"
          draggable={false}
          onError={() => setFailed(true)}
        />
      )}
    </span>
  )
}

const BasemapTool = () => {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const basemap = useBasemapStore(s => s.basemap)
  const setBasemap = useBasemapStore(s => s.setBasemap)
  const listId = useId()

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <ToolButton active={open} expanded={open} label="Basemap" onClick={() => setOpen(value => !value)}>
        <Layers className="h-4 w-4" />
      </ToolButton>

      {open && (
        <div
          role="menu"
          aria-labelledby={`${listId}-title`}
          className="absolute right-full top-0 mr-3 w-48 max-h-[80dvh] overflow-y-auto rounded-xl border border-border bg-surface-raised shadow-xl"
        >
          <p
            id={`${listId}-title`}
            className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-text-muted"
          >
            Basemap
          </p>
          <ul className="space-y-0.5 px-1 pb-1" role="group" aria-label="Basemap">
            {BASEMAP_OPTIONS.map(option => {
              const selected = basemap === option.id
              return (
                <li key={option.id}>
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={selected}
                    onClick={() => {
                      setBasemap(option.id)
                      setOpen(false)
                    }}
                    className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left transition-colors ${
                      selected ? 'bg-light-accent text-text' : 'text-text-muted hover:bg-surface hover:text-text'
                    }`}
                  >
                    <BasemapPreview option={option} selected={selected} />
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-medium leading-tight">{option.label}</span>
                      <span className="block truncate text-[10px] text-text-muted">{option.hint}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

export default BasemapTool
