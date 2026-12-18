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
  { id: 'rectangle', label: 'Rectangle', icon: Square, hint: 'Choose two opposite corners', shortcut: 'R' },
  {
    id: 'polygon',
    label: 'Polygon',
    icon: Hexagon,
    hint: 'Add vertices, then select the first one to finish',
    shortcut: 'P',
  },
  { id: 'circle', label: 'Circle', icon: Circle, hint: 'Choose the center, then the edge', shortcut: 'O' },
]

export function areaName(shape: { mode: string; name?: string }, i: number) {
  return shape.name || shape.mode.charAt(0).toUpperCase() + shape.mode.slice(1) + ' ' + (i + 1)
}
