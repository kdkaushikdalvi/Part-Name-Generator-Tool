import { useMemo, useState } from 'react'
import { CheckCircle2, Clock, Eye, ShieldAlert, XCircle } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { Pagination } from '@/components/common/Pagination'
import { EmptyState, ErrorState, TableSkeleton } from '@/components/common/States'
import { usePartActions } from '@/components/common/PartActions'
import { Kbd } from '@/components/common/KeyHint'
import { PartsTable } from '@/components/tables/PartsTable'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { useParts } from '@/context/PartsContext'
import { useMasterData } from '@/context/MasterDataContext'
import { useSettings } from '@/context/SettingsContext'
import { usePagination } from '@/hooks/usePagination'
import { useHotkey } from '@/hooks/useHotkey'
import { useRowNavigation } from '@/hooks/useRowNavigation'
import { useSelection } from '@/hooks/useSelection'
import { filterParts } from '@/utils/partFilters'
import { PART_STATUS } from '@/config/constants'

export default function PendingApprovals() {
  const { parts, loading, error, refresh } = useParts()
  const master = useMasterData()
  const { settings } = useSettings()
  const [text, setText] = useState('')
  const [materialTypeId, setMaterialTypeId] = useState('')
  const [activeId, setActiveId] = useState(null)
  const sel = useSelection()
  const { open, dialogs, permissions, quickApprove } = usePartActions({ onChanged: () => sel.clear() })

  const pending = useMemo(() => parts.filter((p) => p.status === PART_STATUS.PENDING), [parts])
  const filtered = useMemo(() => filterParts(pending, { text, materialTypeId }), [pending, text, materialTypeId])
  const pg = usePagination(filtered, settings.pageSize || 10, `${text}|${materialTypeId}`)
  useRowNavigation(pg.pageItems, activeId, setActiveId)

  const activePart = pending.find((p) => String(p.id) === String(activeId))
  useHotkey('F10', () => quickApprove(activePart))
  useHotkey('Enter', () => activePart && open.view(activePart), { enabled: !!activePart })

  const selectedParts = pending.filter((p) => sel.selectedIds.has(p.id) && permissions.canApprove(p))

  return (
    <div>
      <PageHeader
        icon={Clock}
        title="Pending Approvals"
        description="Review newly generated parts. Approved parts become available for BOC creation."
        actions={
          permissions.isApprover && (
            <>
              <Button variant="outline" className="text-red-700" disabled={!selectedParts.length} onClick={() => open.reject(selectedParts)}>
                <XCircle /> Reject{selectedParts.length ? ` (${selectedParts.length})` : ''}
              </Button>
              <Button variant="success" disabled={!selectedParts.length} onClick={() => open.approve(selectedParts)}>
                <CheckCircle2 /> Approve{selectedParts.length ? ` (${selectedParts.length})` : ''}
              </Button>
            </>
          )
        }
      />

      {!permissions.isApprover && (
        <div className="mb-4 flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900">
          <ShieldAlert className="size-4" /> You can view pending parts, but only Approvers and Administrators can approve or reject them.
        </div>
      )}

      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b p-4">
          <SearchInput value={text} onChange={setText} placeholder="Search part code or description…" className="w-full sm:w-80" />
          <Select value={materialTypeId} onChange={(e) => setMaterialTypeId(e.target.value)} placeholder="All material types" className="w-full sm:w-56"
            options={master.materialTypes.map((m) => ({ value: String(m.id), label: `${m.code} – ${m.name}` }))} />
          <div className="ml-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span>Click a row to select it, then</span>
            <span className="flex items-center gap-1"><Kbd>F10</Kbd> approve</span>
            <span className="flex items-center gap-1"><Kbd>Enter</Kbd> details</span>
            <span className="flex items-center gap-1"><Kbd>↑</Kbd><Kbd>↓</Kbd> move</span>
          </div>
        </div>

        {loading ? (
          <TableSkeleton cols={7} />
        ) : error ? (
          <ErrorState message={error} onRetry={refresh} />
        ) : !filtered.length ? (
          <EmptyState icon={CheckCircle2} title={pending.length ? 'No pending parts match the search' : 'Nothing awaiting approval'} description={pending.length ? 'Clear the search to see all pending parts.' : 'New parts appear here after they are saved in the Part Name Generator.'} />
        ) : (
          <>
            <PartsTable
              parts={pg.pageItems}
              offset={pg.offset}
              columns={['serial', 'partCode', 'materialType', 'description', 'uom', 'group', 'createdAt', 'createdBy', 'actions']}
              activeId={activeId}
              onActivate={(p) => setActiveId(p.id)}
              onOpen={open.view}
              selectedIds={permissions.isApprover ? sel.selectedIds : undefined}
              onToggleSelect={sel.toggle}
              onToggleAll={sel.toggleAll}
              isSelectable={permissions.canApprove}
              renderActions={(p) => (
                <>
                  <Button variant="ghost" size="icon" title="View details" onClick={() => open.view(p)}><Eye /></Button>
                  {permissions.canApprove(p) && (
                    <>
                      <Button variant="ghost" size="icon" title="Reject" className="text-red-600 hover:bg-red-50" onClick={() => open.reject(p)}><XCircle /></Button>
                      <Button variant="ghost" size="icon" title="Approve" className="text-emerald-700 hover:bg-emerald-50" onClick={() => open.approve(p)}><CheckCircle2 /></Button>
                    </>
                  )}
                </>
              )}
            />
            <Pagination {...pg} onPageChange={pg.setPage} onPageSizeChange={pg.setPageSize} />
          </>
        )}
      </Card>
      {dialogs}
    </div>
  )
}
