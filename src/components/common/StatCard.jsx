import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export function StatCard({ label, value, icon: Icon, hint, tone = 'text-blue-700 bg-blue-50', loading, onClick }) {
  return (
    <Card className={onClick ? 'group cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_10px_30px_rgba(37,99,235,0.10)]' : 'transition-shadow'} onClick={onClick}>
      <div className="flex items-start justify-between p-4.5">
        <div className="min-w-0">
          <div className="text-[12.5px] font-medium text-slate-500">{label}</div>
          {loading ? <Skeleton className="mt-2 h-7 w-14" /> : <div className="mt-1.5 text-[28px] font-semibold leading-none tracking-tight tabular-nums text-slate-950">{value}</div>}
          {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
        </div>
        {Icon && (
          <div className={`flex size-10 items-center justify-center rounded-xl ring-1 ring-inset ring-black/[0.03] transition-transform duration-200 group-hover:scale-105 ${tone}`}>
            <Icon className="size-5" />
          </div>
        )}
      </div>
    </Card>
  )
}
