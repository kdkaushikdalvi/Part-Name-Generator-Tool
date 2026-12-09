import { useEffect, useState } from 'react'
import { ArrowRight, Lock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { StepNumber } from './StepNumber'

export function MaterialTypeStep({ materialTypes, loaded, onGo, locked }) {
  const [selectedId, setSelectedId] = useState(loaded ? String(loaded.id) : '')
  useEffect(() => setSelectedId(loaded ? String(loaded.id) : ''), [loaded])

  const options = materialTypes
    .filter((m) => m.active !== false || String(m.id) === selectedId)
    .map((m) => ({ value: String(m.id), label: `${m.code}  –  ${m.name}` }))

  const go = () => {
    const mt = materialTypes.find((m) => String(m.id) === selectedId)
    if (mt) onGo(mt)
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center gap-2.5">
        <StepNumber n={1} done={!!loaded} />
        <CardTitle>Select Material Type</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex min-w-[260px] flex-1 flex-col gap-1.5">
            <Label htmlFor="material-type" required>Material Type</Label>
            <Select
              id="material-type"
              value={selectedId}
              disabled={locked}
              placeholder="Select material type…"
              options={options}
              onChange={(e) => setSelectedId(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && go()}
            />
          </div>
          {locked ? (
            <div className="flex h-9 items-center gap-1.5 text-xs text-muted-foreground"><Lock className="size-3.5" /> Material type cannot change after a part is created.</div>
          ) : (
            <Button onClick={go} disabled={!selectedId || (loaded && String(loaded.id) === selectedId)} className="min-w-20">
              Go <ArrowRight />
            </Button>
          )}
        </div>
        {loaded?.description && <p className="mt-2 text-xs text-muted-foreground">{loaded.description}</p>}
      </CardContent>
    </Card>
  )
}
