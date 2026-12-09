import { useMemo, useState } from 'react'
import { BadgeCheck, Download, Eye, FileOutput, FilterX } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { Pagination } from '@/components/common/Pagination'
import { EmptyState, ErrorState, TableSkeleton } from '@/components/common/States'
import { usePartActions } from '@/components/common/PartActions'
import { BocDialog } from '@/components/common/BocDialog'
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
import { useSelection } from '@/hooks/useSelection'
import { filterParts, PART_CSV_COLUMNS } from '@/utils/partFilters'
import { downloadCsv } from '@/utils/csv'
import { toInputDate } from '@/utils/date'
import { PART_STATUS } from '@/config/constants'

const INITIAL = { text: '', materialTypeId: '', dateField: 'approvedAt', from: '', to: '', boc: '' }

export default function ApprovedParts() {
  const { parts, loading, error, refresh } = useParts()
  const master = useMasterData()
  const { settings } = useSettings()
  const [f, setF] = useState(INITIAL)
  const [bocOpen, setBocOpen] = useState(false)
  const sel = useSelection()
  const { open, dialogs, permissions } = usePartActions()

  const approved = useMemo(() => parts.filter((p) => p.status === PART_STATUS.APPROVED), [parts])
  const filtered = useMemo(() => filterParts(approved, f), [approved, f])
  const pg = usePagination(filtered, settings.pageSize || 10, JSON.stringify(f))
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e?.target ? e.target.value : e }))
  const selectedParts = approved.filter((p) => sel.selectedIds.has(p.id))

  return (
    <div>
      <PageHeader
        icon={BadgeCheck}
        title="Approved Parts"
        description="Released parts. Approved records are locked against modification."
        actions={
          <>
            <Button variant="outline" disabled={!filtered.length} onClick={() => downloadCsv(`approved-parts-${toInputDate()}.csv`, filtered, PART_CSV_COLUMNS(master))}>
              <Download /> Export
            </Button>
            {permissions.canCreateBoc && (
              <Button disabled={!selectedParts.length} onClick={() => setBocOpen(true)}>
                <FileOutput /> Create BOC{selectedParts.length ? ` (${selectedParts.length})` : ''}
              </Button>
            )}
          </>
        }
      />
      <Card>
        <div className="grid grid-cols-1 gap-3 border-b p-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="flex flex-col gap-1.5 lg:col-span-2">
            <Label>Search</Label>
            <SearchInput value={f.text} onChange={set('text')} placeholder="Part code or description…" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Material Type</Label>
            <Select value={f.materialTypeId} onChange={set('materialTypeId')} placeholder="All material types"
              options={master.materialTypes.map((m) => ({ value: String(m.id), label: `${m.code} – ${m.name}` }))} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>BOC</Label>
            <Select value={f.boc} onChange={set('boc')} placeholder="All" options={[{ value: 'NOT_CREATED', label: 'BOC not created' }, { value: 'CREATED', label: 'BOC created' }]} />
          </div>
          <div className="flex flex-col gap-1.5 lg:col-span-2">
            <Label>Date</Label>
            <div className="flex items-center gap-1">
              <Select value={f.dateField} onChange={set('dateField')} className="w-36 shrink-0"
                options={[{ value: 'approvedAt', label: 'Approved on' }, { value: 'createdAt', label: 'Created on' }]} />
              <Input type="date" value={f.from} max={f.to || undefined} onChange={set('from')} className="px-2" aria-label="From date" />
              <Input type="date" value={f.to} min={f.from || undefined} onChange={set('to')} className="px-2" aria-label="To date" />
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between px-4 py-2 text-[13px] text-muted-foreground">
          <span>{filtered.length} approved part(s){selectedParts.length ? ` · ${selectedParts.length} selected` : ''}</span>
          <div className="flex gap-1">
            {selectedParts.length > 0 && <Button variant="ghost" size="sm" onClick={sel.clear}>Clear selection</Button>}
            {JSON.stringify(f) !== JSON.stringify(INITIAL) && <Button variant="ghost" size="sm" onClick={() => setF(INITIAL)}><FilterX /> Clear filters</Button>}
          </div>
        </div>
        {loading ? (
          <TableSkeleton cols={8} />
        ) : error ? (
          <ErrorState message={error} onRetry={refresh} />
        ) : !filtered.length ? (
          <EmptyState title={approved.length ? 'No approved parts match the filters' : 'No approved parts yet'} />
        ) : (
          <>
            <PartsTable
              parts={pg.pageItems}
              offset={pg.offset}
              columns={['serial', 'partCode', 'materialType', 'description', 'uom', 'group', 'subGroup', 'approvedAt', 'boc', 'actions']}
              onOpen={open.view}
              selectedIds={permissions.canCreateBoc ? sel.selectedIds : undefined}
              onToggleSelect={sel.toggle}
              onToggleAll={sel.toggleAll}
              renderActions={(p) => <Button variant="ghost" size="icon" title="View details" onClick={() => open.view(p)}><Eye /></Button>}
            />
            <Pagination {...pg} onPageChange={pg.setPage} onPageSizeChange={pg.setPageSize} />
          </>
        )}
      </Card>
      <BocDialog open={bocOpen} onOpenChange={setBocOpen} parts={selectedParts} onDone={sel.clear} />
      {dialogs}
    </div>
  )
}
