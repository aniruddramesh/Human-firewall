import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'

import { useAuth } from '../context/AuthContext'

const demoAccounts = [
  { role: 'Admin', email: 'admin@humanfirewall.example.com', password: 'Admin@123' },
  { role: 'User', email: 'alice@humanfirewall.example.com', password: 'User@1234' },
  { role: 'User', email: 'bob@humanfirewall.example.com', password: 'User@1234' },
]

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, user } = useAuth()
  const [form, setForm] = useState({ email: demoAccounts[0].email, password: demoAccounts[0].password })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/inbox'} replace />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const loggedInUser = await login(form.email, form.password)
      navigate(loggedInUser.role === 'admin' ? '/admin' : '/inbox')
    } catch (requestError) {
      setError(requestError.response?.data?.detail || 'Unable to sign in with those credentials.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden border-r border-white/10 lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(244,162,97,0.28),transparent_0,transparent_32%),radial-gradient(circle_at_75%_15%,rgba(34,211,238,0.22),transparent_0,transparent_28%)]" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <div>
            <p className="chip mb-6">Local Phishing Lab</p>
            <h1 className="max-w-xl font-display text-6xl leading-tight text-white">
              Train people to recognize the social engineering patterns attackers rely on.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-slate-300">
              Human Firewall simulates inbox phishing, captures risky behavior, and turns it into a clear training signal for defenders.
            </p>
          </div>

          <div className="panel max-w-xl p-8">
            <p className="label">Simulation Coverage</p>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-3xl font-extrabold text-cyan-200">Open</p>
                <p className="mt-2 text-sm text-slate-400">Track inbox opens through the app inbox.</p>
              </div>
              <div>
                <p className="text-3xl font-extrabold text-amber-200">Click</p>
                <p className="mt-2 text-sm text-slate-400">Measure who visits the fake credential page.</p>
              </div>
              <div>
                <p className="text-3xl font-extrabold text-rose-200">Capture</p>
                <p className="mt-2 text-sm text-slate-400">Store demo credentials and teach the warning signs.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-xl space-y-6">
          <div>
            <p className="chip mb-4">Authentication</p>
            <h2 className="font-display text-5xl text-white">Sign In</h2>
            <p className="mt-3 text-slate-300">
              Use the seeded demo accounts below or register a new user account.
            </p>
          </div>

          <form className="panel space-y-5 p-8" onSubmit={handleSubmit}>
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input
                id="email"
                className="input"
                type="email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              />
            </div>

            <div>
              <label className="label" htmlFor="password">Password</label>
              <input
                id="password"
                className="input"
                type="password"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              />
            </div>

            {error && <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{error}</div>}

            <button type="submit" className="btn-primary w-full" disabled={submitting}>
              {submitting ? 'Signing In...' : 'Access Platform'}
            </button>
          </form>

          <div className="panel p-6">
            <p className="label">Seeded Accounts</p>
            <div className="space-y-3">
              {demoAccounts.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left hover:bg-white/10"
                  onClick={() => setForm({ email: account.email, password: account.password })}
                >
                  <div>
                    <p className="font-semibold text-white">{account.role}</p>
                    <p className="text-sm text-slate-400">{account.email}</p>
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-200">
                    {account.password}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-sm text-slate-300">
            Need a new employee account?{' '}
            <Link className="font-semibold text-cyan-200 hover:text-cyan-100" to="/register">
              Register here
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}
