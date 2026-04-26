import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'

import { useAuth } from '../context/AuthContext'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { register, user } = useAuth()
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
  })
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
      await register(form)
      navigate('/login')
    } catch (requestError) {
      setError(requestError.response?.data?.detail || 'Unable to register this account.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-10">
      <div className="w-full max-w-3xl panel grid overflow-hidden lg:grid-cols-[0.9fr_1.1fr]">
        <div className="bg-gradient-to-br from-cyan-400/20 via-slate-950/20 to-amber-400/20 p-8">
          <p className="chip mb-5">New Employee</p>
          <h1 className="font-display text-5xl text-white">Create a User Account</h1>
          <p className="mt-4 text-slate-300">
            Registered users can log into the simulated inbox, interact with phishing campaigns, and review their personal risk history.
          </p>
        </div>

        <form className="space-y-5 p-8" onSubmit={handleSubmit}>
          <div>
            <label className="label" htmlFor="full_name">Full Name</label>
            <input
              id="full_name"
              className="input"
              value={form.full_name}
              onChange={(event) => setForm((current) => ({ ...current, full_name: event.target.value }))}
              required
            />
          </div>

          <div>
            <label className="label" htmlFor="email">Email</label>
            <input
              id="email"
              className="input"
              type="email"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              required
            />
          </div>

          <div>
            <label className="label" htmlFor="password">Password</label>
            <input
              id="password"
              className="input"
              type="password"
              minLength="8"
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              required
            />
          </div>

          {error && <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{error}</div>}

          <button type="submit" className="btn-primary w-full" disabled={submitting}>
            {submitting ? 'Creating Account...' : 'Register User'}
          </button>

          <p className="text-sm text-slate-300">
            Already registered?{' '}
            <Link className="font-semibold text-cyan-200 hover:text-cyan-100" to="/login">
              Return to login
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
