import React from 'react'
import { Area, AreaChart, ResponsiveContainer } from 'recharts'

/**
 * CPU Utilization Sparkline (#F59E2E --orange)
 */
export function CpuSparkline({ data, currentValue }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline gap-1.5">
        <span className="text-[28px] font-semibold leading-none tabular-nums text-orange">
          {currentValue != null ? Math.round(currentValue) : '--'}
        </span>
        <span className="text-[12px] text-text-3">%</span>
        <span className="text-[12px] text-text-3 ml-auto font-medium uppercase tracking-wider">
          CPU
        </span>
      </div>
      <ResponsiveContainer width="100%" height={64}>
        <AreaChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#F59E2E" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#F59E2E" stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="cpu"
            stroke="#F59E2E"
            strokeWidth={2}
            fill="url(#cpuGrad)"
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

/**
 * RAM Utilization Sparkline (#6FA8FF --blue)
 */
export function RamSparkline({ data, currentValue }) {
  const formatRam = (v) => {
    if (v == null) return '--'
    if (v >= 1024) return `${(v / 1024).toFixed(1)}G`
    return `${Math.round(v)}M`
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline gap-1.5">
        <span className="text-[28px] font-semibold leading-none tabular-nums text-blue">
          {formatRam(currentValue)}
        </span>
        <span className="text-[12px] text-text-3 ml-auto font-medium uppercase tracking-wider">
          RAM
        </span>
      </div>
      <ResponsiveContainer width="100%" height={64}>
        <AreaChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="ramGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6FA8FF" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#6FA8FF" stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="ram"
            stroke="#6FA8FF"
            strokeWidth={2}
            fill="url(#ramGrad)"
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
