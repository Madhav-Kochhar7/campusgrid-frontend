import React, { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Meter } from '../ui/index'
import { normalizeNode, normalizeJob } from '../../utils/normalize'

const CENTER_X = 400
const CENTER_Y = 240
const RADIUS = 155

export default function ClusterMap({ nodes, jobs }) {
  const [selectedNodeId, setSelectedNodeId] = useState(null)

  const activeNodes = useMemo(() => {
    if (!nodes) return []
    return nodes.map((rawNode, i) => {
      const node = normalizeNode(rawNode)
      const angle = (i / Math.max(nodes.length, 1)) * Math.PI * 2 - Math.PI / 2
      const cx = CENTER_X + Math.cos(angle) * RADIUS
      const cy = CENTER_Y + Math.sin(angle) * RADIUS
      const cpuUsage = node.cpu_usage ?? 0
      const ramUsage = node.ram_usage ?? 0
      const isOnline = node.status !== 'offline'
      const shortLabel = node.hostname || (node.id ? String(node.id).slice(0, 12) : 'node')
      return { ...node, cx, cy, cpuUsage, ramUsage, isOnline, shortLabel }
    })
  }, [nodes])

  const normalizedJobs = useMemo(() => {
    if (!jobs) return []
    return jobs.map(normalizeJob)
  }, [jobs])

  const packets = useMemo(() => {
    if (!normalizedJobs.length || !activeNodes.length) return []
    return normalizedJobs
      .filter((j) => j.status === 'running' || j.status === 'dispatched')
      .map((job, idx) => {
        const targetNode =
          activeNodes.find((n) => n.id === job.node_id) ||
          activeNodes[idx % activeNodes.length]
        return {
          id: job.id,
          nodeId: targetNode.id,
          startX: CENTER_X,
          startY: CENTER_Y,
          endX: targetNode.cx,
          endY: targetNode.cy,
        }
      })
  }, [normalizedJobs, activeNodes])

  const activeNodeIds = useMemo(
    () => new Set(packets.map((p) => p.nodeId)),
    [packets]
  )

  const selectedNode = useMemo(
    () => activeNodes.find((n) => n.id === selectedNodeId) || null,
    [activeNodes, selectedNodeId]
  )

  const onlineCount = activeNodes.filter((n) => n.isOnline).length

  return (
    <div className="flex flex-col h-full min-h-[480px] bg-bg">
      {/* Cell Header */}
      <div className="flex items-center justify-between px-6 md:px-10 py-5 border-b border-line">
        <h2 className="cg-panel-title text-text">Cluster topology</h2>
        <div className="flex items-center gap-4 text-[13px] text-text-3 tabular-nums">
          <span className="inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-mint" aria-hidden="true" />
            <span>{onlineCount} online</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-orange" aria-hidden="true" />
            <span>{packets.length} active</span>
          </span>
        </div>
      </div>

      {/* Graph Canvas */}
      <div className="relative flex-1 min-h-[380px] flex items-center justify-center px-4 py-6">
        <svg
          className="w-full h-full max-h-[420px]"
          viewBox="0 0 800 480"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="CampusGrid compute node topology"
        >
          {/* Idle edges: 1px --line */}
          {activeNodes.map((node) => {
            const isActive = activeNodeIds.has(node.id)
            if (isActive) return null
            return (
              <line
                key={`edge-${node.id}`}
                x1={CENTER_X}
                y1={CENTER_Y}
                x2={node.cx}
                y2={node.cy}
                stroke="var(--line)"
                strokeWidth="1"
              />
            )
          })}

          {/* Active edges: --orange dashed + moving packets */}
          {packets.map((packet, idx) => {
            const pathD = `M ${packet.startX} ${packet.startY} L ${packet.endX} ${packet.endY}`
            return (
              <g key={`packet-${packet.id}`}>
                <path
                  d={pathD}
                  fill="none"
                  stroke="var(--orange)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <motion.circle
                  r="3.5"
                  fill="var(--orange)"
                  style={{ offsetPath: `path('${pathD}')` }}
                  initial={{ offsetDistance: '0%' }}
                  animate={{ offsetDistance: '100%' }}
                  transition={{
                    duration: 2 + (idx % 2) * 0.5,
                    repeat: Infinity,
                    ease: 'linear',
                    delay: idx * 0.25,
                  }}
                />
              </g>
            )
          })}

          {/* Central Orchestrator */}
          <g>
            <circle cx={CENTER_X} cy={CENTER_Y} r="7" fill="var(--blue)" />
            <text
              x={CENTER_X}
              y={CENTER_Y + 22}
              textAnchor="middle"
              fill="var(--text-3)"
              fontSize="12"
              fontFamily="Inter Tight, Inter, sans-serif"
            >
              Orchestrator
            </text>
            {activeNodes.length === 0 && (
              <text
                x={CENTER_X}
                y={CENTER_Y + 46}
                textAnchor="middle"
                fill="var(--text-3)"
                fontSize="12"
                fontFamily="Inter Tight, Inter, sans-serif"
              >
                No active compute nodes connected
              </text>
            )}
          </g>

          {/* Compute Nodes */}
          {activeNodes.map((node) => {
            const isSelected = selectedNodeId === node.id
            return (
              <g
                key={node.id}
                className="cursor-pointer"
                onClick={() => setSelectedNodeId(isSelected ? null : node.id)}
                onMouseEnter={() => setSelectedNodeId(node.id)}
                onMouseLeave={() => setSelectedNodeId(null)}
              >
                <circle cx={node.cx} cy={node.cy} r="22" fill="transparent" />
                {isSelected && (
                  <circle
                    cx={node.cx}
                    cy={node.cy}
                    r="11"
                    fill="none"
                    stroke="var(--text)"
                    strokeWidth="1"
                  />
                )}
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r="6"
                  fill={node.isOnline ? 'var(--mint)' : 'var(--text-3)'}
                />
                <text
                  x={node.cx}
                  y={node.cy + 22}
                  textAnchor="middle"
                  fill={isSelected ? 'var(--text)' : 'var(--text-2)'}
                  fontSize="12"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.shortLabel}
                </text>
              </g>
            )
          })}
        </svg>

        {/* Tooltip on hover/click */}
        {selectedNode && (
          <div className="absolute bottom-4 right-4 w-64 bg-surface border border-line rounded-none p-4 z-20">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-line">
              <div className="min-w-0">
                <p className="font-mono text-[13px] text-text truncate">
                  {selectedNode.hostname || selectedNode.id}
                </p>
                {selectedNode.hostname && (
                  <p className="font-mono text-[11px] text-text-3 truncate">
                    {selectedNode.id}
                  </p>
                )}
              </div>
              <span className="text-[12px] text-text-3 shrink-0">
                {selectedNode.isOnline ? (selectedNode.status === 'busy' ? 'Busy' : 'Online') : 'Offline'}
              </span>
            </div>
            <div className="pt-3 space-y-2.5">
              <Meter label="CPU" value={selectedNode.cpuUsage} />
              <Meter label="RAM" value={selectedNode.ramUsage} />
              {selectedNode.gpu && (
                <p className="text-[12px] text-text-3 truncate pt-1">
                  {selectedNode.gpu}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
