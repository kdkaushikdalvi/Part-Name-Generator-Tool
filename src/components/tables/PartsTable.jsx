import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { StatusBadge } from '@/components/common/StatusBadge'
import { useMasterData } from '@/context/MasterDataContext'
import { formatDate } from '@/utils/date'
import { cn } from '@/utils/cn'

const ALL_COLUMNS = [
  'serial', 'partCode', 'materialType', 'type', 'description', 'uom', 'group', 'subGroup', 'createdAt', 'createdBy', 'approvedAt', 'boc', 'status', 'actions',
]

/**
 * Reusable parts grid.
 *  - columns: array of column keys to show (defaults to the master-list set)
 *  - activeId / onActivate: single "current row" (used by F10 and row details)
 *  - selectedIds / onToggleSelect / onToggleAll: checkbox selection (when provided)
 */
export function PartsTable({
  parts,
  offset = 0,
  columns = ALL_COLUMNS.filter((c) => !['createdBy', 'approvedAt', 'boc'].includes(c)),
  activeId,
  onActivate,
  onOpen,
  selectedIds,
  onToggleSelect,
  onToggleAll,
  isSelectable = () => true,
  renderActions,
}) {
  const { uomLabel, groupLabel, subGroupLabel } = useMasterData()
  const show = (c) => columns.includes(c)
  const selectable = !!selectedIds
  const selectableRows = parts.filter(isSelectable)
  const allSelected = selectable && selectableRows.length > 0 && selectableRows.every((p) => selectedIds.has(p.id))

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          {selectable && (
            <TableHead className="w-9">
              <Checkbox
                aria-label="Select all on page"
                checked={allSelected}
                disabled={!selectableRows.length}
                onCheckedChange={(v) => onToggleAll?.(selectableRows, v)}
              />
            </TableHead>
          )}
          {show('serial') && <TableHead className="w-12">S.No</TableHead>}
          {show('partCode') && <TableHead>Part Code</TableHead>}
          {show('materialType') && <TableHead>Material Type</TableHead>}
          {show('type') && <TableHead>Type</TableHead>}
          {show('description') && <TableHead className="min-w-[260px]">Part Description</TableHead>}
          {show('uom') && <TableHead>UOM</TableHead>}
          {show('group') && <TableHead>Material Group</TableHead>}
          {show('subGroup') && <TableHead>Material Sub Group</TableHead>}
          {show('createdAt') && <TableHead>Created</TableHead>}
          {show('createdBy') && <TableHead>Created By</TableHead>}
          {show('approvedAt') && <TableHead>Approved</TableHead>}
          {show('boc') && <TableHead>BOC</TableHead>}
          {show('status') && <TableHead>Status</TableHead>}
          {show('actions') && renderActions && <TableHead className="text-right">Actions</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {parts.map((p, i) => {
          const active = activeId != null && String(activeId) === String(p.id)
          const checked = selectable && selectedIds.has(p.id)
          return (
            <TableRow
              key={p.id}
              data-state={active || checked ? 'selected' : undefined}
              className={cn(onActivate && 'cursor-pointer', active && 'outline-2 -outline-offset-2 outline-blue-400')}
              onClick={() => onActivate?.(p)}
              onDoubleClick={() => onOpen?.(p)}
              aria-selected={active}
            >
              {selectable && (
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <Checkbox
                    aria-label={`Select ${p.partCode}`}
                    checked={checked}
                    disabled={!isSelectable(p)}
                    onCheckedChange={() => onToggleSelect?.(p)}
                  />
                </TableCell>
              )}
              {show('serial') && <TableCell className="tabular-nums text-muted-foreground">{offset + i + 1}</TableCell>}
              {show('partCode') && (
                <TableCell className="whitespace-nowrap font-mono text-[13px] font-medium text-blue-800">
                  {onOpen ? (
                    <button type="button" className="cursor-pointer hover:underline" onClick={(e) => { e.stopPropagation(); onOpen(p) }}>
                      {p.partCode}
                    </button>
                  ) : p.partCode}
                </TableCell>
              )}
              {show('materialType') && (
                <TableCell className="whitespace-nowrap">
                  <span className="font-medium">{p.materialTypeCode}</span>
                  <span className="text-muted-foreground"> · {p.materialTypeName}</span>
                </TableCell>
              )}
              {show('type') && <TableCell className="whitespace-nowrap">{p.typeValue || '—'}</TableCell>}
              {show('description') && <TableCell className="font-medium text-slate-800">{p.description}</TableCell>}
              {show('uom') && <TableCell>{uomLabel(p.uomId)}</TableCell>}
              {show('group') && <TableCell className="whitespace-nowrap">{groupLabel(p.materialGroupId)}</TableCell>}
              {show('subGroup') && <TableCell className="whitespace-nowrap">{subGroupLabel(p.materialSubGroupId)}</TableCell>}
              {show('createdAt') && <TableCell className="whitespace-nowrap tabular-nums">{formatDate(p.createdAt)}</TableCell>}
              {show('createdBy') && <TableCell className="whitespace-nowrap">{p.createdByName || '—'}</TableCell>}
              {show('approvedAt') && (
                <TableCell className="whitespace-nowrap">
                  <div className="tabular-nums">{formatDate(p.approvedAt)}</div>
                  <div className="text-xs text-muted-foreground">{p.approvedByName}</div>
                </TableCell>
              )}
              {show('boc') && (
                <TableCell className="whitespace-nowrap font-mono text-xs">{p.bocNumber || <span className="text-muted-foreground">—</span>}</TableCell>
              )}
              {show('status') && <TableCell><StatusBadge status={p.status} /></TableCell>}
              {show('actions') && renderActions && (
                <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-end gap-0.5">{renderActions(p)}</div>
                </TableCell>
              )}
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
