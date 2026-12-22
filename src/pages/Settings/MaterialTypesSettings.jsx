import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ActiveBadge } from '@/components/common/StatusBadge'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { DataTable } from '@/components/tables/DataTable'
import { EntityFormDialog } from '@/components/forms/EntityFormDialog'
import { useMasterData } from '@/context/MasterDataContext'
import { useParts } from '@/context/PartsContext'
import { usePermissions } from '@/hooks/usePermissions'
import { getErrorMessage, materialTypesApi } from '@/services/api'
import { formatPartCode, normalizeCodeRule } from '@/services/partCodeService'
import { NAME_CASE_OPTIONS } from '@/config/constants'

const toForm = (m) => ({
  code: m.code || '',
  name: m.name || '',
  description: m.description || '',
  active: m.active !== false,
  prefix: m.codeRule?.prefix ?? m.code ?? '',
  codeSeparator: m.codeRule?.separator ?? '-',
  padLength: m.codeRule?.padLength ?? 6,
  startNumber: m.codeRule?.startNumber ?? 1,
  template: m.namingRule?.template ?? '',
  nameSeparator: m.namingRule?.separator ?? ' ',
  namePrefix: m.namingRule?.prefix ?? '',
  case: m.namingRule?.case ?? 'upper',
  maxLength: m.namingRule?.maxLength ?? 40,
  defaultUomId: m.defaultUomId ?? '',
  defaultMaterialGroupId: m.defaultMaterialGroupId ?? '',
  defaultMaterialSubGroupId: m.defaultMaterialSubGroupId ?? '',
})

const fromForm = (f, base = {}) => ({
  ...base,
  code: f.code,
  name: f.name,
  description: f.description,
  active: f.active !== false,
  codeRule: { prefix: f.prefix || f.code, separator: f.codeSeparator ?? '', padLength: Number(f.padLength) || 6, startNumber: Number(f.startNumber) || 1 },
  namingRule: { template: f.template || '', separator: f.nameSeparator === '' ? ' ' : f.nameSeparator, prefix: f.namePrefix || '', case: f.case || 'upper', maxLength: Number(f.maxLength) || 0 },
  defaultUomId: f.defaultUomId || null,
  defaultMaterialGroupId: f.defaultMaterialGroupId || null,
  defaultMaterialSubGroupId: f.defaultMaterialSubGroupId || null,
})

export function MaterialTypesSettings() {
  const master = useMasterData()
  const { parts } = useParts()
  const perms = usePermissions()
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const ro = !perms.canManageMasterData

  const fields = useMemo(() => [
    { name: 'code', label: 'Material Type Code', required: true, uppercase: true, maxLength: 8, hint: 'Several types may share a code (e.g. BMS – HV and BMS – LV could both use one).' },
    { name: 'name', label: 'Material Type Name', required: true, maxLength: 40 },
    { name: 'description', label: 'Description', full: true, maxLength: 120 },
    { name: 'prefix', label: 'Code Prefix', required: true, uppercase: true, maxLength: 10, hint: 'Types with the same prefix share one number series.' },
    { name: 'codeSeparator', label: 'Code Separator', maxLength: 2, placeholder: '-' },
    { name: 'padLength', label: 'Number Digits', type: 'number', required: true, validate: (v) => (Number(v) < 1 || Number(v) > 12 ? 'Use 1–12 digits.' : null) },
    { name: 'startNumber', label: 'Start Number', type: 'number', required: true, validate: (v) => (Number(v) < 0 ? 'Must be 0 or more.' : null) },
    {
      name: 'template', label: 'Naming Template', full: true, placeholder: '{TYPE} {L1} {L2}[X{L3}] {L4}',
      hint: 'Tokens: {TYPE}, {L1}…{L11}, {MT_CODE}, {MT_NAME}. Text in [ ] is dropped when a token inside is empty. Leave blank to join included properties in display order.',
    },
    { name: 'namePrefix', label: 'Name Prefix (no template)', maxLength: 20 },
    { name: 'nameSeparator', label: 'Segment Separator (no template)', maxLength: 3, placeholder: 'space' },
    { name: 'case', label: 'Description Case', type: 'select', options: NAME_CASE_OPTIONS, placeholder: undefined },
    { name: 'maxLength', label: 'Max Description Length', type: 'number', hint: '0 = use global setting.' },
    { name: 'defaultUomId', label: 'Default UOM', type: 'select', numeric: true, placeholder: 'None', options: master.uoms.map((u) => ({ value: String(u.id), label: `${u.code} – ${u.name}` })) },
    { name: 'defaultMaterialGroupId', label: 'Default Material Group', type: 'select', numeric: true, placeholder: 'None', options: master.materialGroups.map((g) => ({ value: String(g.id), label: `${g.code} – ${g.name}` })) },
    {
      name: 'defaultMaterialSubGroupId', label: 'Default Material Sub Group', type: 'select', numeric: true, placeholder: 'None',
      disabled: (v) => !v.defaultMaterialGroupId,
      options: (v) => master.materialSubGroups.filter((s) => String(s.materialGroupId) === String(v.defaultMaterialGroupId)).map((s) => ({ value: String(s.id), label: `${s.code} – ${s.name}` })),
      validate: (val, v) => {
        if (!val) return null
        const s = master.subGroupById[String(val)]
        return s && String(s.materialGroupId) === String(v.defaultMaterialGroupId) ? null : 'Sub group must belong to the default group.'
      },
    },
    { name: 'active', label: 'Active', type: 'switch', full: true },
  ], [master])

  const columns = [
    { key: 'code', header: 'Code', className: 'font-mono font-medium' },
    { key: 'name', header: 'Material Type' },
    { key: 'codeRule', header: 'Code Format', className: 'font-mono text-xs', cell: (m) => formatPartCode(normalizeCodeRule(m), normalizeCodeRule(m).startNumber) },
    { key: 'template', header: 'Naming Rule', className: 'font-mono text-xs text-slate-600 max-w-[320px] truncate', cell: (m) => m.namingRule?.template || <span className="font-sans text-muted-foreground">Ordered join</span> },
    { key: 'props', header: 'Properties', className: 'tabular-nums', cell: (m) => master.propertyConfigurations.filter((c) => c.materialTypeId === m.id).length },
    { key: 'parts', header: 'Parts', className: 'tabular-nums', cell: (m) => parts.filter((p) => p.materialTypeId === m.id).length },
    { key: 'active', header: 'Status', cell: (m) => <ActiveBadge active={m.active} /> },
    {
      key: 'actions', header: '', className: 'text-right', cell: (m) => {
        const blocked = parts.some((p) => p.materialTypeId === m.id) ? 'Used by parts – mark inactive instead' : master.propertyConfigurations.some((c) => c.materialTypeId === m.id) ? 'Remove its property configuration first' : null
        return (
          <div className="flex justify-end gap-0.5">
            <Button variant="ghost" size="icon" disabled={ro} title="Edit" onClick={() => setEditing(m)}><Pencil /></Button>
            <Button variant="ghost" size="icon" disabled={ro || !!blocked} title={blocked || 'Delete'} className="text-red-600 hover:bg-red-50" onClick={() => setDeleting(m)}><Trash2 /></Button>
          </div>
        )
      },
    },
  ]

  return (
    <>
      <Card>
        <div className="flex items-center justify-between border-b p-4">
          <div>
            <div className="text-sm font-semibold">Material Types</div>
            <div className="text-xs text-muted-foreground">Each material type has its own code rule, naming rule and property configuration.</div>
          </div>
          {!ro && <Button onClick={() => setEditing({})}><Plus /> Add Material Type</Button>}
        </div>
        <DataTable columns={columns} rows={master.materialTypes} />
      </Card>
      <EntityFormDialog
        open={!!editing}
        onOpenChange={(o) => !o && setEditing(null)}
        title={editing?.id ? `Edit ${editing.name}` : 'Add Material Type'}
        size="lg"
        fields={fields}
        initialValues={editing ? toForm(editing) : null}
        onSubmit={async (f) => {
          const payload = fromForm(f, editing?.id ? editing : {})
          if (editing?.id) await materialTypesApi.update(editing.id, payload)
          else await materialTypesApi.create(payload)
          toast.success('Material type saved.')
          await master.reload()
        }}
      />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete material type?"
        variant="destructive"
        confirmLabel="Delete"
        description={deleting ? `${deleting.code} – ${deleting.name} will be deleted.` : ''}
        onConfirm={async () => {
          try {
            await materialTypesApi.remove(deleting.id)
            toast.success('Material type deleted.')
            await master.reload()
          } catch (e) {
            toast.error(getErrorMessage(e))
            return false
          }
        }}
      />
    </>
  )
}
