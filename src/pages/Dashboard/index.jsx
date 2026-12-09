import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BadgeCheck, CalendarPlus, CheckCircle2, Clock, FilePlus2, Layers, LayoutDashboard, Pencil, Plus, XCircle } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { EmptyState, TableSkeleton } from '@/components/common/States'
import { HorizontalBarChart } from '@/components/charts/HorizontalBarChart'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useParts } from '@/context/PartsContext'
import { useMasterData } from '@/context/MasterDataContext'
import { useAuth } from '@/context/AuthContext'
import { formatDate, isToday, relativeTime } from '@/utils/date'
import { HISTORY_ACTION_LABELS, PART_STATUS, PART_STATUS_LABELS } from '@/config/constants'

const STATUS_COLORS = { PENDING: 'var(--status-warning)', APPROVED: 'var(--status-good)', REJECTED: 'var(--status-critical)' }
const ACTIVITY_ICON = { CREATED: FilePlus2, APPROVED: CheckCircle2, REJECTED: XCircle, EDITED: Pencil, RESUBMITTED: Clock, BOC_CREATED: FilePlus2 }
const ACTIVITY_TONE = { APPROVED: 'bg-emerald-50 text-emerald-700', REJECTED: 'bg-red-50 text-red-700', CREATED: 'bg-blue-50 text-blue-700' }

export default function Dashboard() {
  const { parts, activity, loading } = useParts()
  const { materialTypes } = useMasterData()
  const { currentUser } = useAuth()
  const navigate = useNavigate()

  const stats = useMemo(() => {
    const count = (s) => parts.filter((p) => p.status === s).length
    return {
      total: parts.length,
      pending: count(PART_STATUS.PENDING),
      approved: count(PART_STATUS.APPROVED),
      rejected: count(PART_STATUS.REJECTED),
      today: parts.filter((p) => isToday(p.createdAt)).length,
    }
  }, [parts])

  const byMaterialType = useMemo(
    () =>
      materialTypes
        .map((m) => ({ id: m.id, label: `${m.name} (${m.code})`, value: parts.filter((p) => p.materialTypeId === m.id).length }))
        .sort((a, b) => b.value - a.value),
    [materialTypes, parts],
  )
  const byStatus = useMemo(
    () => Object.keys(PART_STATUS_LABELS).map((s) => ({ label: PART_STATUS_LABELS[s], value: stats[s.toLowerCase()], color: STATUS_COLORS[s], status: s })),
    [stats],
  )
  const recent = parts.slice(0, 8)
  const approvalActivity = activity.filter((a) => a.action !== 'DELETED').slice(0, 8)

  return (
    <div>
      <PageHeader
        icon={LayoutDashboard}
        title={`Welcome, ${currentUser?.name?.split(' ')[0] || 'User'}`}
        description="Overview of part generation and approval activity."
        actions={<Button asChild><Link to="/generator"><Plus /> Generate Part</Link></Button>}
      />

      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <StatCard label="Total Parts" value={stats.total} icon={Layers} loading={loading} onClick={() => navigate('/parts')} />
        <StatCard label="Pending Approval" value={stats.pending} icon={Clock} tone="bg-amber-50 text-amber-700" loading={loading} onClick={() => navigate('/approvals/pending')} />
        <StatCard label="Approved Parts" value={stats.approved} icon={BadgeCheck} tone="bg-emerald-50 text-emerald-700" loading={loading} onClick={() => navigate('/approvals/approved')} />
        <StatCard label="Rejected Parts" value={stats.rejected} icon={XCircle} tone="bg-red-50 text-red-700" loading={loading} />
        <StatCard label="Created Today" value={stats.today} icon={CalendarPlus} tone="bg-slate-100 text-slate-700" loading={loading} />
      </div>

      <div className="mb-4 grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader><CardTitle>Parts by Material Type</CardTitle></CardHeader>
          <CardContent className="pt-3">
            {loading ? <TableSkeleton rows={5} cols={1} /> : parts.length ? (
              <HorizontalBarChart data={byMaterialType} />
            ) : <EmptyState title="No parts yet" />}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Approval Status</CardTitle></CardHeader>
          <CardContent className="pt-3">
            {loading ? <TableSkeleton rows={3} cols={1} /> : parts.length ? (
              <>
                <HorizontalBarChart
                  data={byStatus}
                  onBarClick={(d) => d.status === 'PENDING' ? navigate('/approvals/pending') : d.status === 'APPROVED' ? navigate('/approvals/approved') : navigate('/parts')}
                />
                <div className="mt-2 flex flex-wrap gap-4 border-t pt-3 text-xs text-slate-600">
                  {byStatus.map((s) => (
                    <span key={s.label} className="flex items-center gap-1.5">
                      <span className="size-2.5 rounded-sm" style={{ background: s.color }} />
                      {s.label}: <span className="font-semibold tabular-nums text-slate-900">{stats.total ? Math.round((s.value / stats.total) * 100) : 0}%</span>
                    </span>
                  ))}
                </div>
              </>
            ) : <EmptyState title="No parts yet" />}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Recently Generated Parts</CardTitle>
            <Button variant="link" size="sm" asChild className="h-auto p-0"><Link to="/parts">View all</Link></Button>
          </CardHeader>
          {loading ? <TableSkeleton rows={5} cols={4} /> : !recent.length ? <EmptyState title="No parts yet" /> : (
            <ul className="divide-y">
              {recent.map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-5 py-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[13px] font-medium text-blue-800">{p.partCode}</span>
                      <span className="text-xs text-muted-foreground">{p.materialTypeName}</span>
                    </div>
                    <div className="truncate text-[13px] text-slate-700">{p.description}</div>
                  </div>
                  <div className="hidden text-right text-xs text-muted-foreground sm:block">{formatDate(p.createdAt)}</div>
                  <StatusBadge status={p.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <CardHeader><CardTitle>Recent Approval Activity</CardTitle></CardHeader>
          {loading ? <TableSkeleton rows={5} cols={2} /> : !approvalActivity.length ? <EmptyState title="No activity yet" /> : (
            <ul className="divide-y">
              {approvalActivity.map((a) => {
                const Icon = ACTIVITY_ICON[a.action] || Clock
                return (
                  <li key={a.id} className="flex items-start gap-3 px-5 py-2.5">
                    <span className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full ${ACTIVITY_TONE[a.action] || 'bg-slate-100 text-slate-600'}`}>
                      <Icon className="size-3.5" />
                    </span>
                    <div className="min-w-0 flex-1 text-[13px]">
                      <div>
                        <span className="font-mono font-medium">{a.partCode}</span>{' '}
                        <span className="text-slate-600">{HISTORY_ACTION_LABELS[a.action]?.toLowerCase()} by</span>{' '}
                        <span className="font-medium">{a.userName}</span>
                      </div>
                      {a.remarks && <div className="truncate text-xs text-muted-foreground">{a.remarks}</div>}
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">{relativeTime(a.timestamp)}</span>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
