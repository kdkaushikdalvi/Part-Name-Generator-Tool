import { useNavigate } from 'react-router-dom'
import { Bell, ChevronDown, LogOut, Menu, Settings, UserCog, Check, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Breadcrumbs } from './Breadcrumbs'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/context/AuthContext'
import { ROLE_LABELS, HISTORY_ACTION_LABELS } from '@/config/constants'
import { relativeTime } from '@/utils/date'
import { useParts } from '@/context/PartsContext'
import { useMasterData } from '@/context/MasterDataContext'

function initials(name = '') {
  return name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
}

export function Header({ onMenuClick, pendingCount, activity = [] }) {
  const { currentUser, users, switchUser, reloadUsers } = useAuth()
  const { refresh } = useParts()
  const { reload } = useMasterData()
  const navigate = useNavigate()
  const [clearingCache, setClearingCache] = useState(false)

  const clearCache = async () => {
    if (clearingCache) return
    setClearingCache(true)
    try {
      if ('caches' in window) {
        const cacheNames = await window.caches.keys()
        await Promise.all(cacheNames.map((name) => window.caches.delete(name)))
      }
      await Promise.all([refresh(), reload(), reloadUsers()])
      toast.success('App cache cleared and data refreshed.')
    } catch {
      toast.error('Could not clear the app cache. Please try again.')
    } finally {
      setClearingCache(false)
    }
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-slate-200/80 bg-white/95 px-4 lg:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenuClick} aria-label="Open menu">
        <Menu />
      </Button>
      <div className="min-w-0 flex-1">
        <Breadcrumbs />
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
            <Bell />
            {pendingCount > 0 && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-amber-500 ring-2 ring-white" />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-80">
          <DropdownMenuLabel>Notifications</DropdownMenuLabel>
          <DropdownMenuItem onSelect={() => navigate('/approvals/pending')}>
            <Bell />
            <span className="flex-1">{pendingCount} part(s) awaiting approval</span>
          </DropdownMenuItem>
          {activity.length > 0 && <DropdownMenuSeparator />}
          {activity.slice(0, 5).map((a) => (
            <DropdownMenuItem key={a.id} onSelect={() => navigate('/parts')} className="items-start">
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px]">
                  <span className="font-medium">{a.partCode}</span> {HISTORY_ACTION_LABELS[a.action]?.toLowerCase()} by {a.userName}
                </div>
                <div className="text-[11px] text-muted-foreground">{relativeTime(a.timestamp)}</div>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 hover:bg-accent">
            <span className="flex size-8 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-800">
              {initials(currentUser?.name)}
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-[13px] font-medium leading-tight">{currentUser?.name || '—'}</span>
              <span className="block text-[11px] leading-tight text-muted-foreground">{ROLE_LABELS[currentUser?.role] || ''}</span>
            </span>
            <ChevronDown className="hidden size-4 text-muted-foreground sm:block" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-64">
          <DropdownMenuLabel>
            <div className="text-sm font-semibold text-foreground">{currentUser?.name}</div>
            <div className="font-normal">{currentUser?.email}</div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuLabel className="flex items-center gap-1.5"><UserCog className="size-3.5" /> Switch user (demo)</DropdownMenuLabel>
          {users.filter((u) => u.active !== false).map((u) => (
            <DropdownMenuItem key={u.id} onSelect={() => switchUser(u.id)}>
              <span className="flex-1">
                {u.name} <span className="text-xs text-muted-foreground">· {ROLE_LABELS[u.role]}</span>
              </span>
              {String(u.id) === String(currentUser?.id) && <Check />}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => navigate('/settings')}>
            <Settings /> Settings
          </DropdownMenuItem>
          <DropdownMenuItem disabled={clearingCache} onSelect={clearCache}>
            <RefreshCw className={clearingCache ? 'animate-spin' : ''} />
            {clearingCache ? 'Refreshing…' : 'Refresh'}
          </DropdownMenuItem>
          <DropdownMenuItem disabled>
            <LogOut /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
