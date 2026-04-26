import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'

import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { riskTone } from '../utils'

export default function AwarenessPage() {
  const { token } = useParams()
  const location = useLocation()
  const { user } = useAuth()
  const [awareness, setAwareness] = useState(location.state?.awareness || null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (awareness) {
      return
    }

    api
      .get(`/track/awareness/${token}`)
      .then(({ data }) => setAwareness(data))
      .catch((requestError) => {
        setError(requestError.response?.data?.detail || 'Unable to load awareness guidance.')
      })
  }, [awareness, token])

  if (error) {
    return <div className="flex min-h-screen items-center justify-center px-6 text-rose-100">{error}</div>
  }

  if (!awareness) {
    return <div className="flex min-h-screen items-center justify-center px-6 text-slate-300">Loading awareness guidance...</div>
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-10">
      <div className="w-full max-w-5xl panel overflow-hidden">
        <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
          <div className="bg-gradient-to-br from-rose-500/25 via-slate-950 to-amber-400/20 p-10">
            <p className="chip mb-5">Awareness Moment</p>
            <h1 className="font-display text-5xl text-white">This Was a Simulation</h1>
            <p className="mt-5 text-slate-200">{awareness.message}</p>
            <div className="mt-8 rounded-[2rem] border border-white/10 bg-white/5 p-6">
              <p className="label">Risk Result</p>
              <span className={`rounded-full border px-4 py-2 text-sm font-bold uppercase tracking-[0.2em] ${riskTone(awareness.risk_level)}`}>
                {awareness.risk_level}
              </span>
              <p className="mt-4 text-5xl font-extrabold text-white">{awareness.risk_score}</p>
              <p className="mt-3 text-sm text-slate-300">{awareness.campaign_name}</p>
            </div>
          </div>

          <div className="p-10">
            <p className="label">How To Spot It</p>
            <h2 className="text-3xl font-bold text-white">Phishing Indicators</h2>
            <div className="mt-6 space-y-4">
              {awareness.indicators.map((indicator) => (
                <div key={indicator} className="rounded-[1.6rem] border border-white/10 bg-white/5 p-4 text-slate-200">
                  {indicator}
                </div>
              ))}
            </div>

            <p className="label mt-8">Recommended Response</p>
            <div className="space-y-4">
              {awareness.next_steps.map((step) => (
                <div key={step} className="rounded-[1.6rem] border border-cyan-300/15 bg-cyan-400/10 p-4 text-slate-100">
                  {step}
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="btn-primary" to={user?.role === 'admin' ? '/admin' : '/risk'}>
                Return To Dashboard
              </Link>
              <Link className="btn-secondary" to="/login">
                Platform Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
