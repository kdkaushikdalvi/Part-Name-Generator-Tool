import { Hash, RefreshCw, Sparkles } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { FormField } from '@/components/common/FormField'
import { Spinner } from '@/components/common/States'
import { StepNumber } from './StepNumber'

export function CodeStep({ partCode, nextCode, codeLoading, codeError, onGenerate, onRefresh, editMode, error }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center gap-2.5">
        <StepNumber n={3} done={!!partCode} />
        <div>
          <CardTitle>Part Code Generation</CardTitle>
          <CardDescription>
            {editMode ? 'The part code is fixed once the part is created.' : 'Codes follow the material type’s code rule and are checked for duplicates on save.'}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-end gap-3">
          {!editMode && (
            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium text-slate-700">Next available code</span>
              <div className="flex h-9 items-center gap-2 rounded-md border border-dashed bg-slate-50 px-3 font-mono text-sm text-slate-700">
                <Hash className="size-3.5 text-muted-foreground" />
                {codeLoading ? <Spinner /> : nextCode || '—'}
                <button type="button" onClick={onRefresh} className="cursor-pointer text-muted-foreground hover:text-foreground" aria-label="Refresh next code">
                  <RefreshCw className="size-3.5" />
                </button>
              </div>
            </div>
          )}
          {!editMode && (
            <Button onClick={onGenerate} disabled={codeLoading}>
              <Sparkles /> Generate Code
            </Button>
          )}
          {partCode && (
            <div className="flex items-center gap-2 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              Assigned code: <span className="font-mono font-semibold">{partCode}</span>
            </div>
          )}
        </div>
        {codeError && <p className="mt-2 text-xs text-destructive">{codeError}</p>}
        {error && !codeError && <p className="mt-2 text-xs text-destructive">{error}</p>}
      </CardContent>
    </Card>
  )
}

export function ClassificationStep({ partCode, classification, onChange, description, uoms, groups, subGroups, errors, showErrors, complete }) {
  const err = (k) => (showErrors ? errors[k] : null)
  const activeOrCurrent = (list, current) => list.filter((x) => x.active !== false || String(x.id) === String(current))
  const filteredSubs = activeOrCurrent(subGroups, classification.materialSubGroupId).filter(
    (s) => String(s.materialGroupId) === String(classification.materialGroupId),
  )

  return (
    <Card>
      <CardHeader className="flex-row items-center gap-2.5">
        <StepNumber n={4} done={complete} />
        <CardTitle>Part Classification</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField label="Part Code" required htmlFor="cls-code" error={err('partCode')}>
          <Input id="cls-code" readOnly value={partCode} placeholder="Generated in step 3" className="font-mono" invalid={!!err('partCode')} />
        </FormField>
        <FormField label="UOM" required htmlFor="cls-uom" error={err('uomId')}>
          <Select
            id="cls-uom"
            value={classification.uomId}
            placeholder="Select UOM…"
            invalid={!!err('uomId')}
            options={activeOrCurrent(uoms, classification.uomId).map((u) => ({ value: String(u.id), label: `${u.code} – ${u.name}` }))}
            onChange={(e) => onChange('uomId', e.target.value)}
          />
        </FormField>
        <FormField label="Material Group" required htmlFor="cls-group" error={err('materialGroupId')}>
          <Select
            id="cls-group"
            value={classification.materialGroupId}
            placeholder="Select material group…"
            invalid={!!err('materialGroupId')}
            options={activeOrCurrent(groups, classification.materialGroupId).map((g) => ({ value: String(g.id), label: `${g.code} – ${g.name}` }))}
            onChange={(e) => onChange('materialGroupId', e.target.value)}
          />
        </FormField>
        <FormField
          label="Material Sub Group"
          required
          htmlFor="cls-sub"
          error={err('materialSubGroupId')}
          hint={!classification.materialGroupId ? 'Select a material group first.' : !filteredSubs.length ? 'No sub groups configured for this group.' : null}
        >
          <Select
            id="cls-sub"
            value={classification.materialSubGroupId}
            placeholder="Select material sub group…"
            disabled={!classification.materialGroupId}
            invalid={!!err('materialSubGroupId')}
            options={filteredSubs.map((s) => ({ value: String(s.id), label: `${s.code} – ${s.name}` }))}
            onChange={(e) => onChange('materialSubGroupId', e.target.value)}
          />
        </FormField>
        <FormField label="Part Description" required htmlFor="cls-desc" className="md:col-span-2" error={err('description')} hint="Generated from the naming rule of the material type.">
          <Textarea id="cls-desc" readOnly rows={2} value={description} className="resize-none bg-slate-50 font-medium" invalid={!!err('description')} />
        </FormField>
      </CardContent>
    </Card>
  )
}
