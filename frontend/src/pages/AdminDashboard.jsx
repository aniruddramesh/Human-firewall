import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import api from '../api/axios'
import { formatDate, interactionLabel, percentage, riskTone } from '../utils'

const statConfig = [
  { key: 'total_users', label: 'Employees', accent: 'text-cyan-200' },
  { key: 'total_campaigns', label: 'Campaigns', accent: 'text-amber-200' },
  { key: 'click_rate', label: 'Click Rate', accent: 'text-rose-200', formatter: percentage },
  { key: 'credential_submission_rate', label: 'Credential Rate', accent: 'text-emerald-200', formatter: percentage },
]

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/admin/stats')
      .then(({ data }) => setStats(data))
      .catch((requestError) => {
        setError(requestError.response?.data?.detail || 'Unable to load admin statistics.')
      })
  }, [])

  if (error) {
    return <div className="panel p-8 text-rose-100">{error}</div>
  }

  if (!stats) {
    return <div className="panel p-8 text-slate-300">Loading dashboard...</div>
  }

  return (
    <div className="space-y-6">
      <section className="panel overflow-hidden p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="chip mb-4">Admin Command Center</p>
            <h2 className="font-display text-5xl text-white">Phishing Simulation Performance</h2>
            <p className="mt-4 max-w-2xl text-slate-300">
              Review campaign exposure, identify risky user behavior, and launch new simulations directly from this workspace.
            </p>
          </div>

          <Link className="btn-primary" to="/admin/campaigns">
            Create New Campaign
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statConfig.map((item) => {
          const value = item.formatter ? item.formatter(stats[item.key]) : stats[item.key]
          return (
            <div key={item.key} className="panel p-6">
              <p className="label">{item.label}</p>
              <p className={`text-4xl font-extrabold ${item.accent}`}>{value}</p>
            </div>
          )
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="panel p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="label">User Risk Scores</p>
              <h3 className="text-2xl font-bold text-white">Current Exposure</h3>
            </div>
            <div className="flex gap-2">
              {Object.entries(stats.risk_breakdown).map(([level, count]) => (
                <span key={level} className={`rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] ${riskTone(level)}`}>
                  {level} {count}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-slate-400">
                <tr>
                  <th className="pb-3">User</th>
                  <th className="pb-3">Campaign</th>
                  <th className="pb-3">Risk</th>
                  <th className="pb-3">Summary</th>
                  <th className="pb-3">Updated</th>
                </tr>
              </thead>
              <tbody>
                {stats.user_risks.map((userRisk) => (
                  <tr key={`${userRisk.user_id}-${userRisk.campaign_name}-${userRisk.updated_at}`} className="border-t border-white/10">
                    <td className="py-4">
                      <p className="font-semibold text-white">{userRisk.full_name}</p>
                      <p className="text-slate-400">{userRisk.email}</p>
                    </td>
                    <td className="py-4 text-slate-300">{userRisk.campaign_name}</td>
                    <td className="py-4">
                      <span className={`rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] ${riskTone(userRisk.level)}`}>
                        {userRisk.level} {userRisk.numeric_score}
                      </span>
                    </td>
                    <td className="py-4 text-slate-300">{userRisk.summary}</td>
                    <td className="py-4 text-slate-400">{formatDate(userRisk.updated_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="panel p-6">
            <p className="label">Recent Interactions</p>
            <div className="space-y-4">
              {stats.recent_interactions.length === 0 && <p className="text-slate-400">No activity yet.</p>}
              {stats.recent_interactions.map((interaction) => (
                <div key={interaction.id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-semibold text-white">{interactionLabel(interaction.interaction_type)}</p>
                    <span className="text-xs uppercase tracking-[0.2em] text-slate-400">
                      {formatDate(interaction.created_at)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-300">{interaction.campaign_name}</p>
                  <p className="mt-1 text-sm text-slate-500">{interaction.email_subject}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="panel p-6">
            <p className="label">Campaigns</p>
            <div className="space-y-4">
              {stats.campaigns.map((campaign) => (
                <div key={campaign.id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-white">{campaign.name}</p>
                      <p className="mt-1 text-sm text-slate-400">{formatDate(campaign.created_at)}</p>
                    </div>
                    <span className={`chip ${campaign.active ? '' : 'opacity-60'}`}>
                      {campaign.active ? 'active' : 'inactive'}
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
                    <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-3">
                      <p className="text-slate-400">Recipients</p>
                      <p className="mt-1 text-xl font-bold text-cyan-200">{campaign.recipient_count}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-3">
                      <p className="text-slate-400">Clicks</p>
                      <p className="mt-1 text-xl font-bold text-amber-200">{campaign.click_count}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-3">
                      <p className="text-slate-400">Credentials</p>
                      <p className="mt-1 text-xl font-bold text-rose-200">{campaign.credential_count}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
