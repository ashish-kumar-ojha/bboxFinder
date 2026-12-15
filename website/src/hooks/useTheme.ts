import { useCallback, useSyncExternalStore } from 'react'

import { applyTheme, readInitialTheme, type Theme } from '../lib/theme'

let currentTheme: Theme = readInitialTheme()

const listeners = new Set<() => void>()

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange)
  return () => listeners.delete(onStoreChange)
}

function getSnapshot() {
  return currentTheme
}

function setTheme(theme: Theme) {
  currentTheme = theme
  applyTheme(theme)
  listeners.forEach(l => l())
}

if (typeof document !== 'undefined') {
  applyTheme(currentTheme)
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, () => 'dark' as Theme)

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'light' ? 'dark' : 'light')
  }, [theme])

  return { theme, setTheme, toggleTheme }
}
