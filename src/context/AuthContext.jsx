import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { usersApi } from '@/services/api'

/**
 * Simulated sign-in. JSON Server has no authentication, so the active user is
 * chosen from the `users` collection and remembered in localStorage. Roles drive
 * permissions (see utils/permissions.js).
 */
const AuthContext = createContext(null)
const STORAGE_KEY = 'png.currentUserId'

export function AuthProvider({ children }) {
  const [users, setUsers] = useState([])
  const [currentUserId, setCurrentUserId] = useState(() => localStorage.getItem(STORAGE_KEY) || '1')
  const [loading, setLoading] = useState(true)

  const reloadUsers = useCallback(async () => {
    try {
      setUsers(await usersApi.list())
    } catch {
      /* surfaced by the app-level connection banner */
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reloadUsers()
  }, [reloadUsers])

  const switchUser = useCallback((id) => {
    localStorage.setItem(STORAGE_KEY, String(id))
    setCurrentUserId(String(id))
  }, [])

  const currentUser = useMemo(() => {
    const active = users.filter((u) => u.active !== false)
    return active.find((u) => String(u.id) === String(currentUserId)) || active[0] || null
  }, [users, currentUserId])

  return (
    <AuthContext.Provider value={{ users, currentUser, switchUser, reloadUsers, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
