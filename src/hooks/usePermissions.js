import { useMemo } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useSettings } from '@/context/SettingsContext'
import { getPermissions } from '@/utils/permissions'

export function usePermissions() {
  const { currentUser } = useAuth()
  const { settings } = useSettings()
  return useMemo(() => getPermissions(currentUser, settings), [currentUser, settings])
}
