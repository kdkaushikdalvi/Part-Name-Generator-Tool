import { useCallback, useEffect, useRef, useState } from 'react'
import { getErrorMessage } from '@/services/api'

/** Runs an async loader on mount / when deps change. Returns { data, loading, error, reload, setData }. */
export function useAsync(loader, deps = [], { initialData = null } = {}) {
  const [data, setData] = useState(initialData)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const callId = useRef(0)

  const run = useCallback(async ({ silent = false } = {}) => {
    const id = ++callId.current
    if (!silent) setLoading(true)
    setError(null)
    try {
      const result = await loader()
      if (id === callId.current) setData(result)
      return result
    } catch (e) {
      if (id === callId.current) setError(getErrorMessage(e))
    } finally {
      if (id === callId.current) setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => {
    run()
  }, [run])

  return { data, loading, error, reload: run, setData }
}
