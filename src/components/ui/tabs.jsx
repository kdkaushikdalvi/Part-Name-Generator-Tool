import { cn } from '@/utils/cn'

/** Simple controlled tabs: tabs = [{ value, label, icon }] */
export function Tabs({ tabs, value, onValueChange, className }) {
  return (
    <div role="tablist" className={cn('flex gap-1 border-b', className)}>
      {tabs.map((t) => {
        const Icon = t.icon
        const active = t.value === value
        return (
          <button
            key={t.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onValueChange(t.value)}
            className={cn(
              '-mb-px flex cursor-pointer items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-medium transition-colors',
              active ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
          >
            {Icon && <Icon className="size-4" />}
            {t.label}
          </button>
        )
      })}
    </div>
  )
}
