import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { getConfigValues, isTextInput } from '@/services/partNameService'
import { StepNumber } from './StepNumber'

/**
 * Renders a dropdown for each property slot configured for the material type.
 */
export function PropertySelector({ configs, values, selections, onChange, errors, showErrors, complete }) {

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
          {configs.map((config) => {
            const key = config.key
            const id = `prop-${key}`
            const opts = isTextInput(config) ? [] : getConfigValues(values, config.id).map((v) => ({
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
                {isTextInput(config) ? (
                  <Input
                    id={id}
                    value={selections[key] ?? ''}
                    placeholder={config.mandatory ? 'Enter value…' : 'Enter value (optional)…'}
                    maxLength={30}
                    invalid={!!err}
                    onChange={(e) => onChange(key, e.target.value || null)}
                  />
                ) : (
                  <Select
                    id={id}
                    value={selections[key] ? String(selections[key]) : ''}
                    placeholder={config.mandatory ? 'Select…' : 'Select (optional)…'}
                    options={opts}
                    invalid={!!err}
                    onChange={(e) => onChange(key, e.target.value ? Number(e.target.value) : null)}
                  />
                )}
                {err && <p className="text-xs text-destructive">{err}</p>}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
