import { Boxes } from 'lucide-react'
import { MasterDataPage } from '@/components/forms/MasterDataPage'
import { ActiveBadge } from '@/components/common/StatusBadge'
import { useMasterData } from '@/context/MasterDataContext'
import { useParts } from '@/context/PartsContext'
import { materialGroupsApi } from '@/services/api'

const FIELDS = [
  { name: 'code', label: 'Group Code', required: true, uppercase: true, maxLength: 12, placeholder: 'e.g. ELEC' },
  { name: 'name', label: 'Group Name', required: true, maxLength: 60, placeholder: 'e.g. Electrical' },
  { name: 'active', label: 'Active', type: 'switch', full: true, hint: 'Inactive groups are hidden from the generator.' },
]

export default function MaterialGroups() {
  const { materialGroups, materialSubGroups, loading, error, reload } = useMasterData()
  const { parts } = useParts()
  return (
    <MasterDataPage
      title="Material Groups"
      description="Top-level material classification used on every part."
      icon={Boxes}
      entityName="Material Group"
      rows={materialGroups}
      loading={loading}
      error={error}
      onReload={reload}
      api={materialGroupsApi}
      fields={FIELDS}
      defaults={{ active: true }}
      columns={[
        { key: 'code', header: 'Group Code', className: 'font-mono font-medium' },
        { key: 'name', header: 'Group Name' },
        { key: 'subs', header: 'Sub Groups', className: 'tabular-nums', cell: (r) => materialSubGroups.filter((s) => s.materialGroupId === r.id).length },
        { key: 'parts', header: 'Parts', className: 'tabular-nums', cell: (r) => parts.filter((p) => p.materialGroupId === r.id).length },
        { key: 'active', header: 'Status', cell: (r) => <ActiveBadge active={r.active} /> },
      ]}
      deleteBlockedReason={(r) =>
        materialSubGroups.some((s) => s.materialGroupId === r.id)
          ? 'Has sub groups – delete or move them first'
          : parts.some((p) => p.materialGroupId === r.id)
            ? 'Used by parts – mark inactive instead'
            : null
      }
    />
  )
}
