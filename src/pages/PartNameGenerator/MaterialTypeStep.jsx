import { Lock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { StepNumber } from './StepNumber'

export function MaterialTypeStep({ materialTypes, loaded, onGo, locked }) {
  const options = materialTypes
    .filter((m) => m.active !== false || String(m.id) === String(loaded?.id))
    .map((m) => {
      const displayCode = m.code === 'HV' || m.code === 'LV' ? `B${m.code}` : m.codeRule?.prefix || m.code
      return { value: String(m.id), label: `${m.name} (${displayCode})` }
    })

  const selectMaterialType = (id) => {
    const materialType = materialTypes.find((m) => String(m.id) === id)
    if (materialType) onGo(materialType)
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center gap-2.5">
        <StepNumber n={1} done={!!loaded} />
        <CardTitle>Select Material Type</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex w-full flex-col gap-1.5 sm:w-72">
            <Label htmlFor="material-type" required>Material Type</Label>
            <Select
              id="material-type"
              value={loaded ? String(loaded.id) : ''}
              disabled={locked}
              placeholder="Select material type…"
              options={options}
              onChange={(e) => selectMaterialType(e.target.value)}
            />
          </div>
          {locked && <div className="flex h-9 items-center gap-1.5 text-xs text-muted-foreground"><Lock className="size-3.5" /> Material type cannot change after a part is created.</div>}
        </div>
        {loaded?.description && <p className="mt-2 text-xs text-muted-foreground">{loaded.description}</p>}
      </CardContent>
    </Card>
  )
}
