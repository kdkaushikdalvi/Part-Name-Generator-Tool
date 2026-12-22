import { Suspense, useEffect, useState } from 'react'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { PageLoader } from '@/components/common/States'
import { Outlet, useLocation } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { useParts } from '@/context/PartsContext'
import { useMasterData } from '@/context/MasterDataContext'
import { Button } from '@/components/ui/button'

const COLLAPSE_KEY = 'png.sidebarCollapsed'

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1')
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pendingCount, activity, error: partsError, refresh } = useParts()
  const { error: masterError, reload } = useMasterData()
  const { pathname } = useLocation()

  useEffect(() => setMobileOpen(false), [pathname])

  const toggle = () => {
    setCollapsed((c) => {
      localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1')
      return !c
    })
  }
  const connectionError = partsError || masterError

  return (
    <div className="flex h-full">
      <Sidebar
        collapsed={collapsed}
        onToggle={toggle}
        mobileOpen={mobileOpen}
        onNavigate={() => setMobileOpen(false)}
        pendingCount={pendingCount}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header onMenuClick={() => setMobileOpen(true)} pendingCount={pendingCount} activity={activity} />
        {connectionError && (
          <div className="flex items-center gap-3 border-b border-red-200 bg-red-50 px-6 py-2 text-sm text-red-800">
            <AlertTriangle className="size-4 shrink-0" />
            <span className="flex-1">{connectionError}</span>
            <Button size="sm" variant="outline" onClick={() => { refresh(); reload() }}>Retry</Button>
          </div>
        )}
        <main className="scroll-thin flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[1440px] p-4 md:p-5 lg:p-6">
            <ErrorBoundary resetKey={pathname}>
              <Suspense fallback={<PageLoader />}>
                <Outlet />
              </Suspense>
            </ErrorBoundary>
          </div>
        </main>
      </div>
    </div>
  )
}
