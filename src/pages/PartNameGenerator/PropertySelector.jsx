import { useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { PROPERTY_KEYS } from '@/config/constants'
import { getConfigValues } from '@/services/partNameService'
import { StepNumber } from './StepNumber'

/**
 * Renders all Type / L1–L11 slots. Slots configured for the material type
 * are active dropdowns; unconfigured slots are shown disabled (as in the legacy screen).
 */
export function PropertySelector({ configs, values, selections, onChange, errors, showErrors, complete, showUnused = true }) {
  const byKey = useMemo(() => Object.fromEntries(configs.map((c) => [c.key, c])), [configs])
  const ordered = useMemo(() => {
    const used = configs.map((c) => c.key)
    const unused = showUnused ? PROPERTY_KEYS.filter((k) => !used.includes(k)) : []
    return [...used, ...unused]
  }, [configs, showUnused])

  return (
    <Card>
      <CardHeader className="flex-row items-center gap-2.5">
        <StepNumber n={2} done={complete} />
        <div>
          <CardTitle>Property Selection</CardTitle>
          <CardDescription>Fields marked * are mandatory. Values and order come from Property Configuration.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-x-4 gap-y-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {ordered.map((key) => {
            const config = byKey[key]
            const id = `prop-${key}`
            if (!config) {
              return (
                <div key={key} className="flex flex-col gap-1.5 opacity-60">
                  <Label htmlFor={id} className="text-slate-400">
                    <span className="mr-1.5 font-mono text-[11px]">{key}</span>Not configured
                  </Label>
                  <Select id={id} disabled placeholder="—" options={[]} value="" />
                </div>
              )
            }
            const opts = getConfigValues(values, config.id).map((v) => ({
              value: String(v.id),
              label: v.abbreviation && v.abbreviation !== v.value ? `${v.value}  (${v.abbreviation})` : v.value,
            }))
            const err = showErrors ? errors[key] : null
            return (
              <div key={key} className="flex flex-col gap-1.5">
                <Label htmlFor={id} required={config.mandatory}>
                  <span className="mr-1.5 rounded bg-slate-100 px-1 py-px font-mono text-[11px] text-slate-500">{key}</span>
                  {config.name}
                </Label>
                <Select
                  id={id}
                  value={selections[key] ? String(selections[key]) : ''}
                  placeholder={config.mandatory ? 'Select…' : 'Select (optional)…'}
                  options={opts}
                  invalid={!!err}
                  onChange={(e) => onChange(key, e.target.value ? Number(e.target.value) : null)}
                />
                {err && <p className="text-xs text-destructive">{err}</p>}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
