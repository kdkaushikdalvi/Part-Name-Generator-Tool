import { cn } from '@/utils/cn'

export function Label({ className, required, children, ...props }) {
  return (
    <label className={cn('text-[13px] font-medium text-slate-700 leading-none', className)} {...props}>
      {children}
      {required && <span className="ml-0.5 text-destructive">*</span>}
    </label>
  )
}
