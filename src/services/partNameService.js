/**
 * Part naming engine.
 *
 * Pure functions only (no API calls), so the same rules run in the UI,
 * in validation and in seed scripts.
 *
 * Naming rule (stored per material type in `materialTypes[].namingRule`):
 *   {
 *     template:  string  // optional, e.g. "{TYPE} {L1} {L2}[X{L3}] {L4}"
 *     separator: string  // used when no template is set (default " ")
 *     prefix:    string  // static text placed first when no template is set
 *     case:      'upper' | 'title' | 'none'
 *     maxLength: number  // optional; produces a warning when exceeded
 *   }
 *
 * Template syntax:
 *   {TYPE}, {L1} … {L11}   value of that property (abbreviation when configured)
 *   {MT_CODE}, {MT_NAME}    material type code / name
 *   [ ... ]                 optional group – dropped when any token inside is empty
 */

import { PROPERTY_KEYS } from '../config/constants.js'

const TOKEN_RE = /\{([A-Z0-9_]+)\}/g

/** Active property configurations of a material type, ordered for display. */
export function getMaterialTypeConfigs(configurations, materialTypeId) {
  return (configurations || [])
    .filter((c) => String(c.materialTypeId) === String(materialTypeId) && c.active !== false)
    .sort(
      (a, b) =>
        (a.displayOrder ?? 0) - (b.displayOrder ?? 0) ||
        PROPERTY_KEYS.indexOf(a.key) - PROPERTY_KEYS.indexOf(b.key),
    )
}

/** True when the property is typed in by the user instead of picked from a dropdown. */
export function isTextInput(config) {
  return config?.inputType === 'text'
}

/** Active values of a property configuration, ordered for display. */
export function getConfigValues(values, configurationId) {
  return (values || [])
    .filter((v) => String(v.propertyConfigurationId) === String(configurationId) && v.active !== false)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0) || String(a.value).localeCompare(String(b.value)))
}

/** Text a selected value contributes to the name. */
export function segmentText(config, value) {
  if (!value) return ''
  const useAbbr = config.useAbbreviation !== false
  const base = (useAbbr && value.abbreviation ? value.abbreviation : value.value) ?? ''
  if (!String(base).trim()) return ''
  return `${config.namePrefix || ''}${base}${config.nameSuffix || ''}`
}

export function applyCase(text, mode = 'upper') {
  if (mode === 'upper') return text.toUpperCase()
  if (mode === 'title') return text.toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase())
  return text
}

function tidy(text) {
  return text
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,/-])/g, '$1')
    .replace(/([,/-])\1+/g, '$1')
    .trim()
    .replace(/^[,/-]+|[,/-]+$/g, '')
    .trim()
}

function renderTemplate(template, tokens) {
  // Optional groups first: [ ... ] vanishes when any token inside is empty.
  const withGroups = template.replace(/\[([^\]]*)\]/g, (_, inner) => {
    const names = [...inner.matchAll(TOKEN_RE)].map((m) => m[1])
    if (names.some((n) => !tokens[n])) return ''
    return inner.replace(TOKEN_RE, (__, n) => tokens[n] ?? '')
  })
  return withGroups.replace(TOKEN_RE, (_, n) => tokens[n] ?? '')
}

/**
 * Builds the standardized part description.
 *
 * @param {object} args
 * @param {object} args.materialType      material type record (with namingRule)
 * @param {Array}  args.configurations    all property configurations (or just this type's)
 * @param {Array}  args.values            all property values (or just this type's)
 * @param {object} args.selections        { [propertyKey]: valueId } – typed text for text-input properties
 * @param {object} [args.settings]        global settings (defaultNameCase, maxDescriptionLength)
 * @returns {{ description: string, properties: object, missing: Array, warnings: string[], segments: Array }}
 */
export function generatePartName({ materialType, configurations, values, selections = {}, settings = {} }) {
  const result = { description: '', properties: {}, missing: [], warnings: [], segments: [] }
  if (!materialType) return result

  const rule = materialType.namingRule || {}
  const configs = getMaterialTypeConfigs(configurations, materialType.id)
  const tokens = { MT_CODE: materialType.code || '', MT_NAME: materialType.name || '' }

  for (const config of configs) {
    const selected = selections[config.key]
    let value = null
    if (isTextInput(config)) {
      // Free-text property: the typed text is both the value and what goes in the name.
      const typed = typeof selected === 'string' ? selected.trim() : ''
      if (typed) value = { id: null, value: typed, abbreviation: '' }
    } else if (selected) {
      value = (values || []).find((v) => String(v.id) === String(selected) && String(v.propertyConfigurationId) === String(config.id)) || null
    }

    if (!value) {
      if (config.mandatory) result.missing.push(config)
      tokens[config.key] = ''
      continue
    }

    const text = segmentText(config, value)
    tokens[config.key] = text
    result.properties[config.key] = {
      configurationId: config.id,
      name: config.name,
      code: config.code,
      valueId: value.id,
      value: value.value,
      abbreviation: value.abbreviation || '',
    }
    if (config.includeInName !== false && text) {
      result.segments.push({ key: config.key, name: config.name, text })
    }
  }

  let raw
  if (rule.template && rule.template.trim()) {
    // Properties excluded from the name must not appear through the template either.
    for (const c of configs) if (c.includeInName === false) tokens[c.key] = ''
    raw = renderTemplate(rule.template, tokens)
  } else {
    const parts = result.segments.map((s) => s.text)
    if (rule.prefix) parts.unshift(rule.prefix)
    raw = parts.join(rule.separator ?? ' ')
  }

  const caseMode = rule.case || settings.defaultNameCase || 'upper'
  result.description = applyCase(tidy(raw), caseMode)

  const maxLength = Number(rule.maxLength || settings.maxDescriptionLength || 0)
  if (maxLength && result.description.length > maxLength) {
    result.warnings.push(
      `Description is ${result.description.length} characters; the configured limit is ${maxLength}.`,
    )
  }
  return result
}

/** Signature used to detect two parts with the same property combination. */
export function selectionSignature(materialTypeId, properties = {}) {
  const pairs = Object.keys(properties)
    .sort()
    .map((k) => `${k}=${properties[k]?.valueId ?? properties[k]?.value ?? properties[k]}`)
  return `${materialTypeId}|${pairs.join('|')}`
}
