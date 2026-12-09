import { cn } from '@/utils/cn'

export function Table({ className, wrapperClassName, ...props }) {
  return (
    <div className={cn('scroll-thin relative w-full overflow-x-auto', wrapperClassName)}>
      <table className={cn('w-full caption-bottom text-sm', className)} {...props} />
    </div>
  )
}
export function TableHeader({ className, ...props }) {
  return <thead className={cn('bg-slate-50 [&_tr]:border-b', className)} {...props} />
}
export function TableBody({ className, ...props }) {
  return <tbody className={cn('[&_tr:last-child]:border-0', className)} {...props} />
}
export function TableRow({ className, ...props }) {
  return <tr className={cn('border-b transition-colors hover:bg-slate-50/80 data-[state=selected]:bg-blue-50', className)} {...props} />
}
export function TableHead({ className, ...props }) {
  return (
    <th
      className={cn('h-9 px-3 text-left align-middle text-xs font-semibold uppercase tracking-wide text-slate-500 whitespace-nowrap', className)}
      {...props}
    />
  )
}
export function TableCell({ className, ...props }) {
  return <td className={cn('px-3 py-2 align-middle', className)} {...props} />
}
