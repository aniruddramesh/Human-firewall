import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import api from '../api/axios'
import { formatDate, riskTone } from '../utils'

export default function UserInbox() {
  const [emails, setEmails] = useState([])
  const [risk, setRisk] = useState(null)
  const [activeEmail, setActiveEmail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [openingId, setOpeningId] = useState(null)
  const [error, setError] = useState('')

  const loadInbox = async () => {
    const { data } = await api.get('/user/inbox')
    setEmails(data)
  }

  const loadRisk = async () => {
    const { data } = await api.get('/user/risk')
    setRisk(data)
  }

  const loadPageData = async () => {
    setLoading(true)
    setError('')
    try {
      await Promise.all([loadInbox(), loadRisk()])
    } catch (requestError) {
      setError(requestError.response?.data?.detail || 'Unable to load your inbox.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPageData()
  }, [])

  const openEmail = async (emailId) => {
    setOpeningId(emailId)
    setError('')
    try {
      const { data } = await api.post(`/user/inbox/${emailId}/open`)
      setActiveEmail(data)
      await Promise.all([loadInbox(), loadRisk()])
    } catch (requestError) {
      setError(requestError.response?.data?.detail || 'Unable to open that email.')
    } finally {
      setOpeningId(null)
    }
  }

  if (loading) {
    return <div className="panel p-8 text-slate-300">Loading inbox...</div>
  }

  return (
    <div className="space-y-6">
      <section className="panel p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="chip mb-4">User Dashboard</p>
            <h2 className="font-display text-5xl text-white">Simulated Inbox</h2>
            <p className="mt-4 text-slate-300">
              Open your training emails, inspect the sender cues, and see how each action changes your phishing risk score.
            </p>
          </div>

          {risk && (
            <div className="rounded-[2rem] border border-white/10 bg-white/5 px-6 py-5">
              <p className="label">Current Risk</p>
              <div className="flex items-center gap-4">
                <span className={`rounded-full border px-4 py-2 text-sm font-bold uppercase tracking-[0.2em] ${riskTone(risk.overall_level)}`}>
                  {risk.overall_level}
                </span>
                <p className="text-3xl font-extrabold text-white">{risk.overall_score}</p>
              </div>
              <Link className="mt-4 inline-flex text-sm font-semibold text-cyan-200 hover:text-cyan-100" to="/risk">
                Open full risk report
              </Link>
            </div>
          )}
        </div>
      </section>

      {error && <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{error}</div>}

      <section className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
        <div className="panel p-6">
          <p className="label">Inbox</p>
          <div className="space-y-3">
            {emails.length === 0 && <p className="text-slate-400">No simulated emails have been delivered yet.</p>}
            {emails.map((email) => {
              const isActive = activeEmail?.id === email.id
              return (
                <button
                  key={email.id}
                  type="button"
                  className={`w-full rounded-[1.6rem] border px-4 py-4 text-left transition ${
                    isActive
                      ? 'border-cyan-300/50 bg-cyan-400/15'
                      : 'border-white/10 bg-white/5 hover:bg-white/10'
                  }`}
                  onClick={() => openEmail(email.id)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        {!email.opened_at && <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />}
                        <p className="font-semibold text-white">{email.subject}</p>
                      </div>
                      <p className="mt-1 text-sm text-slate-400">
                        {email.sender_name} • {email.sender_email}
                      </p>
                    </div>
                    <span className={`rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] ${riskTone(email.risk_level)}`}>
                      {email.risk_level}
                    </span>
                  </div>
                  <p className="mt-3 text-xs uppercase tracking-[0.2em] text-slate-500">{formatDate(email.created_at)}</p>
                  {openingId === email.id && <p className="mt-2 text-sm text-cyan-200">Opening message...</p>}
                </button>
              )
            })}
          </div>
        </div>

        <div className="panel p-6">
          {!activeEmail ? (
            <div className="flex h-full min-h-80 flex-col items-center justify-center text-center">
              <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
                Inbox Ready
              </div>
              <h3 className="mt-5 font-display text-4xl text-white">Select a Message</h3>
              <p className="mt-3 max-w-md text-slate-300">
                Open one of your simulated phishing emails to track the interaction and inspect the embedded lure.
              </p>
            </div>
          ) : (
            <div>
              <div className="border-b border-white/10 pb-6">
                <p className="label">Active Message</p>
                <h3 className="text-3xl font-bold text-white">{activeEmail.subject}</h3>
                <p className="mt-2 text-sm text-slate-400">
                  {activeEmail.sender_name} &lt;{activeEmail.sender_email}&gt;
                </p>
                <p className="mt-3 text-sm text-slate-500">{formatDate(activeEmail.created_at)}</p>
              </div>

              <div className="mt-6 whitespace-pre-line text-sm leading-7 text-slate-200">{activeEmail.body}</div>

              <div className="mt-8 rounded-[2rem] border border-amber-300/10 bg-amber-300/10 p-5">
                <p className="text-sm text-amber-100">Call to action</p>
                <p className="mt-2 text-lg font-bold text-white">{activeEmail.fake_page_title}</p>
                <Link className="btn-primary mt-5" to={`/phish/${activeEmail.tracking_token}`}>
                  {activeEmail.link_label}
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
