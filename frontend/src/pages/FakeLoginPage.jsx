import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import api from '../api/axios'

export default function FakeLoginPage() {
  const { token } = useParams()
  const navigate = useNavigate()
  const [pageData, setPageData] = useState(null)
  const [form, setForm] = useState({ username: '', password: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/track/click', { params: { token } })
      .then(({ data }) => {
        setPageData(data)
        setForm((current) => ({ ...current, username: data.employee_email }))
      })
      .catch((requestError) => {
        setError(requestError.response?.data?.detail || 'This simulation link is no longer available.')
      })
  }, [token])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const { data } = await api.post('/track/credentials', {
        token,
        username: form.username,
        password: form.password,
      })
      navigate(`/awareness/${token}`, { state: { awareness: data } })
    } catch (requestError) {
      setError(requestError.response?.data?.detail || 'Unable to process this sign-in attempt.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden panel lg:grid-cols-[1.05fr_0.95fr]">
        <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950/70 p-10">
          <p className="chip mb-5">Protected Access</p>
          <h1 className="font-display text-5xl text-white">{pageData?.fake_page_title || 'Secure Portal'}</h1>
          <p className="mt-5 max-w-lg text-slate-300">
            Please verify your identity to review the latest account security notice and continue to internal services.
          </p>
          {pageData && (
            <div className="mt-8 rounded-[2rem] border border-white/10 bg-white/5 p-6">
              <p className="label">Linked Message</p>
              <p className="font-semibold text-white">{pageData.email_subject}</p>
              <p className="mt-3 text-sm text-slate-400">{pageData.campaign_name}</p>
            </div>
          )}
        </div>

        <div className="p-10">
          <p className="label">Single Sign-On</p>
          <h2 className="text-3xl font-bold text-white">Employee Login</h2>
          <p className="mt-3 text-sm text-slate-400">
            Use your corporate username and password to proceed.
          </p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="label" htmlFor="username">Username</label>
              <input
                id="username"
                className="input"
                value={form.username}
                onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))}
                required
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
                required
              />
            </div>

            {error && <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{error}</div>}

            <button type="submit" className="btn-primary w-full" disabled={submitting || !pageData}>
              {submitting ? 'Verifying...' : 'Sign In'}
            </button>
          </form>

          <Link className="mt-5 inline-flex text-sm font-semibold text-cyan-200 hover:text-cyan-100" to="/login">
            Return to platform login
          </Link>
        </div>
      </div>
    </div>
  )
}
