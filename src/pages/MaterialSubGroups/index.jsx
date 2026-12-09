import { useMemo, useState } from 'react'
import { FolderTree } from 'lucide-react'
import { MasterDataPage } from '@/components/forms/MasterDataPage'
import { ActiveBadge } from '@/components/common/StatusBadge'
import { Select } from '@/components/ui/select'
import { useMasterData } from '@/context/MasterDataContext'
import { useParts } from '@/context/PartsContext'
import { materialSubGroupsApi } from '@/services/api'

export default function MaterialSubGroups() {
  const { materialGroups, materialSubGroups, groupById, loading, error, reload } = useMasterData()
  const { parts } = useParts()
  const [groupFilter, setGroupFilter] = useState('')

  const groupOptions = materialGroups.map((g) => ({ value: String(g.id), label: `${g.code} – ${g.name}` }))
  const fields = [
    { name: 'materialGroupId', label: 'Parent Material Group', type: 'select', numeric: true, required: true, options: groupOptions, full: true },
    { name: 'code', label: 'Sub Group Code', required: true, uppercase: true, maxLength: 16, placeholder: 'e.g. ELEC-BUS' },
    { name: 'name', label: 'Sub Group Name', required: true, maxLength: 60, placeholder: 'e.g. Busbars' },
    { name: 'active', label: 'Active', type: 'switch', full: true },
  ]
  const rows = useMemo(
    () => (groupFilter ? materialSubGroups.filter((s) => String(s.materialGroupId) === groupFilter) : materialSubGroups),
    [materialSubGroups, groupFilter],
  )

  return (
    <MasterDataPage
      title="Material Sub Groups"
      description="Second-level classification. Each sub group belongs to one material group."
      icon={FolderTree}
      entityName="Sub Group"
      rows={rows}
      loading={loading}
      error={error}
      onReload={reload}
      api={materialSubGroupsApi}
      fields={fields}
      defaults={{ active: true, ...(groupFilter ? { materialGroupId: Number(groupFilter) } : {}) }}
      searchText={(r) => `${r.code} ${r.name} ${groupById[String(r.materialGroupId)]?.name ?? ''}`}
      toolbar={<Select value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)} placeholder="All material groups" options={groupOptions} className="w-full sm:w-60" />}
      columns={[
        { key: 'code', header: 'Sub Group Code', className: 'font-mono font-medium' },
        { key: 'name', header: 'Sub Group Name' },
        { key: 'group', header: 'Parent Material Group', cell: (r) => { const g = groupById[String(r.materialGroupId)]; return g ? `${g.code} – ${g.name}` : '—' } },
        { key: 'parts', header: 'Parts', className: 'tabular-nums', cell: (r) => parts.filter((p) => p.materialSubGroupId === r.id).length },
        { key: 'active', header: 'Status', cell: (r) => <ActiveBadge active={r.active} /> },
      ]}
      deleteBlockedReason={(r) => (parts.some((p) => p.materialSubGroupId === r.id) ? 'Used by parts – mark inactive instead' : null)}
    />
  )
}
