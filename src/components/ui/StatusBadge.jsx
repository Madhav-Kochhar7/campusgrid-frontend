import React from 'react'

const STATUS_MAP = {
  running:    { dot: 'bg-orange', text: 'text-text',   label: 'Running' },
  dispatched: { dot: 'bg-blue',   text: 'text-text',   label: 'Dispatched' },
  done:       { dot: 'bg-mint',   text: 'text-text',   label: 'Completed' },
  queued:     { dot: 'bg-text-3', text: 'text-text-2', label: 'Queued' },
  pending:    { dot: 'bg-text-3', text: 'text-text-2', label: 'Queued' },
  failed:     { dot: 'bg-red',    text: 'text-red',    label: 'Failed' },
  expired:    { dot: 'bg-red',    text: 'text-red',    label: 'Expired' },
  partial:    { dot: 'bg-orange', text: 'text-text',   label: 'Partial' },
  online:     { dot: 'bg-mint',   text: 'text-text',   label: 'Online' },
  busy:       { dot: 'bg-orange', text: 'text-text',   label: 'Busy' },
  offline:    { dot: 'bg-text-3', text: 'text-text-3', label: 'Offline' },
}

export default function StatusBadge({ status, size = 'sm' }) {
  const key = String(status || 'queued').toLowerCase()
  const config = STATUS_MAP[key] || {
    dot: 'bg-text-3',
    text: 'text-text-2',
    label: status ? String(status).charAt(0).toUpperCase() + String(status).slice(1) : 'Unknown',
  }

  const sizing = size === 'lg' ? 'h-8 px-3.5 text-[14px]' : 'h-7 px-2.5 text-[12px]'

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-line font-medium whitespace-nowrap ${sizing} ${config.text}`}
    >
      <span className={`w-2 h-2 rounded-full shrink-0 ${config.dot}`} aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  )
}
