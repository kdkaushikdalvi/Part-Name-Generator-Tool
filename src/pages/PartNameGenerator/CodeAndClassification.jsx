import { Hash, RefreshCw, Sparkles } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { FormField } from '@/components/common/FormField'
import { Spinner } from '@/components/common/States'
import { StepNumber } from './StepNumber'

export function CodeStep({ partCode, nextCode, codeLoading, codeError, onGenerate, onRefresh, editMode, error, disabled = false }) {
  return (
    <Card className={disabled ? 'opacity-55' : undefined}>
      <CardHeader className="flex-row items-center gap-2.5 px-4 py-2.5">
        <StepNumber n={4} done={!!partCode} />
        <div>
          <CardTitle>Part Code Generation</CardTitle>
          <CardDescription>
            {disabled ? 'Complete all mandatory properties in Step 2 to continue.' : editMode ? 'The part code is fixed once the part is created.' : 'Codes follow the material type’s code rule and are checked for duplicates on save.'}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <div className="flex flex-wrap items-end gap-3">
          {!editMode && (
            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium text-slate-700">Next available code</span>
              <div className="flex h-9 items-center gap-2 rounded-md border border-dashed bg-slate-50 px-3 font-mono text-sm text-slate-700">
                <Hash className="size-3.5 text-muted-foreground" />
                {codeLoading ? <Spinner /> : nextCode || '—'}
                <button type="button" onClick={onRefresh} disabled={disabled || codeLoading} className="cursor-pointer text-muted-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50" aria-label="Refresh next code">
                  <RefreshCw className="size-3.5" />
                </button>
              </div>
            </div>
          )}
          {!editMode && (
            <Button onClick={onGenerate} disabled={disabled || codeLoading}>
               Generate Code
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

export function DescriptionStep({ description, error }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center gap-2.5 px-4 py-2.5">
        <StepNumber n={3} done={!!description} />
        <CardTitle>Part Description</CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <FormField label="Part Description" required htmlFor="part-desc" error={error}>
          <Textarea id="part-desc" readOnly rows={1} value={description} className="h-11 min-h-11 resize-none bg-slate-50 font-medium" invalid={!!error} />
        </FormField>
      </CardContent>
    </Card>
  )
}
