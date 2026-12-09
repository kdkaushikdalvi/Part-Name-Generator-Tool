/**
 * Part code generation.
 *
 * Code rule (stored per material type in `materialTypes[].codeRule`):
 *   { prefix: 'YCEL', separator: '-', padLength: 6, startNumber: 1 }
 *   => YCEL-000001, YCEL-000002 …
 *
 * Material types that share a prefix (e.g. several YCOP types) share one
 * number series, so codes never collide across them. The server also
 * rejects duplicate codes (HTTP 409) as a final safeguard.
 */

import { api } from './api.js'

export function normalizeCodeRule(materialType) {
  const r = materialType?.codeRule || {}
  return {
    prefix: (r.prefix ?? materialType?.code ?? '').trim(),
    separator: r.separator ?? '-',
    padLength: Number(r.padLength ?? 6),
    startNumber: Number(r.startNumber ?? 1),
  }
}

export function formatPartCode(rule, number) {
  return `${rule.prefix}${rule.separator}${String(number).padStart(rule.padLength, '0')}`
}

/** Extracts the running number from a code that belongs to this rule, else null. */
export function parseSequence(rule, code) {
  const head = `${rule.prefix}${rule.separator}`
  if (!code || !code.toUpperCase().startsWith(head.toUpperCase())) return null
  const tail = code.slice(head.length)
  return /^\d+$/.test(tail) ? Number(tail) : null
}

export function computeNextNumber(rule, existingCodes = []) {
  let max = rule.startNumber - 1
  for (const code of existingCodes) {
    const n = parseSequence(rule, code)
    if (n !== null && n > max) max = n
  }
  return max + 1
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Fetches existing codes of the series from the API and returns the next available code. */
export async function getNextPartCode(materialType) {
  const rule = normalizeCodeRule(materialType)
  if (!rule.prefix) throw new Error('The material type has no code prefix configured.')
  const pattern = `^${escapeRegex(rule.prefix + rule.separator)}`
  const { data } = await api.get('/parts', { params: { partCode_like: pattern } })
  const next = computeNextNumber(rule, data.map((p) => p.partCode))
  return { code: formatPartCode(rule, next), number: next, rule }
}

/** True when the code is already used by a part other than `excludeId`. */
export async function isPartCodeTaken(partCode, excludeId) {
  const { data } = await api.get('/parts', { params: { partCode } })
  return data.some((p) => String(p.id) !== String(excludeId ?? ''))
}
