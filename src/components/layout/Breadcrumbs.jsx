import { Link, matchPath, useLocation } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'
import { BREADCRUMBS } from '@/config/navigation'

export function Breadcrumbs() {
  const { pathname } = useLocation()
  const match = [...BREADCRUMBS].reverse().find((b) => matchPath({ path: b.path, end: true }, pathname)) || BREADCRUMBS[0]
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px] text-muted-foreground">
      <Link to="/" className="hover:text-foreground" aria-label="Home">
        <Home className="size-3.5" />
      </Link>
      {match.trail.map((label, i) => (
        <span key={label + i} className="flex min-w-0 items-center gap-1.5">
          <ChevronRight className="size-3.5 shrink-0" />
          <span className={i === match.trail.length - 1 ? 'truncate font-medium text-foreground' : 'truncate'}>{label}</span>
        </span>
      ))}
    </nav>
  )
}
