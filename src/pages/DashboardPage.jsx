import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Squares2X2Icon, ArrowRightIcon } from '@heroicons/react/24/outline'
import { AreaChart, Area, ResponsiveContainer } from 'recharts'
import { useJobs, useSubmitJob } from '../hooks/useJobs'
import { useAvailableNodes } from '../hooks/useNodes'
import { HeroBand, MetricCell, Button, EmptyState } from '../components/ui/index'
import StatusBadge from '../components/ui/StatusBadge'
import ClusterMap from '../components/charts/ClusterMap'
import { normalizeJob, normalizeNode, buildRetryPayload } from '../utils/normalize'

const DEFAULT_SPARK_SERIES = [12, 18, 16, 22, 20, 28, 25, 34, 30, 38, 36, 42]

function ChunkProgress({ chunks, total }) {
  if (!chunks || !total) return null
  const done = chunks.filter((c) => c.status === 'done').length
  const pct = Math.round((done / total) * 100)
  return (
    <div className="flex items-center gap-2 mt-2">
      <div className="flex-1 h-1 bg-line overflow-hidden max-w-[96px]">
        <div className="h-full bg-mint" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-[12px] text-text-3 font-mono tabular-nums">
        {done}/{total}
      </span>
    </div>
  )
}

function ActivityFeed({ jobs }) {
  if (!jobs || jobs.length === 0) {
    return (
      <p className="text-[15px] text-text-3 py-2">
        No recent cluster activity recorded yet.
      </p>
    )
  }

  const events = jobs.slice(0, 5).map((j) => {
    const isDone = j.status === 'done'
    const isRunning = j.status === 'running' || j.status === 'dispatched'
    const isFailed = j.status === 'failed' || j.status === 'expired'
    return {
      id: j.id,
      desc: isDone
        ? 'Job completed'
        : isRunning
          ? 'Job running'
          : isFailed
            ? 'Job failed'
            : 'Job queued',
      time: j.created_at,
      dot: isDone
        ? 'bg-mint'
        : isRunning
          ? 'bg-orange'
          : isFailed
            ? 'bg-red'
            : 'bg-text-3',
    }
  })

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-line">
      {events.map((event) => (
        <Link
          key={event.id}
          to={`/jobs/${event.id}`}
          className="flex flex-col justify-between gap-2 py-4 md:py-0 md:px-6 first:md:pl-0 last:md:pr-0 hover:bg-surface transition-colors duration-150"
        >
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full shrink-0 ${event.dot}`} aria-hidden="true" />
            <span className="text-[14px] text-text font-medium">{event.desc}</span>
          </div>
          <div className="flex items-center justify-between gap-3 text-[12px] text-text-3">
            <span className="font-mono text-text-2">{event.id.slice(0, 8)}</span>
            <span className="tabular-nums">
              {event.time
                ? new Date(event.time).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : '—'}
            </span>
          </div>
        </Link>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const { data: rawJobs, isLoading: jobsLoading } = useJobs()
  const { data: rawNodes } = useAvailableNodes()
  const { mutate: submit } = useSubmitJob()

  const jobs = useMemo(() => (rawJobs || []).map(normalizeJob), [rawJobs])
  const nodes = useMemo(() => (rawNodes || []).map(normalizeNode), [rawNodes])

  const total = jobs.length
  const running = jobs.filter((j) => j.status === 'running' || j.status === 'dispatched').length
  const completed = jobs.filter((j) => j.status === 'done').length
  const activeNodes = nodes.length

  const handleRetry = (job) => {
    submit(buildRetryPayload(job))
  }

  const totalData = useMemo(() => {
    if (jobs.length >= 2) {
      const slice = jobs.slice(0, 12).reverse()
      return slice.map((j, idx) => ({
        value: idx + 1 + (j.total_chunks || 0),
      }))
    }
    return DEFAULT_SPARK_SERIES.map((value) => ({ value }))
  }, [jobs])

  return (
    <div className="w-full bg-bg">
      {/* Band 1: Hero */}
      <HeroBand
        compact
        icon={<Squares2X2Icon className="w-4 h-4" />}
        eyebrow="Overview"
        lead="Monitor the grid"
        rest="across active campus compute nodes and live workloads"
      />

      {/* Band 2: Control Strip (4 metric cells + 1 solid white action cell) */}
      <section
        aria-label="Cluster summary metrics"
        className="w-full grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-line border-b border-line"
      >
        <MetricCell
          label="Total jobs"
          value={total}
          sparkline={
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={totalData}>
                <defs>
                  <linearGradient id="overviewTotalSpark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7FE0C8" stopOpacity={0.08} />
                    <stop offset="100%" stopColor="#7FE0C8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#7FE0C8"
                  strokeWidth={2}
                  fill="url(#overviewTotalSpark)"
                  dot={false}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          }
        />

        <MetricCell label="Running now" value={running} dotColor="bg-orange" />

        <MetricCell label="Completed" value={completed} dotColor="bg-mint" />

        <MetricCell
          label="Active nodes"
          value={activeNodes}
          dotColor="bg-blue"
          subtext="across network"
        />

        <Link
          to="/submit"
          className="flex items-center justify-center min-h-[88px] md:min-h-[128px] px-8 py-6 bg-invert-bg text-invert-text text-[20px] font-semibold rounded-none hover:opacity-90 transition-colors duration-150"
        >
          Dispatch job
        </Link>
      </section>

      {/* Band 3: 2/3 Network Graph + 1/3 Recent Jobs */}
      <section className="w-full grid grid-cols-1 min-[1100px]:grid-cols-3 border-b border-line">
        <div className="min-[1100px]:col-span-2 min-[1100px]:border-r border-b min-[1100px]:border-b-0 border-line">
          <ClusterMap nodes={nodes} jobs={jobs} />
        </div>

        <div className="min-[1100px]:col-span-1 flex flex-col">
          <div className="flex items-center justify-between px-6 md:px-10 py-5 border-b border-line">
            <h2 className="cg-panel-title text-text">Recent jobs</h2>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-1.5 text-[14px] text-text-2 hover:text-text transition-colors duration-150"
            >
              <span>View all</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex-1 divide-y divide-line">
            {jobsLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="px-6 md:px-10 py-5 flex items-center justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-24 bg-surface" />
                    <div className="h-4 w-44 bg-surface" />
                  </div>
                  <div className="h-7 w-20 bg-surface rounded-full" />
                </div>
              ))
            ) : jobs.length === 0 ? (
              <div className="px-6 md:px-10 py-8">
                <EmptyState
                  description="No jobs have been dispatched yet."
                  action={
                    <Link to="/submit">
                      <Button variant="secondary" icon={<ArrowRightIcon className="w-4 h-4" />}>
                        Dispatch a job
                      </Button>
                    </Link>
                  }
                />
              </div>
            ) : (
              jobs.slice(0, 5).map((job) => (
                <div
                  key={job.id}
                  className="px-6 md:px-10 py-4 flex items-center justify-between gap-4 hover:bg-surface transition-colors duration-150"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-3">
                      <Link
                        to={`/jobs/${job.id}`}
                        className="font-mono text-[13px] text-text hover:text-mint transition-colors duration-150"
                      >
                        {job.id.slice(0, 8)}
                      </Link>
                      <span className="text-[12px] text-text-3 tabular-nums">
                        {job.cpu} CPU
                      </span>
                    </div>
                    <p
                      className="font-mono text-[14px] text-text-2 truncate mt-1"
                      title={job.image}
                    >
                      {job.image.split('/').pop()}
                    </p>
                    {job.total_chunks && (
                      <ChunkProgress chunks={job.chunks} total={job.total_chunks} />
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <StatusBadge status={job.status} />
                    {(job.status === 'failed' || job.status === 'expired') && (
                      <button
                        type="button"
                        onClick={() => handleRetry(job)}
                        className="text-[13px] text-text-2 hover:text-text transition-colors duration-150"
                      >
                        Retry
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Band 4: Full-width Activity */}
      <section aria-label="System activity" className="w-full border-b border-line cg-cell">
        <div className="flex items-center justify-between mb-5">
          <h2 className="cg-panel-title text-text">System activity</h2>
        </div>
        <ActivityFeed jobs={jobs} />
      </section>
    </div>
  )
}
