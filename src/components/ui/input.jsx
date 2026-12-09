import { cn } from '@/utils/cn'

export function Input({ className, type = 'text', invalid, ...props }) {
  return (
    <input
      type={type}
      aria-invalid={invalid || undefined}
      className={cn(
        'flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:border-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground read-only:bg-slate-50',
        invalid && 'border-destructive focus-visible:ring-destructive/30',
        className,
      )}
      {...props}
    />
  )
}
