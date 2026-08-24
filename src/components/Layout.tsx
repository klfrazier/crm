import { NavLink, Outlet, useLocation } from 'react-router-dom'
import clsx from 'clsx'
import {
  IconDashboard,
  IconBuilding,
  IconUsers,
  IconBriefcase,
  IconPipeline,
} from './Icons'

const NAV = [
  { to: '/', label: 'Dashboard', icon: IconDashboard, end: true },
  { to: '/organizations', label: 'Organizations', icon: IconBuilding, end: false },
  { to: '/contacts', label: 'Contacts', icon: IconUsers, end: false },
  { to: '/deals', label: 'Deals', icon: IconBriefcase, end: false },
  { to: '/pipeline', label: 'Pipeline', icon: IconPipeline, end: false },
]

export function Layout() {
  const location = useLocation()
  const isPipeline = location.pathname === '/pipeline'
  return (
    <div className="flex min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-ink-950">
        <div className="flex items-center gap-3 px-5 pb-6 pt-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-amber text-base font-black text-ink-950">
            P
          </div>
          <div>
            <p className="text-sm font-bold leading-tight text-white">Personal CRM</p>
            <p className="text-[11px] font-medium text-ink-500">Local · No account needed</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors',
                  isActive
                    ? 'bg-brand-amber/15 text-brand-amber'
                    : 'text-ink-400 hover:bg-white/5 hover:text-ink-100',
                )
              }
            >
              <Icon width={18} height={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 px-5 py-4">
          <p className="text-[11px] font-medium leading-relaxed text-ink-500">
            Data is stored on this machine
            <br />
            in a local SQLite database.
          </p>
        </div>
      </aside>

      <main className="ml-60 min-w-0 flex-1">
        <div className={clsx('px-8 py-8', isPipeline ? 'w-full' : 'mx-auto max-w-[1400px]')}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
