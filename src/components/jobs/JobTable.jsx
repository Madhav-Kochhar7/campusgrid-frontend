import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  ClockIcon,
  TrashIcon,
} from '@heroicons/react/24/outline'
import StatusBadge from '../ui/StatusBadge'
import { Button, SkeletonRow } from '../ui/index'
import { downloadResults, deleteJob } from '../../api/jobs'
import { useToast } from '../../context/ToastContext'
import { useQueryClient } from '@tanstack/react-query'
import { normalizeJob } from '../../utils/normalize'

function timeAgo(dateStr) {
  if (!dateStr) return '—'
  const diff = Math.max(0, (Date.now() - new Date(dateStr)) / 1000)
  if (diff < 60) return `${Math.round(diff)}s ago`
  if (diff < 3600) return `${Math.round(diff / 60)}m ago`
  if (diff < 86400) return `${Math.round(diff / 3600)}h ago`
  return `${Math.round(diff / 86400)}d ago`
}

function ChunkBar({ chunks, total }) {
  if (!chunks || !total) return null
  const done = chunks.filter((c) => c.status === 'done').length
  const pct = Math.round((done / total) * 100)
  return (
    <div className="flex items-center gap-2 mt-2">
      <div className="flex-1 h-1 bg-line overflow-hidden max-w-[100px]">
        <div className="h-full bg-mint transition-all duration-300" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-[11px] text-text-3 font-mono tabular-nums">
        {done}/{total}
      </span>
    </div>
  )
}

function DeleteConfirmModal({ jobId, deleting, onConfirm, onCancel }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-bg/85 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-job-title"
    >
      <div className="bg-surface border border-line rounded-none p-8 w-full max-w-sm mx-4">
        <div className="w-12 h-12 border border-line bg-bg flex items-center justify-center text-red mb-6">
          <TrashIcon className="w-6 h-6" />
        </div>
        <h3 id="delete-job-title" className="text-[20px] font-semibold text-text mb-2">
          Delete job?
        </h3>
        <p className="text-[14px] text-text-2 mb-8 leading-relaxed">
          Job{' '}
          <span className="font-mono text-red px-1.5 py-0.5 bg-bg border border-line">
            {jobId?.slice(0, 8)}
          </span>{' '}
          will be permanently purged from the grid along with its artifacts.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="ghost" onClick={onCancel} disabled={deleting} className="w-full !justify-center">
            Retain
          </Button>
          <Button variant="danger" onClick={onConfirm} disabled={deleting} className="w-full !justify-center">
            {deleting ? 'Purging...' : 'Purge'}
          </Button>
        </div>
      </div>
    </div>
  )
}

export function JobRow({ job: rawJob, onRetry, onDelete }) {
  const job = normalizeJob(rawJob)
  const { addToast } = useToast()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleDownload = async () => {
    try {
      addToast('Downloading results...', 'info')
      await downloadResults(job.id)
    } catch {
      addToast('Download failed', 'error')
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteJob(job.id)
      addToast('Job successfully purged', 'success')
      onDelete?.(job.id)
    } catch {
      addToast('Failed to purge job', 'error')
    } finally {
      setDeleting(false)
      setConfirmDelete(false)
    }
  }

  const canDelete = ['failed', 'expired', 'done', 'queued', 'pending'].includes(job.status)

  return (
    <>
      {confirmDelete && (
        <DeleteConfirmModal
          jobId={job.id}
          deleting={deleting}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
      <tr className="border-b border-line hover:bg-surface transition-colors duration-150 group">
        <td className="px-5 py-4">
          <Link
            to={`/jobs/${job.id}`}
            className="font-mono text-[14px] font-medium text-text hover:text-mint transition-colors"
          >
            {job.id.slice(0, 8)}
          </Link>
        </td>

        <td className="px-5 py-4 max-w-[240px]">
          <p className="text-[14px] font-mono text-text-2 truncate" title={job.image}>
            {job.image.split('/').pop()}
          </p>
          <p className="text-[12px] text-text-3 mt-1">Docker container</p>
        </td>

        <td className="px-5 py-4">
          <StatusBadge status={job.status} />
          {job.total_chunks && <ChunkBar chunks={job.chunks} total={job.total_chunks} />}
        </td>

        <td className="px-5 py-4 text-[13px] text-text-2 font-mono">
          {job.node_id ? (
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-mint shrink-0" aria-hidden="true" />
              <span>{job.node_id.slice(0, 8)}</span>
            </div>
          ) : (
            <span className="text-text-3">—</span>
          )}
        </td>

        <td className="px-5 py-4 text-[13px] text-text-3">
          <span className="inline-flex items-center gap-2 tabular-nums">
            <ClockIcon className="w-3.5 h-3.5 shrink-0" />
            <span>{timeAgo(job.created_at)}</span>
          </span>
        </td>

        <td className="px-5 py-4 text-right">
          <div className="flex items-center justify-end gap-2">
            {(job.status === 'running' || job.status === 'dispatched') && (
              <Link to={`/jobs/${job.id}`}>
                <Button size="sm" variant="tertiary" className="!h-9 !px-3.5 !text-[13px] text-orange border-orange/40">
                  Monitor
                </Button>
              </Link>
            )}
            {job.status === 'done' && (
              <Button
                size="sm"
                variant="tertiary"
                onClick={handleDownload}
                className="!h-9 !px-3.5 !text-[13px]"
              >
                <ArrowDownTrayIcon className="w-3.5 h-3.5" />
                <span>Results</span>
              </Button>
            )}
            {(job.status === 'failed' || job.status === 'expired') && (
              <Button
                size="sm"
                variant="tertiary"
                onClick={() => onRetry?.(job)}
                className="!h-9 !px-3.5 !text-[13px]"
              >
                <ArrowPathIcon className="w-3.5 h-3.5" />
                <span>Retry</span>
              </Button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                disabled={deleting}
                className="w-9 h-9 inline-flex items-center justify-center text-text-3 hover:text-red hover:bg-surface-2 rounded-full transition-colors disabled:opacity-50"
                title="Purge job"
                aria-label={`Delete job ${job.id.slice(0, 8)}`}
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            )}
          </div>
        </td>
      </tr>
    </>
  )
}

export function JobTable({ jobs, loading, onRetry }) {
  const queryClient = useQueryClient()

  const handleDelete = (deletedId) => {
    queryClient.setQueryData(['jobs'], (old) =>
      old ? old.filter((j) => (j.job_id ?? j.id) !== deletedId) : []
    )
  }

  return (
    <div className="overflow-hidden border-b border-line bg-bg relative">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line bg-surface">
              {['Job ID', 'Image', 'Status', 'Node', 'Created', ''].map((h) => (
                <th
                  key={h || 'actions'}
                  className="px-5 py-3.5 text-left text-[12px] font-medium uppercase tracking-wider text-text-3"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {loading
              ? Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} cols={6} />)
              : jobs?.map((job) => (
                  <JobRow
                    key={job.job_id ?? job.id}
                    job={job}
                    onRetry={onRetry}
                    onDelete={handleDelete}
                  />
                ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
