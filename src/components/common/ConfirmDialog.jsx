import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Spinner } from './States'

/** Confirmation dialog; onConfirm may be async (button shows progress). */
export function ConfirmDialog({ open, onOpenChange, title, description, confirmLabel = 'Confirm', variant = 'default', onConfirm, children }) {
  const [busy, setBusy] = useState(false)
  const handle = async () => {
    setBusy(true)
    try {
      const ok = await onConfirm?.()
      if (ok !== false) onOpenChange(false)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog open={open} onOpenChange={(o) => !busy && onOpenChange(o)}>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {variant === 'destructive' && <AlertTriangle className="size-4.5 text-red-600" />}
            {title}
          </DialogTitle>
        </DialogHeader>
        <DialogBody>
          {description && <p className="text-sm text-slate-600">{description}</p>}
          {children}
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>Cancel</Button>
          <Button variant={variant} onClick={handle} disabled={busy}>
            {busy && <Spinner />} {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
