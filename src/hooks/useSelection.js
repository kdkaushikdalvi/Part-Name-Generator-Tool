import { useCallback, useState } from 'react'

/** Multi-row checkbox selection by id. */
export function useSelection() {
  const [selectedIds, setSelectedIds] = useState(() => new Set())
  const toggle = useCallback((row) => {
    setSelectedIds((s) => {
      const n = new Set(s)
      n.has(row.id) ? n.delete(row.id) : n.add(row.id)
      return n
    })
  }, [])
  const toggleAll = useCallback((rows, checked) => {
    setSelectedIds((s) => {
      const n = new Set(s)
      rows.forEach((r) => (checked ? n.add(r.id) : n.delete(r.id)))
      return n
    })
  }, [])
  const clear = useCallback(() => setSelectedIds(new Set()), [])
  return { selectedIds, toggle, toggleAll, clear }
}
