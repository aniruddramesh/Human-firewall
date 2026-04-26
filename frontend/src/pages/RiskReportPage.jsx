import { useEffect, useState } from 'react'

import api from '../api/axios'
import { formatDate, interactionLabel, riskTone } from '../utils'

export default function RiskReportPage() {
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/user/risk')
      .then(({ data }) => setReport(data))
      .catch((requestError) => setError(requestError.response?.data?.detail || 'Unable to load risk report.'))
  }, [])

  if (error) {
    return <div className="panel p-8 text-rose-100">{error}</div>
  }

  if (!report) {
    return <div className="panel p-8 text-slate-300">Loading risk report...</div>
  }

  return (
    <div className="space-y-6">
      <section className="panel overflow-hidden p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="chip mb-4">Personal Security Posture</p>
            <h2 className="font-display text-5xl text-white">Risk Report</h2>
            <p className="mt-4 max-w-2xl text-slate-300">
              Your score reflects the most risky action recorded in each phishing campaign: ignoring stays low, clicking becomes medium, and entering credentials becomes high.
            </p>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/5 px-8 py-6 text-center">
            <p className="label">Overall Risk</p>
            <span className={`rounded-full border px-4 py-2 text-sm font-bold uppercase tracking-[0.2em] ${riskTone(report.overall_level)}`}>
              {report.overall_level}
            </span>
            <p className="mt-4 text-5xl font-extrabold text-white">{report.overall_score}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_0.95fr]">
        <div className="panel p-6">
          <p className="label">Campaign Scores</p>
          <div className="space-y-4">
            {report.scores.map((score) => (
              <div key={score.id} className="rounded-[1.7rem] border border-white/10 bg-white/5 p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-white">{score.campaign_name}</p>
                    <p className="mt-1 text-sm text-slate-400">{score.summary}</p>
                  </div>
                  <span className={`rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] ${riskTone(score.level)}`}>
                    {score.level} {score.numeric_score}
                  </span>
                </div>
                <p className="mt-4 text-xs uppercase tracking-[0.2em] text-slate-500">{formatDate(score.updated_at)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="panel p-6">
          <p className="label">Activity History</p>
          <div className="space-y-4">
            {report.recent_activity.length === 0 && <p className="text-slate-400">No tracked actions yet.</p>}
            {report.recent_activity.map((activity) => (
              <div key={activity.id} className="rounded-[1.6rem] border border-white/10 bg-slate-950/60 p-4">
                <div className="flex items-center justify-between gap-4">
                  <p className="font-semibold text-white">{interactionLabel(activity.interaction_type)}</p>
                  <span className="text-xs uppercase tracking-[0.2em] text-slate-500">{formatDate(activity.created_at)}</span>
                </div>
                <p className="mt-2 text-sm text-slate-300">{activity.campaign_name}</p>
                <p className="mt-1 text-sm text-slate-500">{activity.email_subject}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
