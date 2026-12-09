import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  getErrorMessage,
  materialGroupsApi,
  materialSubGroupsApi,
  materialTypesApi,
  propertyConfigurationsApi,
  propertyValuesApi,
  uomsApi,
} from '@/services/api'

/** Caches master data used across screens; call reload() after editing it. */
const MasterDataContext = createContext(null)

const EMPTY = {
  materialTypes: [],
  propertyConfigurations: [],
  propertyValues: [],
  materialGroups: [],
  materialSubGroups: [],
  uoms: [],
}

const byId = (list) => Object.fromEntries(list.map((x) => [String(x.id), x]))

export function MasterDataProvider({ children }) {
  const [data, setData] = useState(EMPTY)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const reload = useCallback(async () => {
    try {
      const [materialTypes, propertyConfigurations, propertyValues, materialGroups, materialSubGroups, uoms] =
        await Promise.all([
          materialTypesApi.list(),
          propertyConfigurationsApi.list(),
          propertyValuesApi.list(),
          materialGroupsApi.list(),
          materialSubGroupsApi.list(),
          uomsApi.list(),
        ])
      setData({ materialTypes, propertyConfigurations, propertyValues, materialGroups, materialSubGroups, uoms })
      setError(null)
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const value = useMemo(() => {
    const maps = {
      materialTypeById: byId(data.materialTypes),
      groupById: byId(data.materialGroups),
      subGroupById: byId(data.materialSubGroups),
      uomById: byId(data.uoms),
    }
    return {
      ...data,
      ...maps,
      loading,
      error,
      reload,
      materialTypeLabel: (id) => {
        const m = maps.materialTypeById[String(id)]
        return m ? `${m.code} – ${m.name}` : '—'
      },
      groupLabel: (id) => maps.groupById[String(id)]?.name ?? '—',
      subGroupLabel: (id) => maps.subGroupById[String(id)]?.name ?? '—',
      uomLabel: (id) => maps.uomById[String(id)]?.code ?? '—',
    }
  }, [data, loading, error, reload])

  return <MasterDataContext.Provider value={value}>{children}</MasterDataContext.Provider>
}

export function useMasterData() {
  const ctx = useContext(MasterDataContext)
  if (!ctx) throw new Error('useMasterData must be used inside MasterDataProvider')
  return ctx
}
