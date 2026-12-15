import { Moon, Sun } from 'lucide-react'

import AnimatedPinLogo from '../AnimatedPinLogo'
import { useTheme } from '../../hooks/useTheme'
import { useSidebarStore } from '../../store/useSidebarStore'

import SidebarNavItem from './SidebarNavItem'
import SidebarTooltip from './SidebarTooltip'
import { SIDEBAR_RAIL_WIDTH_PX } from './sidebarLayout'
import { primaryNav, secondaryNav, type SidebarNavEntry } from './sidebarNav'

const iconButtonClass =
  'group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-text-muted transition-colors hover:bg-surface hover:text-text'

const SidebarRail = () => {
  const section = useSidebarStore(s => s.section)
  const selectSection = useSidebarStore(s => s.selectSection)
  const { theme, toggleTheme } = useTheme()

  const onNav = (item: SidebarNavEntry) => {
    if (item.section) selectSection(item.section)
  }

  const renderNav = (items: SidebarNavEntry[], label: string) => (
    <nav aria-label={label} className="flex w-full flex-col items-center px-2">
      <ul className="flex w-full flex-col items-center gap-2">
        {items.map(item => (
          <SidebarNavItem key={item.key} item={item} collapsed active={item.section === section} onSelect={onNav} />
        ))}
      </ul>
    </nav>
  )

  return (
    <aside
      data-ui-element
      aria-label="Navigation"
      style={{ width: SIDEBAR_RAIL_WIDTH_PX }}
      className="geo-sidebar-rail pointer-events-auto fixed inset-y-0 left-0 z-40 flex h-dvh flex-col text-text"
    >
      <header className="flex h-16 shrink-0 items-center justify-center border-b border-border">
        <AnimatedPinLogo className="h-10 w-10" />
      </header>

      <div className="pt-5">{renderNav(primaryNav, 'Tools')}</div>

      <div className="mt-auto flex w-full flex-col gap-3 border-t border-border py-3">
        {renderNav(secondaryNav, 'Help and settings')}
        <button
          type="button"
          onClick={toggleTheme}
          className={`${iconButtonClass} mx-auto`}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {theme === 'dark' ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
          <SidebarTooltip label={theme === 'dark' ? 'Dark theme' : 'Light theme'} hint="Switch" />
        </button>
      </div>
    </aside>
  )
}

export default SidebarRail
