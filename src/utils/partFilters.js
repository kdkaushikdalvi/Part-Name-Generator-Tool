import { inDateRange } from './date'

/**
 * Filters parts client-side.
 * criteria: { text, partCode, description, materialTypeId, status, from, to, dateField, boc }
 */
export function filterParts(parts, c = {}) {
  const text = (c.text || '').trim().toLowerCase()
  const code = (c.partCode || '').trim().toLowerCase()
  const desc = (c.description || '').trim().toLowerCase()
  const dateField = c.dateField || 'createdAt'
  return parts.filter((p) => {
    if (text && !(`${p.partCode} ${p.description}`.toLowerCase().includes(text))) return false
    if (code && !p.partCode.toLowerCase().includes(code)) return false
    if (desc && !(p.description || '').toLowerCase().includes(desc)) return false
    if (c.materialTypeId && String(p.materialTypeId) !== String(c.materialTypeId)) return false
    if (c.status && c.status !== 'ALL' && p.status !== c.status) return false
    if (c.boc === 'CREATED' && !p.bocCreated) return false
    if (c.boc === 'NOT_CREATED' && p.bocCreated) return false
    if (!inDateRange(p[dateField], c.from, c.to)) return false
    return true
  })
}

export const PART_CSV_COLUMNS = (labels) => [
  { header: 'Part Code', value: (p) => p.partCode },
  { header: 'Material Type', value: (p) => `${p.materialTypeCode} - ${p.materialTypeName}` },
  { header: 'Type', value: (p) => p.typeValue },
  { header: 'Part Description', value: (p) => p.description },
  { header: 'UOM', value: (p) => labels.uomLabel(p.uomId) },
  { header: 'Material Group', value: (p) => labels.groupLabel(p.materialGroupId) },
  { header: 'Material Sub Group', value: (p) => labels.subGroupLabel(p.materialSubGroupId) },
  { header: 'Status', value: (p) => p.status },
  { header: 'Created At', value: (p) => p.createdAt },
  { header: 'Created By', value: (p) => p.createdByName },
  { header: 'Approved At', value: (p) => p.approvedAt || '' },
  { header: 'Approved By', value: (p) => p.approvedByName || '' },
  { header: 'BOC Number', value: (p) => p.bocNumber || '' },
]
