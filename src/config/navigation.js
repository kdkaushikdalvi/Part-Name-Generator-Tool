import {
  BadgeCheck,
  ClipboardList,
  Clock,
  LayoutDashboard,
  ScanSearch,
  Settings,
  Wand2,
  Layers,
} from 'lucide-react'

export const NAV_SECTIONS = [
  {
    title: 'Parts',
    items: [
      { label: 'Part Name Generator', path: '/generator', icon: Wand2 },
      { label: 'Pending Approvals', path: '/approvals/pending', icon: Clock, badge: 'pending' },
      { label: 'Part Master List', path: '/parts', icon: ClipboardList },
      { label: 'Approved Parts', path: '/approvals/approved', icon: BadgeCheck },
      { label: 'Part Code Search', path: '/search', icon: ScanSearch },
    ],
  },
  {
    title: 'Master Data',
    items: [
      { label: 'Settings', path: '/settings', icon: Settings },
      { label: 'Overview', path: '/overview', icon: LayoutDashboard },
    ],
  },
]

/** Breadcrumb labels by path prefix (longest match wins). */
export const BREADCRUMBS = [
  { path: '/overview', trail: ['Overview'] },
  { path: '/generator', trail: ['Parts', 'Part Name Generator'] },
  { path: '/parts', trail: ['Parts', 'Part Master List'] },
  { path: '/parts/:id/edit', trail: ['Parts', 'Part Master List', 'Edit Part'] },
  { path: '/approvals/pending', trail: ['Parts', 'Pending Approvals'] },
  { path: '/approvals/approved', trail: ['Parts', 'Approved Parts'] },
  { path: '/search', trail: ['Parts', 'Part Code Search'] },
  { path: '/settings', trail: ['Master Data', 'Settings'] },
]

export const APP_ICON = Layers
