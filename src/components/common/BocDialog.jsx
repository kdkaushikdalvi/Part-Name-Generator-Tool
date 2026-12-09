import { useState } from 'react'
import { toast } from 'sonner'
import { FileOutput } from 'lucide-react'
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Spinner } from './States'
import { createBoc } from '@/services/bocService'
import { getErrorMessage } from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import { useSettings } from '@/context/SettingsContext'
import { useMasterData } from '@/context/MasterDataContext'
import { useParts } from '@/context/PartsContext'
import { usePermissions } from '@/hooks/usePermissions'
import { downloadCsv } from '@/utils/csv'
import { PART_CSV_COLUMNS } from '@/utils/partFilters'

export function BocDialog({ open, onOpenChange, parts, onDone }) {
  const { currentUser } = useAuth()
  const { settings } = useSettings()
  const master = useMasterData()
  const { refresh } = useParts()
  const permissions = usePermissions()
  const [busy, setBusy] = useState(false)
  const already = parts.filter((p) => p.bocCreated)

  const submit = async () => {
    setBusy(true)
    try {
      const result = await createBoc({ parts, user: currentUser, settings, permissions })
      downloadCsv(`${result.bocNumber}.csv`, result.parts, PART_CSV_COLUMNS(master))
      toast.success(`BOC ${result.bocNumber} created for ${result.parts.length} part(s).`, { description: 'The BOC file has been downloaded.' })
      await refresh()
      onDone?.(result)
      onOpenChange(false)
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !busy && onOpenChange(o)}>
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><FileOutput className="size-4.5 text-blue-700" /> Create BOC for Approved Items</DialogTitle>
        </DialogHeader>
        <DialogBody className="space-y-3">
          <p className="text-sm text-slate-600">A BOC reference will be assigned to the {parts.length} selected approved part(s) and exported as a CSV file.</p>
          <ul className="scroll-thin max-h-48 divide-y overflow-y-auto rounded-md border text-sm">
            {parts.map((p) => (
              <li key={p.id} className="flex gap-3 px-3 py-1.5">
                <span className="font-mono text-blue-800">{p.partCode}</span>
                <span className="flex-1 truncate">{p.description}</span>
                {p.bocCreated && <span className="font-mono text-xs text-amber-700">{p.bocNumber}</span>}
              </li>
            ))}
          </ul>
          {already.length > 0 && (
            <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">
              {already.length} part(s) already have a BOC. Their reference will be replaced by the new one.
            </p>
          )}
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>Cancel</Button>
          <Button onClick={submit} disabled={busy || !parts.length}>{busy && <Spinner />} Create BOC</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
