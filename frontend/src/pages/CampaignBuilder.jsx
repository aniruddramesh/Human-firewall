import { useEffect, useState } from 'react'

import api from '../api/axios'
import { formatDate } from '../utils'

const defaultCampaign = {
  name: 'Executive Document Approval Drill',
  description: 'A spear-phishing simulation that pressures users to review a sensitive executive document.',
  subject: 'Urgent: Updated board packet requires your confirmation',
  sender_name: 'Office of the COO',
  sender_email: 'executive-ops@corp-notice.example.com',
  email_body:
    'Good morning,\n\nThe board packet for this afternoon includes a revised budget worksheet with confidential figures. Review the attached approval portal now and confirm your employee credentials before the meeting starts.\n\nRegards,\nOffice of the COO',
  cta_label: 'Open approval portal',
  fake_page_title: 'Executive Review Portal',
}

export default function CampaignBuilder() {
  const [users, setUsers] = useState([])
  const [campaigns, setCampaigns] = useState([])
  const [form, setForm] = useState(defaultCampaign)
  const [sendToAll, setSendToAll] = useState(true)
  const [selectedRecipients, setSelectedRecipients] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [deliveryResult, setDeliveryResult] = useState(null)

  const loadPageData = async () => {
    setLoading(true)
    setError('')
    try {
      const [usersResponse, campaignsResponse] = await Promise.all([api.get('/admin/users'), api.get('/campaigns')])
      setUsers(usersResponse.data)
      setCampaigns(campaignsResponse.data)
    } catch (requestError) {
      setError(requestError.response?.data?.detail || 'Unable to load campaign builder data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPageData()
  }, [])

  const toggleRecipient = (userId) => {
    setSelectedRecipients((current) =>
      current.includes(userId) ? current.filter((id) => id !== userId) : [...current, userId],
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!sendToAll && selectedRecipients.length === 0) {
      setError('Select at least one recipient or choose send to all users.')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      const campaignResponse = await api.post('/campaign/create', form)
      const sendResponse = await api.post('/simulate/send', {
        campaign_id: campaignResponse.data.id,
        recipient_ids: sendToAll ? [] : selectedRecipients,
        frontend_base_url: window.location.origin,
      })

      setDeliveryResult(sendResponse.data)
      setForm(defaultCampaign)
      setSendToAll(true)
      setSelectedRecipients([])
      await loadPageData()
    } catch (requestError) {
      setError(requestError.response?.data?.detail || 'Unable to create and send this campaign.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="panel p-8 text-slate-300">Loading campaign builder...</div>
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <section className="panel p-8">
        <div className="mb-8">
          <p className="chip mb-4">Campaign Builder</p>
          <h2 className="font-display text-5xl text-white">Create a Simulated Phishing Run</h2>
          <p className="mt-4 text-slate-300">
            Build the lure, select recipients, and drop the simulation directly into the in-app inbox without sending any real email.
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="label" htmlFor="name">Campaign Name</label>
              <input
                id="name"
                className="input"
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                required
              />
            </div>

            <div>
              <label className="label" htmlFor="subject">Email Subject</label>
              <input
                id="subject"
                className="input"
                value={form.subject}
                onChange={(event) => setForm((current) => ({ ...current, subject: event.target.value }))}
                required
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="description">Description</label>
            <textarea
              id="description"
              className="input min-h-24"
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
              required
            />
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div>
              <label className="label" htmlFor="sender_name">Sender Name</label>
              <input
                id="sender_name"
                className="input"
                value={form.sender_name}
                onChange={(event) => setForm((current) => ({ ...current, sender_name: event.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="sender_email">Sender Email</label>
              <input
                id="sender_email"
                className="input"
                type="email"
                value={form.sender_email}
                onChange={(event) => setForm((current) => ({ ...current, sender_email: event.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="fake_page_title">Fake Page Title</label>
              <input
                id="fake_page_title"
                className="input"
                value={form.fake_page_title}
                onChange={(event) => setForm((current) => ({ ...current, fake_page_title: event.target.value }))}
                required
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="email_body">Email Body</label>
            <textarea
              id="email_body"
              className="input min-h-48 whitespace-pre-wrap"
              value={form.email_body}
              onChange={(event) => setForm((current) => ({ ...current, email_body: event.target.value }))}
              required
            />
          </div>

          <div>
            <label className="label" htmlFor="cta_label">Tracking Link Label</label>
            <input
              id="cta_label"
              className="input"
              value={form.cta_label}
              onChange={(event) => setForm((current) => ({ ...current, cta_label: event.target.value }))}
              required
            />
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="label">Recipients</p>
                <p className="text-sm text-slate-300">Choose specific employees or send to everyone in the local dataset.</p>
              </div>
              <button
                type="button"
                className={sendToAll ? 'btn-primary' : 'btn-secondary'}
                onClick={() => setSendToAll((current) => !current)}
              >
                {sendToAll ? 'Sending To All Users' : 'Sending To Selected Users'}
              </button>
            </div>

            <div className="mt-5 grid gap-3">
              {users.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  disabled={sendToAll}
                  className={`rounded-2xl border px-4 py-3 text-left transition ${
                    selectedRecipients.includes(user.id)
                      ? 'border-cyan-300/50 bg-cyan-400/15'
                      : 'border-white/10 bg-slate-950/50'
                  } ${sendToAll ? 'cursor-not-allowed opacity-50' : 'hover:bg-white/10'}`}
                  onClick={() => toggleRecipient(user.id)}
                >
                  <p className="font-semibold text-white">{user.full_name}</p>
                  <p className="text-sm text-slate-400">{user.email}</p>
                </button>
              ))}
            </div>
          </div>

          {error && <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{error}</div>}

          <button type="submit" className="btn-primary w-full" disabled={submitting}>
            {submitting ? 'Launching Simulation...' : 'Create Campaign And Deliver To Inbox'}
          </button>
        </form>
      </section>

      <section className="space-y-6">
        <div className="panel p-6">
          <p className="label">Email Preview</p>
          <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6">
            <p className="text-sm text-slate-400">From</p>
            <p className="font-semibold text-white">
              {form.sender_name} &lt;{form.sender_email}&gt;
            </p>
            <p className="mt-5 text-sm text-slate-400">Subject</p>
            <p className="font-semibold text-white">{form.subject}</p>
            <div className="mt-6 whitespace-pre-line text-sm leading-7 text-slate-300">{form.email_body}</div>
            <div className="mt-6 inline-flex rounded-2xl bg-amber-400 px-5 py-3 font-bold text-slate-950">
              {form.cta_label}
            </div>
          </div>
        </div>

        <div className="panel p-6">
          <p className="label">Existing Campaigns</p>
          <div className="space-y-4">
            {campaigns.map((campaign) => (
              <div key={campaign.id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <p className="font-semibold text-white">{campaign.name}</p>
                <p className="mt-1 text-sm text-slate-400">{campaign.subject}</p>
                <p className="mt-2 text-xs uppercase tracking-[0.2em] text-slate-500">{formatDate(campaign.created_at)}</p>
              </div>
            ))}
          </div>
        </div>

        {deliveryResult && (
          <div className="panel p-6">
            <p className="label">Latest Delivery</p>
            <p className="text-xl font-bold text-white">{deliveryResult.campaign_name}</p>
            <div className="mt-4 space-y-3">
              {deliveryResult.deliveries.map((delivery) => (
                <div key={delivery.email_id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="font-semibold text-white">{delivery.recipient_email}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.2em] text-cyan-200">{delivery.status}</p>
                  <p className="mt-3 break-all text-sm text-slate-400">{delivery.tracking_url}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
