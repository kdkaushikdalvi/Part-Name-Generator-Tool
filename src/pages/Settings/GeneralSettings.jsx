import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Save } from 'lucide-react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { FormField } from '@/components/common/FormField'
import { Spinner } from '@/components/common/States'
import { useSettings } from '@/context/SettingsContext'
import { usePermissions } from '@/hooks/usePermissions'
import { getErrorMessage } from '@/services/api'
import { NAME_CASE_OPTIONS, PART_STATUS_LABELS } from '@/config/constants'

const TOGGLES = [
  ['preventDuplicateDescriptions', 'Prevent duplicate descriptions', 'Block saving a part whose description already exists for the same material type (rejected parts excluded).'],
  ['requireRejectRemarks', 'Rejection remarks required', 'Approvers must enter a reason when rejecting.'],
  ['requireApproveRemarks', 'Approval remarks required', 'When on, F10 opens the approval dialog instead of approving immediately.'],
  ['allowSelfApproval', 'Allow self-approval', 'Approvers may approve parts they created themselves.'],
  ['allowEditApproved', 'Allow administrators to edit approved parts', 'Approved parts are locked for everyone else.'],
  ['showUnusedLevels', 'Show unused property levels', 'Display unconfigured Type/L1–L11 slots as disabled fields in the generator.'],
]

export function GeneralSettings() {
  const { settings, updateSettings } = useSettings()
  const perms = usePermissions()
  const [form, setForm] = useState(settings)
  const [busy, setBusy] = useState(false)
  useEffect(() => setForm(settings), [settings])
  const ro = !perms.canManageSettings
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const save = async () => {
    if (!form.appName?.trim()) return toast.error('Application name is required.')
    setBusy(true)
    try {
      await updateSettings({
        ...form,
        maxDescriptionLength: Number(form.maxDescriptionLength) || 0,
        pageSize: Number(form.pageSize) || 10,
      })
      toast.success('Settings saved.')
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const deletable = form.deletableStatuses || []
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card>
        <CardHeader><CardTitle>Application</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Application Name" required htmlFor="s-app">
            <Input id="s-app" value={form.appName || ''} disabled={ro} onChange={(e) => set('appName', e.target.value)} />
          </FormField>
          <FormField label="Company / Plant" htmlFor="s-co">
            <Input id="s-co" value={form.companyName || ''} disabled={ro} onChange={(e) => set('companyName', e.target.value)} />
          </FormField>
          <FormField label="Default Rows per Page" htmlFor="s-ps">
            <Select id="s-ps" value={String(form.pageSize || 10)} disabled={ro} onChange={(e) => set('pageSize', Number(e.target.value))}
              options={[10, 20, 50, 100].map((n) => ({ value: String(n), label: String(n) }))} />
          </FormField>
          <FormField label="BOC Number Prefix" htmlFor="s-boc" hint="BOC references look like PREFIX-YYYYMMDD-HHMMSS.">
            <Input id="s-boc" value={form.bocPrefix || ''} disabled={ro} className="font-mono uppercase" onChange={(e) => set('bocPrefix', e.target.value.toUpperCase())} />
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Naming Defaults</CardTitle>
          <CardDescription>Used when a material type’s naming rule does not set its own value.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Description Case" htmlFor="s-case">
            <Select id="s-case" value={form.defaultNameCase || 'upper'} disabled={ro} onChange={(e) => set('defaultNameCase', e.target.value)} options={NAME_CASE_OPTIONS} />
          </FormField>
          <FormField label="Max Description Length" htmlFor="s-max" hint="0 = no limit. Exceeding it shows a warning.">
            <Input id="s-max" type="number" min={0} value={form.maxDescriptionLength ?? 40} disabled={ro} onChange={(e) => set('maxDescriptionLength', e.target.value)} />
          </FormField>
        </CardContent>
      </Card>

      <Card className="xl:col-span-2">
        <CardHeader><CardTitle>Business Rules</CardTitle></CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {TOGGLES.map(([key, label, hint]) => (
            <div key={key} className="flex items-start justify-between gap-4 rounded-md border px-3 py-2.5">
              <div>
                <div className="text-[13px] font-medium">{label}</div>
                <div className="text-xs text-muted-foreground">{hint}</div>
              </div>
              <Switch checked={key === 'showUnusedLevels' ? form[key] !== false : !!form[key]} disabled={ro} onCheckedChange={(v) => set(key, v)} />
            </div>
          ))}
          <div className="rounded-md border px-3 py-2.5 md:col-span-2">
            <div className="text-[13px] font-medium">Statuses that may be deleted</div>
            <div className="mb-2 text-xs text-muted-foreground">Creators and administrators can delete parts in these statuses.</div>
            <div className="flex flex-wrap gap-5">
              {Object.entries(PART_STATUS_LABELS).map(([s, label]) => (
                <label key={s} className="flex cursor-pointer items-center gap-2 text-sm">
                  <Checkbox checked={deletable.includes(s)} disabled={ro}
                    onCheckedChange={(c) => set('deletableStatuses', c ? [...deletable, s] : deletable.filter((x) => x !== s))} />
                  {label}
                </label>
              ))}
            </div>
          </div>
        </CardContent>
        {!ro && (
          <CardFooter className="justify-end">
            <Button variant="outline" onClick={() => setForm(settings)} disabled={busy}>Discard</Button>
            <Button onClick={save} disabled={busy}>{busy ? <Spinner /> : <Save />} Save Settings</Button>
          </CardFooter>
        )}
      </Card>
    </div>
  )
}
