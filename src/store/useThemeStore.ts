import { create } from 'zustand'

export type Theme = 'light' | 'dark'

function readInitialTheme(): Theme {
  try {
    const saved = (localStorage.getItem('geoenvelope-theme') || localStorage.getItem('boundr-theme')) as Theme | null
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // ignore
  }

  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: light)').matches) {
    return 'light'
  }
  return 'dark'
}

export const THEME_CHANGE_EVENT = 'geoenvelope-theme'

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme)
  try {
    localStorage.setItem('geoenvelope-theme', theme)
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent<Theme>(THEME_CHANGE_EVENT, { detail: theme }))
}

interface ThemeState {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
}

export const useThemeStore = create<ThemeState>(set => ({
  theme: readInitialTheme(),
  setTheme: theme => {
    applyTheme(theme)
    set({ theme })
  },
  toggleTheme: () =>
    set(state => {
      const theme: Theme = state.theme === 'light' ? 'dark' : 'light'
      applyTheme(theme)
      return { theme }
    }),
}))

// Apply once on module load so first paint matches preference.
if (typeof document !== 'undefined') {
  applyTheme(useThemeStore.getState().theme)
}
