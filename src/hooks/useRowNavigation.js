import { useEffect } from 'react'
import { useHotkey } from './useHotkey'

/** Arrow Up / Down moves the active row within `rows` (ignored while typing). */
export function useRowNavigation(rows, activeId, setActiveId) {
  useHotkey('ArrowDown', () => move(1), { enabled: rows.length > 0 })
  useHotkey('ArrowUp', () => move(-1), { enabled: rows.length > 0 })

  function move(delta) {
    const idx = rows.findIndex((r) => String(r.id) === String(activeId))
    const next = rows[Math.min(rows.length - 1, Math.max(0, idx === -1 ? 0 : idx + delta))]
    if (next) setActiveId(next.id)
  }

  // Drop the active row when it is no longer visible.
  useEffect(() => {
    if (activeId != null && !rows.some((r) => String(r.id) === String(activeId))) setActiveId(null)
  }, [rows, activeId, setActiveId])
}
