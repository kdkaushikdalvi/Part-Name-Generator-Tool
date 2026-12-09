import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ClipboardList, Download, Eye, Pencil, Plus, Trash2, FilterX } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { Pagination } from '@/components/common/Pagination'
import { EmptyState, ErrorState, TableSkeleton } from '@/components/common/States'
import { usePartActions } from '@/components/common/PartActions'
import { PartsTable } from '@/components/tables/PartsTable'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useParts } from '@/context/PartsContext'
import { useMasterData } from '@/context/MasterDataContext'
import { useSettings } from '@/context/SettingsContext'
import { usePagination } from '@/hooks/usePagination'
import { useDebounce } from '@/hooks/useDebounce'
import { filterParts, PART_CSV_COLUMNS } from '@/utils/partFilters'
import { downloadCsv } from '@/utils/csv'
import { toInputDate } from '@/utils/date'
import { PART_STATUS_LABELS } from '@/config/constants'

const INITIAL = { partCode: '', description: '', materialTypeId: '', status: '', from: '', to: '' }

export default function PartMasterList() {
  const { parts, loading, error, refresh } = useParts()
  const master = useMasterData()
  const { settings } = useSettings()
  const navigate = useNavigate()
  const [f, setF] = useState(INITIAL)
  const debCode = useDebounce(f.partCode)
  const debDesc = useDebounce(f.description)
  const { open, dialogs, permissions } = usePartActions()

  const filtered = useMemo(
    () => filterParts(parts, { ...f, partCode: debCode, description: debDesc }),
    [parts, f, debCode, debDesc],
  )
  const pg = usePagination(filtered, settings.pageSize || 10, JSON.stringify(f))
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v?.target ? v.target.value : v }))
  const hasFilters = JSON.stringify(f) !== JSON.stringify(INITIAL)

  return (
    <div>
      <PageHeader
        icon={ClipboardList}
        title="Part Master List"
        description="All generated parts with their classification and approval status."
        actions={
          <>
            <Button variant="outline" disabled={!filtered.length} onClick={() => downloadCsv(`parts-${toInputDate()}.csv`, filtered, PART_CSV_COLUMNS(master))}>
              <Download /> Export
            </Button>
            <Button asChild><Link to="/generator"><Plus /> New Part</Link></Button>
          </>
        }
      />

      <Card>
        <div className="grid grid-cols-1 gap-3 border-b p-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="flex flex-col gap-1.5">
            <Label>Part Code</Label>
            <SearchInput value={f.partCode} onChange={set('partCode')} placeholder="e.g. YCEL-0001" />
          </div>
          <div className="flex flex-col gap-1.5 lg:col-span-2">
            <Label>Description</Label>
            <SearchInput value={f.description} onChange={set('description')} placeholder="Search description…" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Material Type</Label>
            <Select value={f.materialTypeId} onChange={set('materialTypeId')} placeholder="All material types"
              options={master.materialTypes.map((m) => ({ value: String(m.id), label: `${m.code} – ${m.name}` }))} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Approval Status</Label>
            <Select value={f.status} onChange={set('status')} placeholder="All statuses"
              options={Object.entries(PART_STATUS_LABELS).map(([value, label]) => ({ value, label }))} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Created Between</Label>
            <div className="flex items-center gap-1">
              <Input type="date" value={f.from} max={f.to || undefined} onChange={set('from')} className="px-2" aria-label="From date" />
              <Input type="date" value={f.to} min={f.from || undefined} onChange={set('to')} className="px-2" aria-label="To date" />
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between px-4 py-2 text-[13px] text-muted-foreground">
          <span>{filtered.length} of {parts.length} parts</span>
          {hasFilters && <Button variant="ghost" size="sm" onClick={() => setF(INITIAL)}><FilterX /> Clear filters</Button>}
        </div>

        {loading ? (
          <TableSkeleton cols={8} />
        ) : error ? (
          <ErrorState message={error} onRetry={refresh} />
        ) : !filtered.length ? (
          <EmptyState
            title={parts.length ? 'No parts match the filters' : 'No parts created yet'}
            description={parts.length ? 'Change or clear the filters to see more parts.' : 'Use the Part Name Generator to create the first part.'}
            action={!parts.length && <Button asChild><Link to="/generator"><Plus /> New Part</Link></Button>}
          />
        ) : (
          <>
            <PartsTable
              parts={pg.pageItems}
              offset={pg.offset}
              onOpen={open.view}
              renderActions={(p) => (
                <>
                  <Button variant="ghost" size="icon" title="View details" onClick={() => open.view(p)}><Eye /></Button>
                  <Button variant="ghost" size="icon" title={permissions.canEdit(p) ? 'Edit' : 'Editing not permitted'} disabled={!permissions.canEdit(p)} onClick={() => navigate(`/parts/${p.id}/edit`)}><Pencil /></Button>
                  <Button variant="ghost" size="icon" title={permissions.canDelete(p) ? 'Delete' : 'Deletion not permitted'} disabled={!permissions.canDelete(p)} className="text-red-600 hover:bg-red-50" onClick={() => open.remove(p)}><Trash2 /></Button>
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
