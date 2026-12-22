import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { ArrowDown, ArrowUp, ListPlus, Pencil, Plus, Trash2, Eye } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState } from '@/components/common/States'
import { EntityFormDialog } from '@/components/forms/EntityFormDialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useMasterData } from '@/context/MasterDataContext'
import { useParts } from '@/context/PartsContext'
import { useSettings } from '@/context/SettingsContext'
import { usePermissions } from '@/hooks/usePermissions'
import { getErrorMessage, propertyConfigurationsApi, propertyValuesApi } from '@/services/api'
import { generatePartName, isTextInput } from '@/services/partNameService'
import { PROPERTY_KEYS } from '@/config/constants'
import { cn } from '@/utils/cn'

export function PropertyConfigSettings() {
  const master = useMasterData()
  const { parts } = useParts()
  const { settings } = useSettings()
  const perms = usePermissions()
  const ro = !perms.canManageMasterData
  const [mtId, setMtId] = useState(() => String(master.materialTypes[0]?.id ?? ''))
  const [selectedConfigId, setSelectedConfigId] = useState(null)
  const [editingConfig, setEditingConfig] = useState(null)
  const [editingValue, setEditingValue] = useState(null)
  const [confirm, setConfirm] = useState(null)

  useEffect(() => {
    if (!mtId && master.materialTypes.length) setMtId(String(master.materialTypes[0].id))
  }, [master.materialTypes, mtId])

  const materialType = master.materialTypeById[mtId]
  const configs = useMemo(
    () => master.propertyConfigurations
      .filter((c) => String(c.materialTypeId) === mtId)
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)),
    [master.propertyConfigurations, mtId],
  )
  const selectedConfig = configs.find((c) => c.id === selectedConfigId) || null
  const values = useMemo(
    () => master.propertyValues.filter((v) => v.propertyConfigurationId === selectedConfigId).sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)),
    [master.propertyValues, selectedConfigId],
  )
  useEffect(() => {
    if (!configs.some((c) => c.id === selectedConfigId)) setSelectedConfigId(configs[0]?.id ?? null)
  }, [configs, selectedConfigId])

  const valueUsage = (valueId) => parts.filter((p) => Object.values(p.properties || {}).some((x) => x?.valueId === valueId)).length
  const configUsage = (config) => parts.filter((p) => p.properties?.[config.key]?.configurationId === config.id).length

  const sample = useMemo(() => {
    if (!materialType) return null
    const selections = {}
    for (const c of configs) {
      const v = master.propertyValues.filter((x) => x.propertyConfigurationId === c.id && x.active !== false).sort((a, b) => a.displayOrder - b.displayOrder)[0]
      if (isTextInput(c)) selections[c.key] = '100'
      else if (v) selections[c.key] = v.id
    }
    return generatePartName({ materialType, configurations: master.propertyConfigurations, values: master.propertyValues, selections, settings }).description
  }, [materialType, configs, master.propertyConfigurations, master.propertyValues, settings])

  const usedKeys = configs.map((c) => c.key)
  const configFields = (editing) => [
    {
      name: 'key', label: 'Level', type: 'select', required: true, disabled: !!editing?.id, placeholder: 'Select level…',
      options: PROPERTY_KEYS.filter((k) => k === editing?.key || !usedKeys.includes(k)).map((k) => ({ value: k, label: k === 'TYPE' ? 'TYPE (Type)' : k })),
    },
    { name: 'name', label: 'Property Name', required: true, maxLength: 40, placeholder: 'e.g. Nominal Voltage' },
    { name: 'code', label: 'Property Code', required: true, uppercase: true, maxLength: 10, placeholder: 'e.g. VOLT' },
    { name: 'displayOrder', label: 'Display Order', type: 'number', required: true },
    {
      name: 'inputType', label: 'Input Type', type: 'select', required: true,
      options: [{ value: 'select', label: 'Dropdown (pick from values)' }, { value: 'text', label: 'Text input (typed by user)' }],
      hint: 'Text input ignores the value list; the typed text goes into the description.',
    },
    { name: 'namePrefix', label: 'Name Prefix', maxLength: 10, hint: 'Text placed before the value in the description.' },
    { name: 'nameSuffix', label: 'Name Suffix', maxLength: 10, hint: 'Text placed after the value.' },
    { name: 'mandatory', label: 'Mandatory', type: 'switch', hint: 'Required before a code can be generated.' },
    { name: 'includeInName', label: 'Include in part description', type: 'switch' },
    { name: 'useAbbreviation', label: 'Use value abbreviation in description', type: 'switch', hint: 'Off = full value text.' },
    { name: 'active', label: 'Active', type: 'switch' },
  ]
  const valueFields = [
    { name: 'value', label: 'Value', required: true, maxLength: 60, placeholder: 'e.g. 51.2 V' },
    { name: 'abbreviation', label: 'Abbreviation (used in name)', uppercase: true, maxLength: 20, placeholder: 'e.g. 51.2V' },
    { name: 'displayOrder', label: 'Display Order', type: 'number', required: true },
    { name: 'active', label: 'Active', type: 'switch', full: true },
  ]

  const swapOrder = async (config, dir) => {
    const idx = configs.indexOf(config)
    const other = configs[idx + dir]
    if (!other) return
    try {
      await Promise.all([
        propertyConfigurationsApi.patch(config.id, { displayOrder: other.displayOrder }),
        propertyConfigurationsApi.patch(other.id, { displayOrder: config.displayOrder }),
      ])
      await master.reload()
    } catch (e) {
      toast.error(getErrorMessage(e))
    }
  }

  const toggleValueActive = async (v) => {
    try {
      await propertyValuesApi.patch(v.id, { active: v.active === false })
      await master.reload()
    } catch (e) {
      toast.error(getErrorMessage(e))
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-end gap-4 py-4">
          <div className="flex w-full flex-col gap-1.5 sm:w-72">
            <Label>Material Type</Label>
            <Select value={mtId} onChange={(e) => setMtId(e.target.value)} options={master.materialTypes.map((m) => ({ value: String(m.id), label: `${m.name} (${m.codeRule?.prefix || m.code})` }))} />
          </div>
          {sample !== null && (
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[13px] font-medium text-slate-700"><Eye className="size-3.5" /> Sample description (first value of each property)</div>
              <div className="mt-1.5 truncate rounded-md border bg-slate-50 px-3 py-1.5 font-mono text-sm">{sample || '—'}</div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Properties</CardTitle>
              <CardDescription>Type and L1–L11 levels for {materialType?.name || '—'}. Click a row to manage its values.</CardDescription>
            </div>
            {!ro && (
              <Button size="sm" disabled={!materialType || usedKeys.length >= PROPERTY_KEYS.length}
                onClick={() => setEditingConfig({ materialTypeId: Number(mtId), inputType: 'select', displayOrder: (configs.at(-1)?.displayOrder ?? 0) + 1, mandatory: false, includeInName: true, useAbbreviation: true, active: true, key: PROPERTY_KEYS.find((k) => !usedKeys.includes(k)) })}>
                <Plus /> Add Property
              </Button>
            )}
          </CardHeader>
          {!configs.length ? (
            <EmptyState title="No properties configured" description="Add the Type and L1–L11 properties used to name this material type." />
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-16">Order</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Property</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Rules</TableHead>
                  <TableHead className="text-right">Values</TableHead>
                  <TableHead className="text-right"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {configs.map((c, i) => {
                  const count = master.propertyValues.filter((v) => v.propertyConfigurationId === c.id).length
                  const used = configUsage(c)
                  return (
                    <TableRow key={c.id} data-state={c.id === selectedConfigId ? 'selected' : undefined} className={cn('cursor-pointer', c.active === false && 'opacity-60')} onClick={() => setSelectedConfigId(c.id)}>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <div className="flex">
                          <Button variant="ghost" size="icon" className="size-6" disabled={ro || i === 0} onClick={() => swapOrder(c, -1)} aria-label="Move up"><ArrowUp /></Button>
                          <Button variant="ghost" size="icon" className="size-6" disabled={ro || i === configs.length - 1} onClick={() => swapOrder(c, 1)} aria-label="Move down"><ArrowDown /></Button>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{c.key}</TableCell>
                      <TableCell className="font-medium">{c.name}</TableCell>
                      <TableCell className="font-mono text-xs">{c.code}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {c.mandatory ? <Badge variant="default">Mandatory</Badge> : <Badge variant="secondary">Optional</Badge>}
                          {c.includeInName === false && <Badge variant="outline">Not in name</Badge>}
                          {isTextInput(c) && <Badge variant="outline">Text input</Badge>}
                          {c.active === false && <Badge variant="secondary">Inactive</Badge>}
                        </div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{count}</TableCell>
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-0.5">
                          <Button variant="ghost" size="icon" disabled={ro} title="Edit" onClick={() => setEditingConfig(c)}><Pencil /></Button>
                          <Button variant="ghost" size="icon" disabled={ro || used > 0} title={used ? `Used by ${used} part(s) – mark inactive instead` : 'Delete'} className="text-red-600 hover:bg-red-50"
                            onClick={() => setConfirm({
                              title: `Delete property ${c.key} – ${c.name}?`,
                              description: `The property and its ${count} value(s) will be deleted.`,
                              action: async () => {
                                const vals = master.propertyValues.filter((v) => v.propertyConfigurationId === c.id)
                                for (const v of vals) await propertyValuesApi.remove(v.id)
                                await propertyConfigurationsApi.remove(c.id)
                              },
                            })}><Trash2 /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Property Values</CardTitle>
              <CardDescription>{selectedConfig ? `${selectedConfig.key} · ${selectedConfig.name}` : 'Select a property'}</CardDescription>
            </div>
            {!ro && selectedConfig && (
              <Button size="sm" variant="outline" onClick={() => setEditingValue({ propertyConfigurationId: selectedConfig.id, displayOrder: (values.at(-1)?.displayOrder ?? 0) + 1, active: true })}>
                <ListPlus /> Add Value
              </Button>
            )}
          </CardHeader>
          {!selectedConfig ? (
            <EmptyState title="No property selected" />
          ) : !values.length ? (
            <EmptyState title="No values yet" description="Add the dropdown values users can pick for this property." />
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-10">#</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead>Abbr.</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead className="text-right"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {values.map((v) => {
                  const used = valueUsage(v.id)
                  return (
                    <TableRow key={v.id}>
                      <TableCell className="tabular-nums text-muted-foreground">{v.displayOrder}</TableCell>
                      <TableCell className="font-medium">{v.value}</TableCell>
                      <TableCell className="font-mono text-xs">{v.abbreviation || '—'}</TableCell>
                      <TableCell><Switch checked={v.active !== false} disabled={ro} onCheckedChange={() => toggleValueActive(v)} aria-label="Active" /></TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-0.5">
                          <Button variant="ghost" size="icon" disabled={ro} title="Edit" onClick={() => setEditingValue(v)}><Pencil /></Button>
                          <Button variant="ghost" size="icon" disabled={ro || used > 0} title={used ? `Used by ${used} part(s) – deactivate instead` : 'Delete'} className="text-red-600 hover:bg-red-50"
                            onClick={() => setConfirm({ title: `Delete value "${v.value}"?`, description: 'This value will no longer be selectable.', action: () => propertyValuesApi.remove(v.id) })}>
                            <Trash2 />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </Card>
      </div>

      <EntityFormDialog
        open={!!editingConfig}
        onOpenChange={(o) => !o && setEditingConfig(null)}
        title={editingConfig?.id ? `Edit Property ${editingConfig.key}` : `Add Property – ${materialType?.name}`}
        size="lg"
        fields={configFields(editingConfig)}
        initialValues={editingConfig && { inputType: 'select', ...editingConfig }}
        onSubmit={async (f) => {
          const payload = { ...editingConfig, ...f, materialTypeId: Number(mtId) }
          if (editingConfig.id) await propertyConfigurationsApi.update(editingConfig.id, payload)
          else {
            const created = await propertyConfigurationsApi.create(payload)
            setSelectedConfigId(created.id)
          }
          toast.success('Property saved.')
          await master.reload()
        }}
      />
      <EntityFormDialog
        open={!!editingValue}
        onOpenChange={(o) => !o && setEditingValue(null)}
        title={editingValue?.id ? 'Edit Value' : `Add Value – ${selectedConfig?.name}`}
        fields={valueFields}
        initialValues={editingValue}
        onSubmit={async (f) => {
          const payload = { ...editingValue, ...f }
          if (editingValue.id) await propertyValuesApi.update(editingValue.id, payload)
          else await propertyValuesApi.create(payload)
          toast.success('Value saved.')
          await master.reload()
        }}
      />
      <ConfirmDialog
        open={!!confirm}
        onOpenChange={(o) => !o && setConfirm(null)}
        title={confirm?.title}
        description={confirm?.description}
        variant="destructive"
        confirmLabel="Delete"
        onConfirm={async () => {
          try {
            await confirm.action()
            toast.success('Deleted.')
            await master.reload()
          } catch (e) {
            toast.error(getErrorMessage(e))
            return false
          }
        }}
      />
    </div>
  )
}
