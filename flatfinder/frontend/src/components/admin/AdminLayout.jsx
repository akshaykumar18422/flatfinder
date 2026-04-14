import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const navItems = [
  {
    to: '/admin/overview',
    label: 'Overview',
    desc: 'Platform snapshot and quick actions',
  },
  {
    to: '/admin/users',
    label: 'Users',
    desc: 'Review member accounts and roles',
  },
  {
    to: '/admin/flats',
    label: 'Flats',
    desc: 'Track active listings and remove bad data',
  },
  {
    to: '/admin/bookings',
    label: 'Bookings',
    desc: 'Approve or cancel tenant requests',
  },
]

export default function AdminLayout() {
  const { user } = useAuth()
  const firstName = user?.name?.trim() ? user.name.trim().split(' ')[0] : 'Admin'

  return (
    <div className="bg-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-primary-600">Admin Console</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mt-3">
              FlatFinder control center
            </h1>
            <p className="text-slate-500 mt-3 max-w-2xl">
              Manage listings, members, and booking activity from one clean workspace.
            </p>
          </div>

          <div className="rounded-3xl bg-slate-900 text-white p-5 sm:p-6 shadow-lg shadow-slate-900/10">
            <div className="text-sm text-slate-300">Signed in as</div>
            <div className="font-semibold text-xl mt-1">{firstName}</div>
            <div className="text-sm text-slate-300 mt-1">{user?.email}</div>
            <div className="inline-flex items-center mt-4 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-100">
              {user?.role || 'admin'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[280px,1fr] gap-6 items-start">
          <aside className="card p-3 lg:sticky lg:top-24">
            <div className="px-3 pt-2 pb-3 border-b border-slate-100">
              <div className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                Navigation
              </div>
              <div className="text-sm text-slate-500 mt-2">
                Four dedicated admin pages for daily operations.
              </div>
            </div>

            <nav className="mt-3 space-y-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => (
                    `block rounded-2xl px-4 py-3 transition-colors ${
                      isActive ? 'bg-primary-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
                    }`
                  )}
                >
                  {({ isActive }) => (
                    <>
                      <div className="font-semibold">{item.label}</div>
                      <div className={`text-xs mt-1 ${isActive ? 'text-primary-100' : 'text-slate-400'}`}>
                        {item.desc}
                      </div>
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
          </aside>

          <div className="min-w-0">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}
