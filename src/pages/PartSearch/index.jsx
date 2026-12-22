import { useMemo, useState } from 'react'
import { Eye, FileOutput, RotateCcw, ScanSearch, Search } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { Pagination } from '@/components/common/Pagination'
import { EmptyState, TableSkeleton } from '@/components/common/States'
import { usePartActions } from '@/components/common/PartActions'
import { BocDialog } from '@/components/common/BocDialog'
import { Kbd } from '@/components/common/KeyHint'
import { PartsTable } from '@/components/tables/PartsTable'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup } from '@/components/ui/radio-group'
import { FormField } from '@/components/common/FormField'
import { useParts } from '@/context/PartsContext'
import { useMasterData } from '@/context/MasterDataContext'
import { useSettings } from '@/context/SettingsContext'
import { usePagination } from '@/hooks/usePagination'
import { useSelection } from '@/hooks/useSelection'
import { useHotkey } from '@/hooks/useHotkey'
import { useRowNavigation } from '@/hooks/useRowNavigation'
import { filterParts } from '@/utils/partFilters'
import { toInputDate } from '@/utils/date'
import { PART_STATUS } from '@/config/constants'

const today = () => toInputDate()
const INITIAL = { materialTypeId: '', partCode: '', description: '', filterOnDate: false, from: today(), to: today(), status: 'ALL' }

export default function PartSearch() {
  const { parts, loading, refresh } = useParts()
  const master = useMasterData()
  const { settings } = useSettings()
  const [form, setForm] = useState(INITIAL)
  const [criteria, setCriteria] = useState(null) // applied on Search
  const [activeId, setActiveId] = useState(null)
  const [bocOpen, setBocOpen] = useState(false)
  const sel = useSelection()
  const { open, dialogs, permissions, quickApprove } = usePartActions()

  const results = useMemo(() => {
    if (!criteria) return []
    return filterParts(parts, {
      materialTypeId: criteria.materialTypeId,
      partCode: criteria.partCode,
      description: criteria.description,
      status: criteria.status,
      from: criteria.filterOnDate ? criteria.from : '',
      to: criteria.filterOnDate ? criteria.to : '',
    })
  }, [parts, criteria])

  const pg = usePagination(results, settings.pageSize || 10, JSON.stringify(criteria))
  useRowNavigation(pg.pageItems, activeId, setActiveId)
  const activePart = results.find((p) => String(p.id) === String(activeId))
  useHotkey('F10', () => quickApprove(activePart), { enabled: !!criteria })

  const set = (k) => (e) => setForm((s) => ({ ...s, [k]: e?.target ? e.target.value : e }))
  const search = (e) => {
    e?.preventDefault()
    sel.clear()
    setActiveId(null)
    refresh()
    setCriteria({ ...form })
  }
  const reset = () => {
    setForm({ ...INITIAL, from: today(), to: today() })
    setCriteria(null)
    sel.clear()
  }
  const selectedApproved = results.filter((p) => sel.selectedIds.has(p.id) && p.status === PART_STATUS.APPROVED)

  return (
    <div>
      <PageHeader icon={ScanSearch} title="Part Code Search" description="Find parts by material type, code, description, date and approval status." />

      <Card className="mb-4">
        <CardHeader><CardTitle>Search Criteria</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={search} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <FormField label="Material Type" htmlFor="s-mt">
                <Select id="s-mt" value={form.materialTypeId} onChange={set('materialTypeId')} placeholder="All material types"
                  options={master.materialTypes.map((m) => ({ value: String(m.id), label: `${m.name} (${m.codeRule?.prefix || m.code})` }))} />
              </FormField>
              <FormField label="Part Code" htmlFor="s-code">
                <Input id="s-code" value={form.partCode} onChange={set('partCode')} placeholder="Full or partial code" className="font-mono" />
              </FormField>
              <FormField label="Description" htmlFor="s-desc">
                <Input id="s-desc" value={form.description} onChange={set('description')} placeholder="Words in the description" />
              </FormField>
            </div>
            <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
              <label className="flex h-9 cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                <Checkbox checked={form.filterOnDate} onCheckedChange={(v) => setForm((s) => ({ ...s, filterOnDate: v }))} />
                Filter on Date
              </label>
              <FormField label="From Date" htmlFor="s-from">
                <Input id="s-from" type="date" value={form.from} max={form.to || undefined} disabled={!form.filterOnDate} onChange={set('from')} className="w-40" />
              </FormField>
              <FormField label="To Date" htmlFor="s-to">
                <Input id="s-to" type="date" value={form.to} min={form.from || undefined} disabled={!form.filterOnDate} onChange={set('to')} className="w-40" />
              </FormField>
              <div className="flex h-9 items-center rounded-md border px-3">
                <RadioGroup
                  name="status"
                  value={form.status}
                  onValueChange={(v) => setForm((s) => ({ ...s, status: v }))}
                  options={[{ value: 'ALL', label: 'All' }, { value: PART_STATUS.PENDING, label: 'Pending Approval' }, { value: PART_STATUS.APPROVED, label: 'Approved' }]}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 border-t pt-4">
              <Button type="submit"><Search /> Search</Button>
              <Button type="button" variant="outline" onClick={reset}><RotateCcw /> Reset</Button>
              {permissions.canCreateBoc && (
                <Button type="button" variant="outline" className="ml-auto" disabled={!selectedApproved.length} onClick={() => setBocOpen(true)}>
                  <FileOutput /> Create BOC for Approved Items{selectedApproved.length ? ` (${selectedApproved.length})` : ''}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5">
          <span className="text-sm font-medium">{criteria ? `${results.length} result(s)` : 'Results'}</span>
          {criteria && permissions.isApprover && (
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">Select a pending row and press <Kbd>F10</Kbd> to approve</span>
          )}
        </div>
        {!criteria ? (
          <EmptyState icon={Search} title="Enter criteria and click Search" description="Leave fields empty to list all parts." />
        ) : loading ? (
          <TableSkeleton />
        ) : !results.length ? (
          <EmptyState title="No parts found" description="Try a broader search." />
        ) : (
          <>
            <PartsTable
              parts={pg.pageItems}
              offset={pg.offset}
              columns={['serial', 'partCode', 'materialType', 'type', 'description', 'uom', 'createdAt', 'status', 'boc', 'actions']}
              activeId={activeId}
              onActivate={(p) => setActiveId(p.id)}
              onOpen={open.view}
              selectedIds={permissions.canCreateBoc ? sel.selectedIds : undefined}
              onToggleSelect={sel.toggle}
              onToggleAll={sel.toggleAll}
              isSelectable={(p) => p.status === PART_STATUS.APPROVED}
              renderActions={(p) => <Button variant="ghost" size="icon" title="View details" onClick={() => open.view(p)}><Eye /></Button>}
            />
            <Pagination {...pg} onPageChange={pg.setPage} onPageSizeChange={pg.setPageSize} />
          </>
        )}
      </Card>
      <BocDialog open={bocOpen} onOpenChange={setBocOpen} parts={selectedApproved} onDone={sel.clear} />
      {dialogs}
    </div>
  )
}
