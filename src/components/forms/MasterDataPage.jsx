import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Pencil, Plus, Trash2, Lock } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { Pagination } from '@/components/common/Pagination'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState, ErrorState, TableSkeleton } from '@/components/common/States'
import { DataTable } from '@/components/tables/DataTable'
import { EntityFormDialog } from './EntityFormDialog'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { usePagination } from '@/hooks/usePagination'
import { usePermissions } from '@/hooks/usePermissions'
import { getErrorMessage } from '@/services/api'

/**
 * Generic master-data CRUD screen.
 *  rows, loading, error, onReload – data
 *  api – { create, update, remove }
 *  fields – EntityFormDialog field list
 *  columns – DataTable columns (actions column appended automatically)
 *  deleteBlockedReason(row) – string when the row is in use and cannot be deleted
 *  searchText(row) – text used by the search box
 */
export function MasterDataPage({
  title, description, icon, entityName, rows, loading, error, onReload, api, fields, columns, defaults = {},
  deleteBlockedReason = () => null, searchText = (r) => `${r.code} ${r.name}`, toolbar,
}) {
  const perms = usePermissions()
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState(null) // row or {} for new
  const [deleting, setDeleting] = useState(null)

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase()
    return t ? rows.filter((r) => searchText(r).toLowerCase().includes(t)) : rows
  }, [rows, q, searchText])
  const pg = usePagination(filtered, 20, q)
  const canEdit = perms.canManageMasterData

  const allColumns = [
    { key: '__sn', header: 'S.No', headClassName: 'w-12', className: 'text-muted-foreground tabular-nums', cell: (_, i) => i + 1 },
    ...columns,
    {
      key: '__actions',
      header: 'Actions',
      headClassName: 'text-right',
      className: 'text-right',
      cell: (row) => {
        const blocked = deleteBlockedReason(row)
        return (
          <div className="flex justify-end gap-0.5">
            <Button variant="ghost" size="icon" title="Edit" disabled={!canEdit} onClick={() => setEditing(row)}><Pencil /></Button>
            <Button variant="ghost" size="icon" title={blocked || 'Delete'} disabled={!canEdit || !!blocked} className="text-red-600 hover:bg-red-50" onClick={() => setDeleting(row)}><Trash2 /></Button>
          </div>
        )
      },
    },
  ]

  const save = async (values) => {
    if (editing?.id) {
      await api.update(editing.id, { ...editing, ...values })
      toast.success(`${entityName} updated.`)
    } else {
      await api.create({ ...defaults, ...values })
      toast.success(`${entityName} created.`)
    }
    await onReload()
  }

  return (
    <div>
      <PageHeader
        icon={icon}
        title={title}
        description={description}
        actions={canEdit ? <Button onClick={() => setEditing({ ...defaults })}><Plus /> Add {entityName}</Button> : null}
      />
      {!canEdit && (
        <div className="mb-4 flex items-center gap-2 rounded-md border bg-white px-4 py-2.5 text-sm text-muted-foreground">
          <Lock className="size-4" /> Read-only. Only administrators can change master data.
        </div>
      )}
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b p-4">
          <SearchInput value={q} onChange={setQ} placeholder={`Search ${title.toLowerCase()}…`} className="w-full sm:w-72" />
          {toolbar}
          <span className="ml-auto text-[13px] text-muted-foreground">{filtered.length} record(s)</span>
        </div>
        {loading ? (
          <TableSkeleton cols={columns.length + 1} />
        ) : error ? (
          <ErrorState message={error} onRetry={onReload} />
        ) : !filtered.length ? (
          <EmptyState title={rows.length ? 'No matching records' : `No ${title.toLowerCase()} yet`} />
        ) : (
          <>
            <DataTable columns={allColumns} rows={pg.pageItems} offset={pg.offset} />
            <Pagination {...pg} onPageChange={pg.setPage} onPageSizeChange={pg.setPageSize} />
          </>
        )}
      </Card>

      <EntityFormDialog
        open={!!editing}
        onOpenChange={(o) => !o && setEditing(null)}
        title={editing?.id ? `Edit ${entityName}` : `Add ${entityName}`}
        fields={fields}
        initialValues={editing}
        onSubmit={save}
      />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete ${entityName}?`}
        variant="destructive"
        confirmLabel="Delete"
        description={deleting ? `"${deleting.code ? deleting.code + ' – ' : ''}${deleting.name ?? deleting.value}" will be permanently deleted.` : ''}
        onConfirm={async () => {
          try {
            await api.remove(deleting.id)
            toast.success(`${entityName} deleted.`)
            await onReload()
          } catch (e) {
            toast.error(getErrorMessage(e))
            return false
          }
        }}
      />
    </div>
  )
}
