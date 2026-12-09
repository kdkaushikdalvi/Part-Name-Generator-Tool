/** Approval workflow: approve / reject parts and read approval history. */
import { HISTORY_ACTIONS, PART_STATUS } from '@/config/constants'
import { approvalHistoryApi, partsApi } from './api'
import { logHistory, ValidationError } from './partService'

async function transition({ part, toStatus, action, user, remarks, permissions }) {
  if (permissions && !permissions.canApprove(part)) {
    throw new ValidationError('You are not authorized to approve or reject this part.')
  }
  // Re-read to avoid acting on a stale status.
  const fresh = await partsApi.get(part.id)
  if (fresh.status !== PART_STATUS.PENDING) {
    throw new ValidationError(`${fresh.partCode} is no longer pending (current status: ${fresh.status}).`)
  }
  const now = new Date().toISOString()
  const updated = await partsApi.patch(part.id, {
    status: toStatus,
    approvedAt: now,
    approvedBy: user?.id ?? null,
    approvedByName: user?.name ?? '',
    approvalRemarks: remarks || '',
    updatedAt: now,
  })
  await logHistory({ part: updated, action, fromStatus: PART_STATUS.PENDING, toStatus, remarks, user })
  return updated
}

export function approvePart({ part, user, remarks = '', settings, permissions }) {
  if (settings?.requireApproveRemarks && !remarks.trim()) {
    return Promise.reject(new ValidationError('Approval remarks are required.'))
  }
  return transition({ part, toStatus: PART_STATUS.APPROVED, action: HISTORY_ACTIONS.APPROVED, user, remarks, permissions })
}

export function rejectPart({ part, user, remarks = '', settings, permissions }) {
  if (settings?.requireRejectRemarks !== false && !remarks.trim()) {
    return Promise.reject(new ValidationError('Please enter the reason for rejection.'))
  }
  return transition({ part, toStatus: PART_STATUS.REJECTED, action: HISTORY_ACTIONS.REJECTED, user, remarks, permissions })
}

export function getPartHistory(partId) {
  return approvalHistoryApi.list({ partId, _sort: 'timestamp', _order: 'asc' })
}

export function getRecentActivity(limit = 8) {
  return approvalHistoryApi.list({ _sort: 'timestamp', _order: 'desc', _limit: limit })
}
