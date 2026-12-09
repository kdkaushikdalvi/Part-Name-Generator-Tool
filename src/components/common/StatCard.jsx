import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export function StatCard({ label, value, icon: Icon, hint, tone = 'text-blue-700 bg-blue-50', loading, onClick }) {
  return (
    <Card className={onClick ? 'cursor-pointer transition-shadow hover:shadow-md' : ''} onClick={onClick}>
      <div className="flex items-start justify-between p-4">
        <div className="min-w-0">
          <div className="text-[12.5px] font-medium text-muted-foreground">{label}</div>
          {loading ? <Skeleton className="mt-2 h-7 w-14" /> : <div className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{value}</div>}
          {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
        </div>
        {Icon && (
          <div className={`flex size-9 items-center justify-center rounded-md ${tone}`}>
            <Icon className="size-4.5" />
          </div>
        )}
      </div>
    </Card>
  )
}
