import React, { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeft,
  HardDrive,
  Cpu,
  Clock,
  TerminalSquare,
  AlertTriangle,
  Download,
  AlignLeft,
  Activity,
} from 'lucide-react'
import { useJob } from '../hooks/useJobs'
import { useJobSocket } from '../hooks/useJobSocket'
import { Spinner, Button, Badge } from '../components/ui/index'
import StatusBadge from '../components/ui/StatusBadge'
import { downloadResults, getJobLogs } from '../api/jobs'
import { CpuSparkline, RamSparkline } from '../components/charts/index'
import { useToast } from '../context/ToastContext'
import { normalizeJob } from '../utils/normalize'

function mergeLogs(historical, streaming) {
  if (!streaming || streaming.length === 0) return historical || []
  if (!historical || historical.length === 0) return streaming
  // Find maximum suffix-prefix overlap between historical and live socket logs
  const maxOverlap = Math.min(historical.length, streaming.length)
  for (let overlap = maxOverlap; overlap > 0; overlap--) {
    let matches = true
    for (let i = 0; i < overlap; i++) {
      if (historical[historical.length - overlap + i] !== streaming[i]) {
        matches = false
        break
      }
    }
    if (matches) {
      return [...historical, ...streaming.slice(overlap)]
    }
  }
  return [...historical, ...streaming]
}

function LiveLogs({ logs }) {
  const bottomRef = React.useRef(null)

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  if (!logs || logs.length === 0) {
    return (
      <div className="h-64 bg-[#071115] border-t border-line flex items-center justify-center text-text-3 text-[13px] font-mono">
        <span>Waiting for logs...</span>
      </div>
    )
  }

  return (
    <div className="h-96 bg-[#071115] border-t border-line overflow-y-auto p-6 font-mono text-[13px] text-text-2 leading-relaxed">
      {logs.map((log, i) => {
        const lineStr = String(log)
        const isError = lineStr.includes('ERROR') || lineStr.includes('Exception')
        const isWarning = !isError && lineStr.includes('WARN')
        return (
          <div
            key={i}
            className={`py-1 px-2 hover:bg-surface/60 transition-colors flex gap-4 ${
              isError ? 'text-red' : isWarning ? 'text-orange' : 'text-text-2'
            }`}
          >
            <span className="text-text-3 min-w-[40px] text-right select-none tabular-nums">
              {i + 1}
            </span>
            <span className="whitespace-pre-wrap break-all">{lineStr}</span>
          </div>
        )
      })}
      <div ref={bottomRef} />
    </div>
  )
}

function StatItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-4 bg-surface border border-line rounded-none p-5">
      <div className="w-10 h-10 bg-bg border border-line flex items-center justify-center text-mint shrink-0">
        <Icon size={18} />
      </div>
      <div className="min-w-0">
        <p className="text-[12px] text-text-3 uppercase tracking-wider font-medium mb-1">
          {label}
        </p>
        <p className="text-[15px] font-semibold text-text font-mono truncate">
          {value || '—'}
        </p>
      </div>
    </div>
  )
}

function ChunkGrid({ chunks }) {
  return (
    <div className="bg-surface border border-line rounded-none mt-8">
      <div className="px-6 py-4 border-b border-line flex items-center justify-between gap-4">
        <h2 className="text-[14px] font-medium text-text flex items-center gap-2.5">
          <Activity size={16} className="text-mint" />
          <span>Execution shards</span>
        </h2>
        <Badge color="blue">{chunks.length} shards</Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[1px] bg-line">
        {chunks.map((chunk, i) => (
          <div
            key={chunk.chunk_index ?? i}
            className="bg-bg p-5 flex flex-col justify-between gap-4 hover:bg-surface transition-colors"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-[12px] text-text-3 font-mono uppercase tracking-wider">
                  Shard {String(chunk.chunk_index ?? i).padStart(2, '0')}
                </p>
                {chunk.status === 'running' && (
                  <span className="w-2 h-2 rounded-full bg-orange" aria-hidden="true" />
                )}
              </div>
              <div className="bg-surface border border-line p-2.5 text-[11px] font-mono text-text-2 truncate">
                {JSON.stringify(chunk.params || {}).replace(/[{}]/g, '') || 'DEFAULT_RUNTIME'}
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] text-text-3 font-mono truncate">
                {chunk.node_id ? `node:${String(chunk.node_id).slice(0, 8)}` : 'unassigned'}
              </span>
              <StatusBadge status={chunk.status} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function JobDetailPage() {
  const { id } = useParams()
  const { addToast } = useToast()

  const { data: rawJob, isLoading, error } = useJob(id)
  const { data: logsData } = useQuery({
    queryKey: ['job-logs', id],
    queryFn: () => getJobLogs(id),
    enabled: !!id,
    refetchOnWindowFocus: false,
  })
  const { liveData, logs: socketLogs, currentStats, socketStatus } = useJobSocket(id)

  const job = useMemo(() => normalizeJob(rawJob), [rawJob])

  const handleDownload = async () => {
    try {
      addToast('Downloading results...', 'info')
      await downloadResults(job?.id ?? id)
    } catch {
      addToast('Results not available yet.', 'error')
    }
  }

  const displayLogs = useMemo(() => {
    const historical = logsData?.lines?.length ? logsData.lines : (job?.logs || [])
    return mergeLogs(historical, socketLogs)
  }, [logsData, job?.logs, socketLogs])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Spinner size="lg" />
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="py-16 cg-gutter">
        <div className="text-center py-14 px-8 bg-surface border border-line rounded-none max-w-lg mx-auto">
          <div className="w-14 h-14 bg-bg border border-line flex items-center justify-center mx-auto mb-6 text-red">
            <AlertTriangle size={24} />
          </div>
          <h2 className="text-text text-[20px] font-semibold mb-2">Workload unavailable</h2>
          <p className="text-text-2 text-[14px] mb-8 leading-relaxed">
            This workload identifier does not exist, belongs to another account, or has been purged
            from the grid.
          </p>
          <Link to="/overview">
            <Button variant="secondary">Back to Grid</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto py-10 cg-gutter">
      <Link
        to="/overview"
        className="inline-flex items-center gap-2 text-[13px] font-medium text-text-2 hover:text-text transition-colors"
      >
        <ArrowLeft size={16} />
        <span>Grid Overview</span>
      </Link>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 border-b border-line pb-8">
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <h1 className="text-[24px] md:text-[28px] font-semibold text-text font-mono tracking-tight">
              {job.id}
            </h1>
            <StatusBadge status={job.status} size="lg" />
            {socketStatus === 'connected' && (
              <span className="inline-flex items-center gap-2 h-8 px-3 rounded-full border border-line bg-surface text-[12px] font-medium text-mint">
                <span className="w-2 h-2 rounded-full bg-mint pulse-dot" aria-hidden="true" />
                <span>Live Feed</span>
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[12px] text-text-3 uppercase tracking-wider font-medium">
              Workload Image
            </span>
            <span className="bg-surface px-3.5 py-1 rounded-full border border-line text-[13px] text-text font-mono">
              {job.image}
            </span>
          </div>
        </div>

        {job.status === 'done' && (
          <Button onClick={handleDownload} variant="primary" icon={<Download size={16} />}>
            Download Results
          </Button>
        )}
      </div>

      {/* 4-column Stat Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-[1px] bg-line border border-line">
        <StatItem icon={Cpu} label="CPU Allotment" value={`${job.cpu} vCPU`} />
        <StatItem icon={HardDrive} label="RAM Quota" value={String(job.memory).toUpperCase()} />
        <StatItem
          icon={Clock}
          label="TTL Limit"
          value={job.timeout_seconds != null ? `${job.timeout_seconds}s` : '—'}
        />
        <StatItem
          icon={TerminalSquare}
          label="Assigned Node"
          value={job.node_id ? String(job.node_id).slice(0, 12) : 'Orchestrating'}
        />
      </div>

      {/* 2-column Telemetry Sparklines */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-[1px] bg-line border border-line">
        <div className="bg-surface p-6">
          <CpuSparkline
            data={liveData}
            currentValue={currentStats?.cpu_used_pct ?? liveData[liveData.length - 1]?.cpu}
          />
        </div>
        <div className="bg-surface p-6">
          <RamSparkline
            data={liveData}
            currentValue={currentStats?.ram_used_mb ?? liveData[liveData.length - 1]?.ram}
          />
        </div>
      </div>

      {/* Terminal Log Viewer */}
      <div className="border border-line rounded-none overflow-hidden">
        <div className="bg-surface px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlignLeft size={16} className="text-text-3" />
            <h2 className="text-[13px] font-mono text-text font-medium">orchestrator.stdout</h2>
          </div>

          <div className="flex items-center gap-3">
            {(job.status === 'running' || socketStatus === 'connected') && (
              <span className="inline-flex items-center gap-2 bg-bg px-3 py-1 rounded-full border border-line text-[12px] font-mono text-mint">
                <span className="w-2 h-2 rounded-full bg-mint pulse-dot" aria-hidden="true" />
                <span>Stream live</span>
              </span>
            )}
          </div>
        </div>

        <LiveLogs logs={displayLogs} />
      </div>

      {/* Conditional Shard Breakdown */}
      {job.chunks && job.chunks.length > 0 && <ChunkGrid chunks={job.chunks} />}
    </div>
  )
}
