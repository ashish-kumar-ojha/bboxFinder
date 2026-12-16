import { create } from 'zustand'

export type SidebarSection = 'draw' | 'convert' | 'layers' | 'tips' | 'settings'

const CONTENT_OPEN_KEY = 'geoenvelope-content-open'
const LEGACY_COLLAPSED_KEY = 'geoenvelope-sidebar-collapsed'

function readInitialContentOpen() {
  if (typeof location !== 'undefined' && location.hash.startsWith('#study=')) return true
  try {
    const saved = localStorage.getItem(CONTENT_OPEN_KEY)
    if (saved !== null) return saved === '1'
    const legacy = localStorage.getItem(LEGACY_COLLAPSED_KEY)
    if (legacy !== null) return legacy !== '1'
  } catch {
    // ignore
  }
  return typeof window !== 'undefined' && window.innerWidth >= 768
}

function persistContentOpen(open: boolean) {
  try {
    localStorage.setItem(CONTENT_OPEN_KEY, open ? '1' : '0')
  } catch {
    // ignore
  }
}

interface SidebarState {
  contentOpen: boolean
  section: SidebarSection
  setContentOpen: (open: boolean) => void
  toggleContent: () => void
  setSection: (section: SidebarSection) => void
  /** Open the content panel and switch to this section. */
  selectSection: (section: SidebarSection) => void
}

export const useSidebarStore = create<SidebarState>(set => ({
  contentOpen: readInitialContentOpen(),
  section: 'draw',
  setContentOpen: open => {
    persistContentOpen(open)
    set({ contentOpen: open })
  },
  toggleContent: () =>
    set(state => {
      const contentOpen = !state.contentOpen
      persistContentOpen(contentOpen)
      return { contentOpen }
    }),
  setSection: section => set({ section }),
  selectSection: section => {
    persistContentOpen(true)
    set({ section, contentOpen: true })
  },
}))
