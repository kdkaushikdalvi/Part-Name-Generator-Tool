import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { settingsApi } from '@/services/api'

const SettingsContext = createContext(null)

const DEFAULTS = {
  appName: 'Part Name Generator',
  companyName: '',
  defaultNameCase: 'upper',
  maxDescriptionLength: 40,
  preventDuplicateDescriptions: true,
  requireRejectRemarks: true,
  requireApproveRemarks: false,
  allowEditApproved: false,
  allowSelfApproval: true,
  deletableStatuses: ['PENDING', 'REJECTED'],
  pageSize: 10,
  bocPrefix: 'BOC',
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULTS)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const reload = useCallback(async () => {
    try {
      const data = await settingsApi.get()
      setSettings({ ...DEFAULTS, ...data })
      setError(null)
    } catch (e) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const updateSettings = useCallback(async (patch) => {
    const next = { ...settings, ...patch }
    const saved = await settingsApi.update(next)
    setSettings({ ...DEFAULTS, ...saved })
    return saved
  }, [settings])

  return (
    <SettingsContext.Provider value={{ settings, loading, error, reload, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider')
  return ctx
}
