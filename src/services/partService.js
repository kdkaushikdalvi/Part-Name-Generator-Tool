/**
 * Part persistence: create / update / delete with business validation
 * and approval-history logging.
 */
import { HISTORY_ACTIONS, PART_STATUS } from '@/config/constants'
import { approvalHistoryApi, partsApi } from './api'
import { getNextPartCode, isPartCodeTaken } from './partCodeService'

export class ValidationError extends Error {
  constructor(message, details = {}) {
    super(message)
    this.name = 'ValidationError'
    this.details = details
  }
}

export async function listParts() {
  const parts = await partsApi.list({ _sort: 'createdAt', _order: 'desc' })
  return parts
}

export const getPart = (id) => partsApi.get(id)

export async function logHistory({ part, action, fromStatus = null, toStatus = null, remarks = '', user, extra = {} }) {
  return approvalHistoryApi.create({
    partId: part.id,
    partCode: part.partCode,
    action,
    fromStatus,
    toStatus,
    remarks: remarks || '',
    userId: user?.id ?? null,
    userName: user?.name ?? 'System',
    timestamp: new Date().toISOString(),
    ...extra,
  })
}

/** Returns an existing (non-rejected) part with the same material type and description. */
export async function findDuplicateDescription({ materialTypeId, description, excludeId }) {
  if (!description) return null
  const candidates = await partsApi.list({ materialTypeId })
  const target = description.trim().toUpperCase()
  return (
    candidates.find(
      (p) =>
        String(p.id) !== String(excludeId ?? '') &&
        p.status !== PART_STATUS.REJECTED &&
        (p.description || '').trim().toUpperCase() === target,
    ) || null
  )
}

function validateRequired(form) {
  const errors = {}
  if (!form.materialTypeId) errors.materialTypeId = 'Material type is required.'
  if (!form.partCode) errors.partCode = 'Generate a part code before saving.'
  if (!form.uomId) errors.uomId = 'UOM is required.'
  if (!form.materialGroupId) errors.materialGroupId = 'Material group is required.'
  if (!form.materialSubGroupId) errors.materialSubGroupId = 'Material sub group is required.'
  if (!form.description) errors.description = 'Part description is required.'
  return errors
}

/**
 * Creates a part in Pending Approval status.
 * form: { materialType, partCode, properties, description, uomId, materialGroupId, materialSubGroupId }
 */
export async function createPart({ form, user, settings }) {
  const errors = validateRequired({ ...form, materialTypeId: form.materialType?.id })
  if (Object.keys(errors).length) throw new ValidationError('Please complete all mandatory fields.', { errors })

  if (await isPartCodeTaken(form.partCode)) {
    const next = await getNextPartCode(form.materialType)
    throw new ValidationError(`Part code ${form.partCode} is already in use.`, { codeTaken: true, nextCode: next.code })
  }

  if (settings?.preventDuplicateDescriptions) {
    const dup = await findDuplicateDescription({ materialTypeId: form.materialType.id, description: form.description })
    if (dup) {
      throw new ValidationError(`A part with the same description already exists (${dup.partCode}).`, { duplicate: dup })
    }
  }

  const now = new Date().toISOString()
  const mt = form.materialType
  try {
    const part = await partsApi.create({
      partCode: form.partCode,
      materialTypeId: mt.id,
      materialTypeCode: mt.code,
      materialTypeName: mt.name,
      typeValue: form.properties?.TYPE?.value || '',
      properties: form.properties,
      description: form.description,
      uomId: Number(form.uomId),
      materialGroupId: Number(form.materialGroupId),
      materialSubGroupId: Number(form.materialSubGroupId),
      status: PART_STATUS.PENDING,
      createdAt: now,
      createdBy: user?.id ?? null,
      createdByName: user?.name ?? '',
      updatedAt: now,
      approvedAt: null,
      approvedBy: null,
      approvedByName: null,
      approvalRemarks: '',
      bocCreated: false,
      bocNumber: null,
      bocCreatedAt: null,
    })
    await logHistory({ part, action: HISTORY_ACTIONS.CREATED, toStatus: PART_STATUS.PENDING, user })
    return part
  } catch (e) {
    if (e.response?.status === 409) {
      const next = await getNextPartCode(mt)
      throw new ValidationError(`Part code ${form.partCode} is already in use.`, { codeTaken: true, nextCode: next.code })
    }
    throw e
  }
}

/**
 * Updates an existing part. Rejected parts are resubmitted (back to Pending).
 * The part code is fixed once created.
 */
export async function updatePart({ existing, form, user, settings, permissions }) {
  if (permissions && !permissions.canEdit(existing)) {
    throw new ValidationError('You are not allowed to modify this part.')
  }
  const errors = validateRequired({ ...form, materialTypeId: existing.materialTypeId, partCode: existing.partCode })
  if (Object.keys(errors).length) throw new ValidationError('Please complete all mandatory fields.', { errors })

  if (settings?.preventDuplicateDescriptions) {
    const dup = await findDuplicateDescription({
      materialTypeId: existing.materialTypeId,
      description: form.description,
      excludeId: existing.id,
    })
    if (dup) throw new ValidationError(`A part with the same description already exists (${dup.partCode}).`, { duplicate: dup })
  }

  const resubmit = existing.status === PART_STATUS.REJECTED
  const now = new Date().toISOString()
  const updated = await partsApi.patch(existing.id, {
    typeValue: form.properties?.TYPE?.value || '',
    properties: form.properties,
    description: form.description,
    uomId: Number(form.uomId),
    materialGroupId: Number(form.materialGroupId),
    materialSubGroupId: Number(form.materialSubGroupId),
    updatedAt: now,
    updatedBy: user?.id ?? null,
    ...(resubmit ? { status: PART_STATUS.PENDING, approvedAt: null, approvedBy: null, approvedByName: null } : {}),
  })
  await logHistory({
    part: updated,
    action: resubmit ? HISTORY_ACTIONS.RESUBMITTED : HISTORY_ACTIONS.EDITED,
    fromStatus: existing.status,
    toStatus: updated.status,
    remarks: existing.description !== updated.description ? `Description: ${existing.description} → ${updated.description}` : '',
    user,
  })
  return updated
}

export async function deletePart({ part, user, permissions }) {
  if (permissions && !permissions.canDelete(part)) throw new ValidationError('This part cannot be deleted.')
  await partsApi.remove(part.id)
  await logHistory({ part, action: HISTORY_ACTIONS.DELETED, fromStatus: part.status, user, remarks: part.description })
}
