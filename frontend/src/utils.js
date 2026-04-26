export function formatDate(value) {
  if (!value) {
    return 'Not yet'
  }

  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export function interactionLabel(type) {
  const labels = {
    opened: 'Email Opened',
    clicked: 'Link Clicked',
    credentials_submitted: 'Credentials Entered',
  }
  return labels[type] || type
}

export function riskTone(level) {
  const tones = {
    Low: 'border-emerald-400/20 bg-emerald-400/15 text-emerald-200',
    Medium: 'border-amber-300/20 bg-amber-300/15 text-amber-100',
    High: 'border-rose-400/20 bg-rose-400/15 text-rose-100',
  }
  return tones[level] || 'border-white/10 bg-white/10 text-white'
}

export function percentage(value) {
  return `${Number(value || 0).toFixed(2)}%`
}
