import { useState } from 'react'
import { toast } from 'sonner'
import { ApprovalDialog } from './ApprovalDialog'
import { ConfirmDialog } from './ConfirmDialog'
import { PartDetailsDialog } from './PartDetailsDialog'
import { deletePart } from '@/services/partService'
import { approvePart } from '@/services/approvalService'
import { getErrorMessage } from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import { useSettings } from '@/context/SettingsContext'
import { useParts } from '@/context/PartsContext'
import { usePermissions } from '@/hooks/usePermissions'

/**
 * Shared dialogs for viewing / approving / rejecting / deleting parts.
 * Returns { open: { view, approve, reject, remove }, quickApprove, dialogs } – render `dialogs` once.
 */
export function usePartActions({ onChanged } = {}) {
  const { currentUser } = useAuth()
  const { settings } = useSettings()
  const { refresh } = useParts()
  const permissions = usePermissions()
  const [viewing, setViewing] = useState(null)
  const [approval, setApproval] = useState(null) // { mode, parts }
  const [deleting, setDeleting] = useState(null)

  const after = async (result) => {
    await refresh()
    onChanged?.(result)
  }

  const dialogs = (
    <>
      <PartDetailsDialog
        part={viewing}
        open={!!viewing}
        onOpenChange={(o) => !o && setViewing(null)}
        onApprove={(p) => { setViewing(null); setApproval({ mode: 'approve', parts: [p] }) }}
        onReject={(p) => { setViewing(null); setApproval({ mode: 'reject', parts: [p] }) }}
        onDelete={(p) => { setViewing(null); setDeleting(p) }}
      />
      <ApprovalDialog
        open={!!approval}
        onOpenChange={(o) => !o && setApproval(null)}
        mode={approval?.mode}
        parts={approval?.parts || []}
        onDone={after}
      />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete part?"
        variant="destructive"
        confirmLabel="Delete"
        description={deleting ? `${deleting.partCode} – ${deleting.description} will be permanently deleted. Its code will not be reused while a higher code exists.` : ''}
        onConfirm={async () => {
          try {
            await deletePart({ part: deleting, user: currentUser, permissions })
            toast.success(`${deleting.partCode} deleted.`)
            await after()
          } catch (e) {
            toast.error(getErrorMessage(e))
            return false
          }
        }}
      />
    </>
  )

  /** F10: approve immediately, or open the dialog when remarks are mandatory. */
  const quickApprove = async (part) => {
    if (!part) return toast.info('Select a pending part first (click a row).')
    if (!permissions.canApprove(part)) {
      return toast.error(
        part.status !== 'PENDING' ? `${part.partCode} is not pending approval.` : 'You are not authorized to approve this part.',
      )
    }
    if (settings.requireApproveRemarks) return setApproval({ mode: 'approve', parts: [part] })
    try {
      const updated = await approvePart({ part, user: currentUser, settings, permissions })
      toast.success(`${updated.partCode} approved (F10).`)
      await after([updated])
    } catch (e) {
      toast.error(getErrorMessage(e))
    }
  }

  return {
    permissions,
    quickApprove,
    open: {
      view: setViewing,
      approve: (parts) => setApproval({ mode: 'approve', parts: [].concat(parts) }),
      reject: (parts) => setApproval({ mode: 'reject', parts: [].concat(parts) }),
      remove: setDeleting,
    },
    dialogs,
  }
}
