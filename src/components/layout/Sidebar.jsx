import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { ChevronsLeft, ChevronsRight, Moon, Sun } from 'lucide-react'
import { NAV_SECTIONS, APP_ICON as AppIcon } from '@/config/navigation'
import { cn } from '@/utils/cn'
import { useSettings } from '@/context/SettingsContext'

export function Sidebar({ collapsed, onToggle, mobileOpen, onNavigate, pendingCount }) {
  const { settings } = useSettings()
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('png.theme') === 'dark')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    localStorage.setItem('png.theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" onClick={onNavigate} />}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex flex-col bg-sidebar text-sidebar-foreground transition-[width,transform] duration-200 lg:static lg:translate-x-0',
          collapsed ? 'lg:w-16' : 'lg:w-60',
          'w-60',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className={cn('flex h-16 items-center gap-2.5 border-b border-sidebar-border px-4', collapsed && 'lg:justify-center lg:px-0')}>
          <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-blue-600 text-white">
            <AppIcon className="size-4.5" />
          </div>
          <div className={cn('min-w-0', collapsed && 'lg:hidden')}>
            <div className="truncate text-sm font-semibold text-white">{settings.appName || 'Part Name Generator'}</div>
            <div className="truncate text-[11px] text-slate-400">{settings.companyName || 'Engineering'}</div>
          </div>
        </div>

        <nav className="sidebar-scroll flex-1 overflow-y-auto px-2 py-3">
          {NAV_SECTIONS.map((section) => (
            <div key={section.title} className="mb-4">
              <div className={cn('px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500', collapsed && 'lg:hidden')}>
                {section.title}
              </div>
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon
                  const badge = item.badge === 'pending' && pendingCount > 0 ? pendingCount : null
                  return (
                    <li key={item.path}>
                      <NavLink
                        to={item.path}
                        end={item.path === '/'}
                        onClick={onNavigate}
                        title={collapsed ? item.label : undefined}
                        className={({ isActive }) =>
                          cn(
                            'relative flex h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-all duration-150',
                            isActive
                              ? 'bg-sidebar-accent text-white before:absolute before:inset-y-1.5 before:left-0 before:w-[3px] before:rounded-r before:bg-blue-500'
                              : 'text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-white',
                            collapsed && 'lg:justify-center lg:px-0',
                          )
                        }
                      >
                        <Icon className="size-4 shrink-0" />
                        <span className={cn('flex-1 truncate', collapsed && 'lg:hidden')}>{item.label}</span>
                        {badge && (
                          <span
                            className={cn(
                              'rounded-full bg-amber-400/90 px-1.5 text-[10.5px] font-semibold leading-4 text-slate-900',
                              collapsed && 'lg:absolute lg:right-1 lg:top-1 lg:px-1',
                            )}
                          >
                            {badge}
                          </span>
                        )}
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setDarkMode((dark) => !dark)}
          title={collapsed ? `Switch to ${darkMode ? 'light' : 'dark'} theme` : undefined}
          aria-label={`Switch to ${darkMode ? 'light' : 'dark'} theme`}
          className={cn(
            'flex h-10 cursor-pointer items-center gap-2 border-t border-sidebar-border px-4 text-xs text-slate-400 transition-colors hover:bg-sidebar-accent/60 hover:text-white',
            collapsed && 'lg:justify-center lg:px-0',
          )}
        >
          {darkMode ? <Sun className="size-4 shrink-0" /> : <Moon className="size-4 shrink-0" />}
          <span className={cn(collapsed && 'lg:hidden')}>Theme · {darkMode ? 'Dark' : 'Light'}</span>
        </button>
        <button
          type="button"
          onClick={onToggle}
          className="hidden h-10 cursor-pointer items-center gap-2 border-t border-sidebar-border px-4 text-xs text-slate-400 hover:text-white lg:flex"
        >
          {collapsed ? <ChevronsRight className="mx-auto size-4" /> : (<><ChevronsLeft className="size-4" /> Collapse</>)}
        </button>
      </aside>
    </>
  )
}
