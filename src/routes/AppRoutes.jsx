import { lazy, Suspense } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { EmptyState, PageLoader } from '@/components/common/States'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

const Dashboard = lazy(() => import('@/pages/Dashboard'))
const PartNameGenerator = lazy(() => import('@/pages/PartNameGenerator'))
const PartMasterList = lazy(() => import('@/pages/PartMasterList'))
const PendingApprovals = lazy(() => import('@/pages/PendingApprovals'))
const ApprovedParts = lazy(() => import('@/pages/ApprovedParts'))
const PartSearch = lazy(() => import('@/pages/PartSearch'))
const MaterialGroups = lazy(() => import('@/pages/MaterialGroups'))
const MaterialSubGroups = lazy(() => import('@/pages/MaterialSubGroups'))
const UOMManagement = lazy(() => import('@/pages/UOMManagement'))
const Settings = lazy(() => import('@/pages/Settings'))

function NotFound() {
  return (
    <Card>
      <EmptyState title="Page not found" description="The page you are looking for does not exist." action={<Button asChild variant="outline"><Link to="/">Go to Dashboard</Link></Button>} />
    </Card>
  )
}

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="generator" element={<PartNameGenerator />} />
          <Route path="parts" element={<PartMasterList />} />
          <Route path="parts/:id/edit" element={<PartNameGenerator />} />
          <Route path="approvals/pending" element={<PendingApprovals />} />
          <Route path="approvals/approved" element={<ApprovedParts />} />
          <Route path="search" element={<PartSearch />} />
          <Route path="master/material-groups" element={<MaterialGroups />} />
          <Route path="master/material-sub-groups" element={<MaterialSubGroups />} />
          <Route path="master/uoms" element={<UOMManagement />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
