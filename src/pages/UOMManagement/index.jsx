import { Ruler } from 'lucide-react'
import { MasterDataPage } from '@/components/forms/MasterDataPage'
import { ActiveBadge } from '@/components/common/StatusBadge'
import { useMasterData } from '@/context/MasterDataContext'
import { useParts } from '@/context/PartsContext'
import { uomsApi } from '@/services/api'

const FIELDS = [
  { name: 'code', label: 'UOM Code', required: true, uppercase: true, maxLength: 8, placeholder: 'e.g. NOS' },
  { name: 'name', label: 'UOM Name', required: true, maxLength: 40, placeholder: 'e.g. Numbers' },
  { name: 'description', label: 'Description', type: 'textarea', full: true, maxLength: 200 },
  { name: 'active', label: 'Active', type: 'switch', full: true },
]

export default function UOMManagement() {
  const { uoms, loading, error, reload } = useMasterData()
  const { parts } = useParts()
  return (
    <MasterDataPage
      title="UOM Management"
      description="Units of measurement available when classifying parts."
      icon={Ruler}
      entityName="UOM"
      rows={uoms}
      loading={loading}
      error={error}
      onReload={reload}
      api={uomsApi}
      fields={FIELDS}
      defaults={{ active: true }}
      searchText={(r) => `${r.code} ${r.name} ${r.description || ''}`}
      columns={[
        { key: 'code', header: 'UOM Code', className: 'font-mono font-medium' },
        { key: 'name', header: 'UOM Name' },
        { key: 'description', header: 'Description', className: 'text-muted-foreground' },
        { key: 'parts', header: 'Parts', className: 'tabular-nums', cell: (r) => parts.filter((p) => p.uomId === r.id).length },
        { key: 'active', header: 'Status', cell: (r) => <ActiveBadge active={r.active} /> },
      ]}
      deleteBlockedReason={(r) => (parts.some((p) => p.uomId === r.id) ? 'Used by parts – mark inactive instead' : null)}
    />
  )
}
