import { useCallback, useMemo, useState } from 'react'
import { useMasterData } from '@/context/MasterDataContext'
import { useSettings } from '@/context/SettingsContext'
import { generatePartName, getMaterialTypeConfigs, isTextInput } from '@/services/partNameService'
import { getNextPartCode } from '@/services/partCodeService'
import { getErrorMessage } from '@/services/api'

const EMPTY_CLASSIFICATION = { uomId: '', materialGroupId: '', materialSubGroupId: '' }

/**
 * State + behaviour for the Part Name Generator form.
 * Rendering lives in pages/PartNameGenerator; this hook stays UI-agnostic.
 */
export function usePartGenerator() {
  const master = useMasterData()
  const { settings } = useSettings()

  const [materialType, setMaterialType] = useState(null) // loaded via "Go"
  const [selections, setSelections] = useState({}) // { TYPE: valueId, L1: valueId, ... } – typed text for text-input properties
  const [classification, setClassification] = useState(EMPTY_CLASSIFICATION)
  const [partCode, setPartCode] = useState('')
  const [nextCode, setNextCode] = useState(null)
  const [codeLoading, setCodeLoading] = useState(false)
  const [codeError, setCodeError] = useState(null)
  const [showErrors, setShowErrors] = useState(false)

  const configs = useMemo(
    () => (materialType ? getMaterialTypeConfigs(master.propertyConfigurations, materialType.id) : []),
    [materialType, master.propertyConfigurations],
  )

  const generated = useMemo(
    () =>
      generatePartName({
        materialType,
        configurations: master.propertyConfigurations,
        values: master.propertyValues,
        selections,
        settings,
      }),
    [materialType, master.propertyConfigurations, master.propertyValues, selections, settings],
  )

  const refreshNextCode = useCallback(async (mt) => {
    if (!mt) return null
    setCodeLoading(true)
    setCodeError(null)
    try {
      const next = await getNextPartCode(mt)
      setNextCode(next.code)
      return next.code
    } catch (e) {
      setCodeError(getErrorMessage(e))
      return null
    } finally {
      setCodeLoading(false)
    }
  }, [])

  const defaultsFor = (mt) => ({
    uomId: mt?.defaultUomId ? String(mt.defaultUomId) : '',
    materialGroupId: mt?.defaultMaterialGroupId ? String(mt.defaultMaterialGroupId) : '',
    materialSubGroupId: mt?.defaultMaterialSubGroupId ? String(mt.defaultMaterialSubGroupId) : '',
  })

  /** "Go": load the form for a material type (new part). */
  const loadMaterialType = useCallback(
    (mt) => {
      setMaterialType(mt)
      setSelections({})
      setClassification(defaultsFor(mt))
      setPartCode('')
      setShowErrors(false)
      refreshNextCode(mt)
    },
    [refreshNextCode],
  )

  /** Load an existing part for editing. */
  const loadPart = useCallback((part, mt) => {
    setMaterialType(mt)
    const sel = {}
    const typedKeys = new Set(
      getMaterialTypeConfigs(master.propertyConfigurations, mt?.id).filter(isTextInput).map((c) => c.key),
    )
    for (const [key, v] of Object.entries(part.properties || {})) {
      if (typedKeys.has(key)) { if (v?.value) sel[key] = String(v.value) }
      else if (v?.valueId) sel[key] = v.valueId
    }
    setSelections(sel)
    setClassification({
      uomId: String(part.uomId ?? ''),
      materialGroupId: String(part.materialGroupId ?? ''),
      materialSubGroupId: String(part.materialSubGroupId ?? ''),
    })
    setPartCode(part.partCode)
    setNextCode(null)
    setShowErrors(false)
  }, [master.propertyConfigurations])

  const setSelection = useCallback((key, valueId) => {
    setSelections((s) => {
      const next = { ...s }
      if (valueId) next[key] = valueId
      else delete next[key]
      return next
    })
  }, [])

  const setClassificationField = useCallback((field, value) => {
    setClassification((c) => {
      const next = { ...c, [field]: value }
      if (field === 'materialGroupId') {
        // Sub group depends on group: clear it if it no longer belongs.
        const sub = master.subGroupById[String(c.materialSubGroupId)]
        if (!sub || String(sub.materialGroupId) !== String(value)) next.materialSubGroupId = ''
      }
      return next
    })
  }, [master.subGroupById])

  /** Validates mandatory properties, then assigns the next available code. */
  const generateCode = useCallback(async () => {
    if (generated.missing.length) {
      setShowErrors(true)
      return { ok: false, reason: `Select the mandatory properties first: ${generated.missing.map((m) => m.name).join(', ')}.` }
    }
    const code = await refreshNextCode(materialType)
    if (!code) return { ok: false, reason: 'Could not obtain the next part code.' }
    setPartCode(code)
    return { ok: true, code }
  }, [generated.missing, materialType, refreshNextCode])

  const resetForm = useCallback(() => {
    setSelections({})
    setClassification(defaultsFor(materialType))
    setPartCode('')
    setShowErrors(false)
    if (materialType) refreshNextCode(materialType)
  }, [materialType, refreshNextCode])

  const clearAll = useCallback(() => {
    setMaterialType(null)
    setSelections({})
    setClassification(EMPTY_CLASSIFICATION)
    setPartCode('')
    setNextCode(null)
    setShowErrors(false)
  }, [])

  const errors = useMemo(() => {
    const e = {}
    for (const m of generated.missing) e[m.key] = `${m.name} is required.`
    if (!partCode) e.partCode = 'Click "Generate Code" to assign a part code.'
    // Classification is not shown on the form: it comes from the material type's defaults.
    const fix = `Set a default in Settings → Material Types for ${materialType?.name ?? 'this material type'}.`
    if (!classification.uomId) e.uomId = `No default UOM. ${fix}`
    if (!classification.materialGroupId) e.materialGroupId = `No default material group. ${fix}`
    if (!classification.materialSubGroupId) e.materialSubGroupId = `No default material sub group. ${fix}`
    if (!generated.description) e.description = 'The description is generated from the selected properties.'
    return e
  }, [generated, partCode, classification, materialType])

  const isDirty = Object.keys(selections).length > 0 || !!partCode

  return {
    materialType,
    configs,
    selections,
    classification,
    partCode,
    setPartCode,
    nextCode,
    codeLoading,
    codeError,
    generated,
    errors,
    isValid: Object.keys(errors).length === 0,
    showErrors,
    setShowErrors,
    isDirty,
    loadMaterialType,
    loadPart,
    setSelection,
    setClassificationField,
    generateCode,
    refreshNextCode,
    resetForm,
    clearAll,
  }
}
