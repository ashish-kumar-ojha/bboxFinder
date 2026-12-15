import { useThemeStore, type Theme } from '../store/useThemeStore'

export type { Theme }

/** Shared dark/light theme — backed by Zustand so every consumer stays in sync. */
export const useTheme = () => {
  const theme = useThemeStore(s => s.theme)
  const setTheme = useThemeStore(s => s.setTheme)
  const toggleTheme = useThemeStore(s => s.toggleTheme)
  return { theme, setTheme, toggleTheme }
}
