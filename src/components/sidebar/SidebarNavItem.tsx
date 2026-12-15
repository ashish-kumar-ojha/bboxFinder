import SidebarTooltip from './SidebarTooltip'
import type { SidebarNavEntry } from './sidebarNav'

interface SidebarNavItemProps {
  item: SidebarNavEntry
  active: boolean
  collapsed: boolean
  onSelect: (item: SidebarNavEntry) => void
}

const SidebarNavItem = ({ item, active, collapsed, onSelect }: SidebarNavItemProps) => {
  const { icon: Icon, label, badge, soon } = item

  return (
    <li className="relative w-full">
      <button
        type="button"
        onClick={() => {
          if (!soon) onSelect(item)
        }}
        aria-current={active ? 'page' : undefined}
        aria-disabled={soon || undefined}
        aria-label={collapsed ? label : undefined}
        className={`group relative flex h-10 w-full items-center rounded-xl text-sm ${
          collapsed ? 'justify-center' : 'gap-3 px-3'
        } ${active ? 'font-medium text-text' : soon ? 'cursor-default text-text-muted/60' : 'text-text-muted'}`}
      >
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
            active ? 'bg-primary text-white' : ''
          }`}
        >
          <Icon className="h-5 w-5" />
        </span>

        {!collapsed && (
          <>
            <span className="flex-1 truncate text-left">{label}</span>
            {badge !== undefined && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-semibold text-white">
                {badge}
              </span>
            )}
            {soon && (
              <span className="rounded-full border border-secondary/30 bg-secondary/10 px-2 py-0.5 text-[10px] font-medium text-secondary">
                Soon
              </span>
            )}
          </>
        )}

        {collapsed && badge !== undefined && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-semibold text-white">
            {badge}
          </span>
        )}

        {collapsed && !active && <SidebarTooltip label={label} hint={soon ? 'Soon' : undefined} />}
      </button>
    </li>
  )
}

export default SidebarNavItem
