import React, { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useJobs, useSubmitJob } from '../hooks/useJobs'
import { JobTable } from '../components/jobs/JobTable'
import { Chip, Button } from '../components/ui/index'
import { normalizeJob, buildRetryPayload } from '../utils/normalize'

export default function JobsPage() {
  const { data: rawJobs, isLoading: jobsLoading } = useJobs()
  const { mutate: submit } = useSubmitJob()
  const [searchParams, setSearchParams] = useSearchParams()

  const [filter, setFilter] = useState('all')
  const searchQuery = (searchParams.get('q') || '').trim().toLowerCase()

  const jobs = useMemo(() => (rawJobs || []).map(normalizeJob), [rawJobs])

  const handleRetry = (job) => {
    submit(buildRetryPayload(job))
  }

  const filteredJobs = jobs.filter((job) => {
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
  })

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
          <h1 className="cg-section-title text-text">Workload history</h1>
          <p className="text-[14px] text-text-3 mt-2 tabular-nums">
            {filteredJobs.length} {filteredJobs.length === 1 ? 'job' : 'jobs'}
            {searchQuery ? ` matching "${searchParams.get('q')}"` : ' across the grid'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {searchQuery && (
            <Button variant="tertiary" onClick={() => setSearchParams({})}>
              Clear search
            </Button>
          )}
          <Link to="/submit">
            <Button variant="primary" icon={<Plus size={16} />}>
              Dispatch job
            </Button>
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
          <Chip key={f.key} active={filter === f.key} onClick={() => setFilter(f.key)}>
            {f.label}
          </Chip>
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
              <Button variant="secondary" onClick={() => setSearchParams({})}>
                Show all jobs
              </Button>
            )}
          </div>
        ) : (
          <JobTable jobs={filteredJobs} loading={jobsLoading} onRetry={handleRetry} />
        )}
      </div>
    </motion.div>
  )
}
