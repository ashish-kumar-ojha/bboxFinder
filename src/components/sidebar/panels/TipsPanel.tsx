import PanelHeader from './PanelHeader'

const SHORTCUTS: { keys: string; label: string }[] = [
  { keys: 'R', label: 'Rectangle tool' },
  { keys: 'O', label: 'Circle tool' },
  { keys: 'P', label: 'Polygon tool' },
  { keys: 'C', label: 'Copy selected format' },
  { keys: 'Del', label: 'Delete selected shape' },
  { keys: 'Esc', label: 'Exit active tool' },
  { keys: '[', label: 'Show / hide content panel' },
]

const TipsPanel = () => (
  <div className="space-y-5">
    <section>
      <PanelHeader title="Tips" />
      <ul className="space-y-2 text-sm text-text-muted">
        <li>Choose Bounds for a rectangular extent or Actual shape for the drawn outline.</li>
        <li>Right-click a drawing to copy or export its bounds or actual shape. Remove deletes only that drawing.</li>
        <li>Select a drawing in My areas. Choose Edit on map to drag vertices or resize.</li>
      </ul>
    </section>

    <section>
      <PanelHeader title="Keyboard shortcuts" />
      <ul className="divide-y divide-border rounded-lg border border-border bg-surface-raised">
        {SHORTCUTS.map(({ keys, label }) => (
          <li key={keys} className="flex items-center justify-between px-3 py-2 text-sm">
            <span className="text-text-muted">{label}</span>
            <kbd className="min-w-7 rounded-md border border-border bg-bg px-1.5 py-0.5 text-center text-[11px] text-text">
              {keys}
            </kbd>
          </li>
        ))}
      </ul>
    </section>
    <section>
      <PanelHeader title="Feedback" />
      <a className="text-sm text-accent underline" href="/contact/" target="_blank" rel="noopener">
        Contact GeoDock (opens in a new tab)
      </a>
    </section>
  </div>
)

export default TipsPanel
