import { Circle, Hexagon, Square, type LucideIcon } from 'lucide-react'

import type { DrawToolId } from '../../store/useAppStore'

export interface DrawToolConfig {
  id: Exclude<DrawToolId, null>
  label: string
  icon: LucideIcon
  hint: string
  shortcut: string
}

export const DRAW_TOOLS: DrawToolConfig[] = [
  { id: 'rectangle', label: 'Rectangle', icon: Square, hint: 'Click two corners', shortcut: 'R' },
  { id: 'circle', label: 'Circle', icon: Circle, hint: 'Click the center, then the edge', shortcut: 'O' },
  { id: 'polygon', label: 'Polygon', icon: Hexagon, hint: 'Click vertices · double-click to finish', shortcut: 'P' },
]
