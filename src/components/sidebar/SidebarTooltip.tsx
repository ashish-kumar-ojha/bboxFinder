interface SidebarTooltipProps {
  label: string
  hint?: string
}

/** Hover/focus label for icon-only controls. Parent needs `group relative`. */
const SidebarTooltip = ({ label, hint }: SidebarTooltipProps) => (
  <span
    role="tooltip"
    className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 flex -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-lg border border-border bg-sidebar px-2.5 py-1.5 text-xs font-medium text-text opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 [box-shadow:4px_4px_16px_color-mix(in_srgb,var(--color-bg)_45%,transparent)]"
  >
    {label}
    {hint && <span className="text-[10px] font-normal text-text-muted">{hint}</span>}
  </span>
)

export default SidebarTooltip
