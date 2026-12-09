import {
  BadgeCheck,
  Boxes,
  ClipboardList,
  Clock,
  FolderTree,
  LayoutDashboard,
  Ruler,
  ScanSearch,
  Settings,
  Wand2,
  Layers,
} from 'lucide-react'

export const NAV_SECTIONS = [
  {
    title: 'Overview',
    items: [{ label: 'Dashboard', path: '/', icon: LayoutDashboard }],
  },
  {
    title: 'Parts',
    items: [
      { label: 'Part Name Generator', path: '/generator', icon: Wand2 },
      { label: 'Part Master List', path: '/parts', icon: ClipboardList },
      { label: 'Pending Approvals', path: '/approvals/pending', icon: Clock, badge: 'pending' },
      { label: 'Approved Parts', path: '/approvals/approved', icon: BadgeCheck },
      { label: 'Part Code Search', path: '/search', icon: ScanSearch },
    ],
  },
  {
    title: 'Master Data',
    items: [
      { label: 'Material Groups', path: '/master/material-groups', icon: Boxes },
      { label: 'Material Sub Groups', path: '/master/material-sub-groups', icon: FolderTree },
      { label: 'UOM Management', path: '/master/uoms', icon: Ruler },
      { label: 'Settings', path: '/settings', icon: Settings },
    ],
  },
]

/** Breadcrumb labels by path prefix (longest match wins). */
export const BREADCRUMBS = [
  { path: '/', trail: ['Dashboard'] },
  { path: '/generator', trail: ['Parts', 'Part Name Generator'] },
  { path: '/parts', trail: ['Parts', 'Part Master List'] },
  { path: '/parts/:id/edit', trail: ['Parts', 'Part Master List', 'Edit Part'] },
  { path: '/approvals/pending', trail: ['Parts', 'Pending Approvals'] },
  { path: '/approvals/approved', trail: ['Parts', 'Approved Parts'] },
  { path: '/search', trail: ['Parts', 'Part Code Search'] },
  { path: '/master/material-groups', trail: ['Master Data', 'Material Groups'] },
  { path: '/master/material-sub-groups', trail: ['Master Data', 'Material Sub Groups'] },
  { path: '/master/uoms', trail: ['Master Data', 'UOM Management'] },
  { path: '/settings', trail: ['Master Data', 'Settings'] },
]

export const APP_ICON = Layers
