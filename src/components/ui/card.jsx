import { cn } from '@/utils/cn'

export function Card({ className, ...props }) {
  return <div className={cn('rounded-lg border bg-card text-card-foreground shadow-xs', className)} {...props} />
}
export function CardHeader({ className, ...props }) {
  return <div className={cn('flex flex-col gap-1 border-b px-5 py-3.5', className)} {...props} />
}
export function CardTitle({ className, ...props }) {
  return <h3 className={cn('text-[15px] font-semibold leading-tight text-slate-900', className)} {...props} />
}
export function CardDescription({ className, ...props }) {
  return <p className={cn('text-xs text-muted-foreground', className)} {...props} />
}
export function CardContent({ className, ...props }) {
  return <div className={cn('p-5', className)} {...props} />
}
export function CardFooter({ className, ...props }) {
  return <div className={cn('flex items-center gap-2 border-t px-5 py-3', className)} {...props} />
}
