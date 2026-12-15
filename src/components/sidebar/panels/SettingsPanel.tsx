import { Moon, Sun } from 'lucide-react'

import { useTheme } from '../../../hooks/useTheme'
import { BASEMAP_OPTIONS } from '../../../map/basemap'
import { useBasemapStore } from '../../../store/useBasemapStore'

import PanelHeader from './PanelHeader'

const SettingsPanel = () => {
  const { theme, setTheme } = useTheme()
  const id = useBasemapStore(s => s.basemap)
  const current = BASEMAP_OPTIONS.find(option => option.id === id)
  return (
    <section>
      <PanelHeader title="Interface theme" />
      <div className="grid grid-cols-2 gap-2">
        {(['light', 'dark'] as const).map(mode => {
          const Icon = mode === 'light' ? Sun : Moon
          return (
            <button
              key={mode}
              type="button"
              aria-pressed={mode === theme}
              onClick={() => setTheme(mode)}
              className="flex items-center justify-center gap-2 rounded-lg border border-border bg-surface py-3 text-sm capitalize aria-pressed:border-primary aria-pressed:bg-light-accent aria-pressed:text-accent"
            >
              <Icon size={16} />
              {mode}
            </button>
          )
        })}
      </div>
      <div className="mt-6 border-t border-border pt-5">
        <PanelHeader title="Basemap" />
        <p className="text-sm font-medium">{current?.hint}</p>
        <p className="mt-2 text-xs leading-5 text-text-muted">
          Use Layers in the upper right to change the map independently of the interface theme.
        </p>
      </div>
    </section>
  )
}

export default SettingsPanel
