import React, { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useJobs, useSubmitJob } from '../hooks/useJobs'
import { JobTable } from '../components/jobs/JobTable'

export default function JobsPage() {
  const { data: jobs, isLoading: jobsLoading } = useJobs()
  const { mutate: submit } = useSubmitJob()
  const [searchParams, setSearchParams] = useSearchParams()

  const [filter, setFilter] = useState('all')
  const searchQuery = (searchParams.get('q') || '').trim().toLowerCase()

  const handleRetry = (job) => {
    submit({
      image: job.image,
      cpu: job.cpu,
      memory: job.memory,
      gpu: job.gpu,
      timeout_seconds: job.timeout_seconds,
      ...(job.split_by ? { split_by: job.split_by } : {}),
    })
  }

  const filteredJobs =
    jobs?.filter((job) => {
      if (filter === 'active' && !['running', 'dispatched', 'pending', 'queued'].includes(job.status)) {
        return false
      }
      if (filter === 'completed' && job.status !== 'done') {
        return false
      }
      if (filter === 'failed' && !['failed', 'expired'].includes(job.status)) {
        return false
      }
      if (searchQuery) {
        const matchesImage = job.image?.toLowerCase().includes(searchQuery)
        const matchesId = job.id?.toLowerCase().includes(searchQuery)
        const matchesNode = job.node_id?.toLowerCase().includes(searchQuery)
        const matchesStatus = job.status?.toLowerCase().includes(searchQuery)
        return matchesImage || matchesId || matchesNode || matchesStatus
      }
      return true
    }) || []

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-8 py-10 cg-gutter max-w-6xl mx-auto"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-line pb-8">
        <div>
          <h1 className="text-3xl font-semibold text-text tracking-tight">
            Workload history
          </h1>
          <p className="text-[14px] text-text-3 mt-2">
            {filteredJobs.length} {filteredJobs.length === 1 ? 'job' : 'jobs'}
            {searchQuery ? ` matching "${searchParams.get('q')}"` : ' across the grid'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="h-10 px-4 rounded-full border border-line text-[14px] text-text-2 hover:text-text hover:bg-surface transition-colors duration-150"
            >
              Clear search
            </button>
          )}
          <Link
            to="/submit"
            className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-invert-bg text-invert-text text-[14px] font-medium hover:opacity-90 transition-colors duration-150"
          >
            <Plus size={16} />
            <span>Dispatch job</span>
          </Link>
        </div>
      </div>

      {/* Filter Segmented Control */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: 'All' },
          { key: 'active', label: 'Active' },
          { key: 'completed', label: 'Completed' },
          { key: 'failed', label: 'Failed' },
        ].map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`h-[34px] px-4 rounded-full text-[14px] font-medium transition-colors duration-150 ${
              filter === f.key
                ? 'bg-invert-bg text-invert-text border border-invert-bg'
                : 'bg-transparent border border-line text-text-3 hover:text-text hover:bg-surface'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Job Table */}
      <div className="border-t border-line">
        {!jobsLoading && filteredJobs.length === 0 ? (
          <div className="py-12 flex flex-col items-start gap-4 border-b border-line">
            <p className="text-[15px] text-text-2">
              {searchQuery
                ? `No jobs matched "${searchParams.get('q')}".`
                : 'No jobs found for this filter.'}
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="h-10 px-4 rounded-full bg-surface text-text text-[14px] font-medium hover:bg-surface-2 transition-colors duration-150"
              >
                Show all jobs
              </button>
            )}
          </div>
        ) : (
          <JobTable jobs={filteredJobs} loading={jobsLoading} onRetry={handleRetry} />
        )}
      </div>
    </motion.div>
  )
}
