import { useEffect, useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { FormField } from './FormField'
import { Spinner } from './States'
import { approvePart, rejectPart } from '@/services/approvalService'
import { getErrorMessage } from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import { useSettings } from '@/context/SettingsContext'
import { usePermissions } from '@/hooks/usePermissions'

/**
 * Approve or reject one or more pending parts with remarks.
 * mode: 'approve' | 'reject'
 */
export function ApprovalDialog({ open, onOpenChange, mode, parts = [], onDone }) {
  const { currentUser } = useAuth()
  const { settings } = useSettings()
  const permissions = usePermissions()
  const [remarks, setRemarks] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (open) {
      setRemarks('')
      setError(null)
    }
  }, [open])

  const isApprove = mode === 'approve'
  const remarksRequired = isApprove ? !!settings.requireApproveRemarks : settings.requireRejectRemarks !== false

  const submit = async () => {
    if (remarksRequired && !remarks.trim()) {
      setError(isApprove ? 'Approval remarks are required.' : 'Please enter the reason for rejection.')
      return
    }
    setBusy(true)
    const fn = isApprove ? approvePart : rejectPart
    const done = []
    const failed = []
    for (const part of parts) {
      try {
        done.push(await fn({ part, user: currentUser, remarks: remarks.trim(), settings, permissions }))
      } catch (e) {
        failed.push(`${part.partCode}: ${getErrorMessage(e)}`)
      }
    }
    setBusy(false)
    if (done.length) {
      toast.success(
        done.length === 1
          ? `${done[0].partCode} ${isApprove ? 'approved' : 'rejected'}.`
          : `${done.length} parts ${isApprove ? 'approved' : 'rejected'}.`,
      )
    }
    if (failed.length) toast.error(failed.join('\n'))
    onDone?.(done)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !busy && onOpenChange(o)}>
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isApprove ? <CheckCircle2 className="size-4.5 text-emerald-600" /> : <XCircle className="size-4.5 text-red-600" />}
            {isApprove ? 'Approve' : 'Reject'} {parts.length === 1 ? 'Part' : `${parts.length} Parts`}
          </DialogTitle>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <ul className="scroll-thin max-h-40 divide-y overflow-y-auto rounded-md border text-sm">
            {parts.map((p) => (
              <li key={p.id} className="flex gap-3 px-3 py-1.5">
                <span className="font-mono text-blue-800">{p.partCode}</span>
                <span className="truncate text-slate-700">{p.description}</span>
              </li>
            ))}
          </ul>
          <FormField label={isApprove ? 'Approval remarks' : 'Rejection reason'} required={remarksRequired} error={error} htmlFor="approval-remarks">
            <Textarea
              id="approval-remarks"
              autoFocus
              value={remarks}
              invalid={!!error}
              onChange={(e) => { setRemarks(e.target.value); setError(null) }}
              placeholder={isApprove ? 'Optional comments for the record' : 'Explain what must be corrected'}
              onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submit() }}
            />
          </FormField>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>Cancel</Button>
          <Button variant={isApprove ? 'success' : 'destructive'} onClick={submit} disabled={busy}>
            {busy && <Spinner />}
            {isApprove ? 'Approve' : 'Reject'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
