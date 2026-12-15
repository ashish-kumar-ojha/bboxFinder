import type { LucideIcon } from 'lucide-react'

type IconTileProps = {
  icon: LucideIcon
  size?: 'md' | 'lg'
  className?: string
}

const boxClass = {
  md: 'size-12 rounded-2xl',
  lg: 'size-14 rounded-2xl',
} as const

const iconPx = {
  md: 22,
  lg: 26,
} as const

const IconTile = ({ icon: Icon, size = 'md', className = '' }: IconTileProps) => (
  <div className={`icon-tile ${boxClass[size]} ${className}`}>
    <Icon size={iconPx[size]} strokeWidth={2} aria-hidden />
  </div>
)

export default IconTile
