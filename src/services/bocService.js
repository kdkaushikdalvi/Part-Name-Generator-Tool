/**
 * "Create BOC for Approved Items".
 *
 * The legacy screen offers this action without defining the document, so it is
 * implemented generically: selected approved parts are stamped with a BOC
 * reference (prefix configurable in Settings), the action is logged in the
 * approval history, and the batch is exported as CSV for the downstream system.
 */
import { HISTORY_ACTIONS, PART_STATUS } from '@/config/constants'
import { partsApi } from './api'
import { logHistory, ValidationError } from './partService'

function bocNumber(prefix = 'BOC') {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${prefix}-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
}

export async function createBoc({ parts, user, settings, permissions }) {
  if (permissions && !permissions.canCreateBoc) throw new ValidationError('You are not authorized to create a BOC.')
  const eligible = parts.filter((p) => p.status === PART_STATUS.APPROVED)
  if (!eligible.length) throw new ValidationError('Select at least one approved part.')

  const number = bocNumber(settings?.bocPrefix)
  const now = new Date().toISOString()
  const updated = []
  for (const part of eligible) {
    const u = await partsApi.patch(part.id, { bocCreated: true, bocNumber: number, bocCreatedAt: now })
    await logHistory({ part: u, action: HISTORY_ACTIONS.BOC_CREATED, fromStatus: u.status, toStatus: u.status, remarks: number, user })
    updated.push(u)
  }
  return { bocNumber: number, parts: updated, skipped: parts.length - eligible.length }
}
