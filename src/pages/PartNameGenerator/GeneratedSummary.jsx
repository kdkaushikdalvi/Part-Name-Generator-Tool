import { AlertTriangle, CheckCircle2, CircleDashed } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useSettings } from '@/context/SettingsContext'

export function GeneratedSummary({ materialType, generated, partCode, configs, selections }) {
  const { settings } = useSettings()
  const max = Number(materialType?.namingRule?.maxLength || settings.maxDescriptionLength || 0)
  const len = generated.description.length
  const mandatory = configs.filter((c) => c.mandatory)
  const filled = mandatory.filter((c) => selections[c.key]).length

  return (
    <Card className="lg:sticky lg:top-4">
      <CardHeader>
        <CardTitle>Generated Part</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="text-[11.5px] font-medium uppercase tracking-wide text-muted-foreground">Part Code</div>
          <div className="mt-1 font-mono text-lg font-semibold text-blue-800">{partCode || <span className="text-slate-300">— not generated —</span>}</div>
        </div>
        <div>
          <div className="flex items-baseline justify-between">
            <span className="text-[11.5px] font-medium uppercase tracking-wide text-muted-foreground">Part Description</span>
            {max > 0 && (
              <span className={`text-xs tabular-nums ${len > max ? 'font-semibold text-red-600' : 'text-muted-foreground'}`}>
                {len}/{max}
              </span>
            )}
          </div>
          <div className="mt-1 min-h-[3rem] rounded-md border bg-slate-50 px-3 py-2 font-mono text-[13.5px] font-medium leading-relaxed text-slate-900">
            {generated.description || <span className="font-sans text-sm font-normal text-slate-400">Select properties to build the description.</span>}
          </div>
          {generated.warnings.map((w) => (
            <p key={w} className="mt-1.5 flex items-start gap-1.5 text-xs text-amber-700"><AlertTriangle className="mt-px size-3.5 shrink-0" />{w}</p>
          ))}
        </div>

        {generated.segments.length > 0 && (
          <div>
            <div className="mb-1.5 text-[11.5px] font-medium uppercase tracking-wide text-muted-foreground">Name Segments</div>
            <div className="flex flex-wrap gap-1.5">
              {generated.segments.map((s) => (
                <span key={s.key} className="inline-flex items-center gap-1 rounded border bg-white px-1.5 py-0.5 text-xs" title={s.name}>
                  <span className="font-mono text-[10px] text-muted-foreground">{s.key}</span>
                  <span className="font-medium">{s.text}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {materialType && (
          <div className="space-y-1.5 border-t pt-3 text-[13px]">
            <Row ok={filled === mandatory.length} label={`Mandatory properties (${filled}/${mandatory.length})`} />
            <Row ok={!!partCode} label="Part code generated" />
            {materialType.namingRule?.template && (
              <div className="pt-1 text-xs text-muted-foreground">
                Naming rule: <code className="rounded bg-slate-100 px-1 py-px text-[11px] text-slate-700">{materialType.namingRule.template}</code>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function Row({ ok, label }) {
  return (
    <div className={`flex items-center gap-2 ${ok ? 'text-emerald-700' : 'text-muted-foreground'}`}>
      {ok ? <CheckCircle2 className="size-4" /> : <CircleDashed className="size-4" />}
      {label}
    </div>
  )
}
