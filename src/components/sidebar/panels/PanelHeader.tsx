import type { ReactNode } from 'react'

interface PanelHeaderProps {
  title: string
  count?: number
  action?: ReactNode
}

const PanelHeader = ({ title, count, action }: PanelHeaderProps) => (
  <div className="mb-3 flex items-center justify-between gap-2">
    <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-muted">
      {title}
      {count !== undefined && count > 0 && (
        <span className="rounded-full bg-surface-raised px-1.5 py-0.5 text-[10px] text-text">{count}</span>
      )}
    </h2>
    {action}
  </div>
)

export default PanelHeader
