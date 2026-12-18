import React from 'react'
import { Link } from 'react-router-dom'
import { Meter, Badge } from '../ui/index'
import StatusBadge from '../ui/StatusBadge'
import { normalizeNode } from '../../utils/normalize'

function NodeCard({ node: rawNode }) {
  const node = normalizeNode(rawNode)
  const isBusy = Boolean(node.current_job_id) || node.status === 'busy'
  const status = node.status || (isBusy ? 'busy' : 'online')

  return (
    <div className="bg-bg p-6 flex flex-col justify-between gap-5 hover:bg-surface transition-colors duration-150">
      <div>
        <div className="flex items-center justify-between gap-3 mb-2">
          <h3
            className="text-[14px] font-semibold text-text font-mono truncate"
            title={node.hostname || node.id}
          >
            {node.hostname || (node.id ? String(node.id).slice(0, 12) : 'Unknown')}
          </h3>
          {node.gpu && <Badge color="mint">GPU</Badge>}
        </div>

        <div className="flex items-center justify-between gap-2 mb-4">
          <StatusBadge status={status} />
          {node.total_cpu != null && (
            <span className="text-[12px] font-mono text-text-3 tabular-nums">
              {node.total_cpu} CPU
            </span>
          )}
        </div>

        <div className="space-y-3">
          <Meter label="CPU" value={node.cpu_usage} />
          <Meter label="RAM" value={node.ram_usage} />
        </div>
      </div>

      <div className="pt-3 border-t border-line flex items-center justify-between gap-2 text-[12px] text-text-3">
        <span className="font-mono truncate" title={node.id}>
          {node.id ? String(node.id).slice(0, 8) : '—'}
        </span>
        {node.gpu ? (
          <span className="truncate text-text-2" title={node.gpu}>
            {node.gpu}
          </span>
        ) : (
          <span>CPU node</span>
        )}
      </div>
    </div>
  )
}

export function NodeGrid({ nodes, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[1px] bg-line border border-line">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-[196px] bg-bg p-6">
            <div className="h-4 w-32 bg-surface mb-4" />
            <div className="h-6 w-20 bg-surface rounded-full mb-6" />
            <div className="space-y-3">
              <div className="h-2 w-full bg-surface" />
              <div className="h-2 w-full bg-surface" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (!nodes || nodes.length === 0) {
    return (
      <div className="bg-surface border border-line p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[15px] font-medium text-text">No active nodes connected</p>
          <p className="text-[13px] text-text-3 mt-1">
            Attach a workstation or lab server to begin executing workloads.
          </p>
        </div>
        <Link
          to="/contribute"
          className="inline-flex items-center h-10 px-5 rounded-full bg-bg border border-line text-[14px] text-text hover:bg-surface-2 transition-colors duration-150 shrink-0"
        >
          Contribute a node
        </Link>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[1px] bg-line border border-line">
      {nodes.map((node) => (
        <NodeCard key={node.node_id ?? node.id} node={node} />
      ))}
    </div>
  )
}
