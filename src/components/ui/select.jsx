import { ChevronDown } from 'lucide-react'
import { cn } from '@/utils/cn'

/**
 * Native select styled like shadcn/ui. Native selects keep full keyboard
 * support (type-ahead, arrows) which data-entry users rely on.
 *
 * options: [{ value, label, disabled }]
 */
export function Select({ className, options = [], placeholder, invalid, value, ...props }) {
  return (
    <div className={cn('relative', className)}>
      <select
        aria-invalid={invalid || undefined}
        value={value ?? ''}
        className={cn(
          'h-9 w-full appearance-none rounded-md border border-input bg-white pl-3 pr-8 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:border-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground',
          (value === '' || value === undefined || value === null) && 'text-muted-foreground',
          invalid && 'border-destructive',
        )}
        {...props}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled} className="text-foreground">
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  )
}
