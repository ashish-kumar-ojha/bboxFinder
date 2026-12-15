import type { ReactNode } from 'react'

interface ToolButtonProps {
  active?: boolean
  label: string
  title?: string
  pressed?: boolean
  expanded?: boolean
  onClick: () => void
  children: ReactNode
}

/** Icon button inside the grouped MapTools stack. */
const ToolButton = ({ active, label, title, pressed, expanded, onClick, children }: ToolButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    aria-pressed={pressed}
    aria-expanded={expanded}
    aria-haspopup={expanded === undefined ? undefined : 'menu'}
    title={title ?? label}
    className={`flex h-9 w-9 rounded-lg items-center justify-center transition-colors ${
      active ? 'bg-primary text-white' : 'text-text hover:bg-light-accent hover:text-accent'
    }`}
  >
    {children}
  </button>
)

export default ToolButton
