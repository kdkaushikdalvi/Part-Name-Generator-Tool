import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { listParts } from '@/services/partService'
import { getRecentActivity } from '@/services/approvalService'
import { getErrorMessage } from '@/services/api'
import { PART_STATUS } from '@/config/constants'

/**
 * Shared parts list so the master list, approvals, search and dashboard
 * stay consistent after any save / approval. Call refresh() after mutations.
 */
const PartsContext = createContext(null)

export function PartsProvider({ children }) {
  const [parts, setParts] = useState([])
  const [activity, setActivity] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    try {
      const [p, a] = await Promise.all([listParts(), getRecentActivity(10)])
      setParts(p)
      setActivity(a)
      setError(null)
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const value = useMemo(
    () => ({
      parts,
      activity,
      loading,
      error,
      refresh,
      pendingCount: parts.filter((p) => p.status === PART_STATUS.PENDING).length,
    }),
    [parts, activity, loading, error, refresh],
  )
  return <PartsContext.Provider value={value}>{children}</PartsContext.Provider>
}

export function useParts() {
  const ctx = useContext(PartsContext)
  if (!ctx) throw new Error('useParts must be used inside PartsProvider')
  return ctx
}
