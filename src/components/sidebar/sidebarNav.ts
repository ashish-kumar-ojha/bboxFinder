import { ArrowRightLeft, BookOpen, LayoutDashboard, Layers, Settings, type LucideIcon } from 'lucide-react'

import type { SidebarSection } from '../../store/useSidebarStore'

export interface SidebarNavEntry {
  key: string
  label: string
  icon: LucideIcon
  /** Section opened by this entry. */
  section?: SidebarSection
  badge?: number
  soon?: boolean
}

export const primaryNav: SidebarNavEntry[] = [
  { key: 'bbox', label: 'BBox', icon: LayoutDashboard, section: 'draw' },
  { key: 'convert', label: 'Convert', icon: ArrowRightLeft, section: 'convert' },
  { key: 'layers', label: 'Layers', icon: Layers, section: 'layers' },
]

export const SECTION_TITLES: Record<SidebarSection, { title: string; description?: string }> = {
  draw: { title: 'Bounding box', description: 'Draw, measure and share study areas.' },
  convert: { title: 'Convert files', description: 'Change formats locally in your browser.' },
  layers: { title: 'Layers', description: 'Inspect and manage files in this browser tab.' },
  tips: { title: 'Tips & shortcuts', description: 'How to get the most out of GeoDock' },
  settings: { title: 'Settings', description: 'Appearance and data sources' },
}

export const secondaryNav: SidebarNavEntry[] = [
  { key: 'tips', label: 'Tips & shortcuts', icon: BookOpen, section: 'tips' },
  { key: 'settings', label: 'Settings', icon: Settings, section: 'settings' },
]
