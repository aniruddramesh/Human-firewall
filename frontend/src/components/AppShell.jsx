import { NavLink } from 'react-router-dom'

import { useAuth } from '../context/AuthContext'

const linksByRole = {
  admin: [
    { to: '/admin', label: 'Dashboard' },
    { to: '/admin/campaigns', label: 'Campaign Builder' },
  ],
  user: [
    { to: '/inbox', label: 'Inbox' },
    { to: '/risk', label: 'Risk Report' },
  ],
}

export default function AppShell({ children }) {
  const { user, logout } = useAuth()
  const links = linksByRole[user?.role] ?? []

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-7xl flex-col gap-6 lg:flex-row">
        <aside className="panel overflow-hidden lg:w-80">
          <div className="border-b border-white/10 bg-gradient-to-br from-cyan-400/20 via-transparent to-amber-400/15 p-7">
            <p className="chip mb-4">Security Simulation</p>
            <h1 className="font-display text-4xl text-white">Human Firewall</h1>
            <p className="mt-3 text-sm text-slate-300">
              Monitor phishing behavior, risk posture, and training outcomes from one local platform.
            </p>
          </div>

          <div className="space-y-6 p-6">
            <div>
              <p className="label">Signed In</p>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <p className="font-semibold text-white">{user?.full_name}</p>
                <p className="mt-1 text-sm text-slate-400">{user?.email}</p>
                <p className="mt-3 chip">{user?.role}</p>
              </div>
            </div>

            <nav className="space-y-2">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `block rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-amber-400 text-slate-950'
                        : 'border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            <button type="button" className="btn-secondary w-full" onClick={logout}>
              Sign Out
            </button>
          </div>
        </aside>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  )
}
