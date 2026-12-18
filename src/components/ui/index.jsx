import React, { useState } from 'react'

export function Spinner({ size = 'md' }) {
  const s =
    size === 'sm'
      ? 'w-4 h-4 border-2'
      : size === 'lg'
        ? 'w-8 h-8 border-2'
        : 'w-6 h-6 border-2'
  return <div className={`${s} border-line border-t-mint rounded-full animate-spin`} />
}

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-bg border border-line rounded-none p-6 ${className}`}>
      {children}
    </div>
  )
}

/**
 * Pill button: 40px high, rounded-full, label left and optional icon right.
 * Variants: secondary (default, --surface), tertiary (transparent + --line),
 * primary (white fill, dark text), danger/destructive (transparent, --red text & border), ghost.
 */
export function Button({
  children,
  onClick,
  disabled,
  variant = 'secondary',
  size = 'md',
  className = '',
  type = 'button',
  icon,
}) {
  const base =
    'inline-flex items-center justify-between gap-3 rounded-full font-medium transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-mint disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap'
  const sizes = {
    sm: 'h-10 px-4 text-[14px]',
    md: 'h-10 px-5 text-[14px]',
    lg: 'h-10 px-6 text-[15px]',
  }
  const variants = {
    default: 'bg-surface text-text hover:bg-surface-2',
    secondary: 'bg-surface text-text hover:bg-surface-2',
    tertiary: 'bg-transparent border border-line text-text hover:bg-surface',
    primary: 'bg-invert-bg text-invert-text hover:opacity-90',
    danger: 'bg-transparent border border-red text-red hover:bg-surface',
    destructive: 'bg-transparent border border-red text-red hover:bg-surface',
    ghost: 'bg-transparent text-text-2 hover:text-text hover:bg-surface',
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${sizes[size] || sizes.md} ${variants[variant] || variants.secondary} ${className}`}
    >
      <span className="inline-flex items-center gap-2">{children}</span>
      {icon && <span className="shrink-0 w-4 h-4 flex items-center justify-center">{icon}</span>}
    </button>
  )
}

export function Chip({ children, active = false, onClick, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center h-[34px] px-4 rounded-full text-[14px] font-medium transition-colors duration-150 whitespace-nowrap ${
        active
          ? 'bg-invert-bg text-invert-text border border-invert-bg'
          : 'bg-transparent border border-line text-text-3 hover:text-text hover:bg-surface'
      } ${className}`}
    >
      {children}
    </button>
  )
}

export function Meter({ value = 0, label, showPercent = true, className = '' }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)))
  const fillColor =
    clamped >= 90 ? 'bg-red' : clamped >= 75 ? 'bg-orange' : 'bg-mint'

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {label && <span className="text-[12px] text-text-3 w-9 shrink-0">{label}</span>}
      <div className="flex-1 h-1 bg-line overflow-hidden rounded-none">
        <div
          className={`h-full ${fillColor} transition-colors duration-150`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showPercent && (
        <span className="text-[12px] text-text-2 tabular-nums w-9 text-right shrink-0">
          {clamped}%
        </span>
      )}
    </div>
  )
}

export function MetricCell({
  label,
  value,
  dotColor,
  subtext,
  sparkline,
  className = '',
}) {
  return (
    <div className={`cg-cell flex flex-col justify-between min-h-[128px] ${className}`}>
      <div className="flex items-center gap-2">
        {dotColor && <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} aria-hidden="true" />}
        <span className="text-[14px] text-text-3 font-medium">{label}</span>
      </div>

      <div className="flex items-end justify-between gap-4 mt-4">
        <div className="flex items-baseline gap-2.5">
          <span className="cg-big-number text-text">{value ?? 0}</span>
          {subtext && <span className="text-[13px] text-text-3">{subtext}</span>}
        </div>
        {sparkline && <div className="w-[72px] h-[32px] shrink-0">{sparkline}</div>}
      </div>
    </div>
  )
}

export function HeroBand({
  icon,
  eyebrow,
  lead,
  rest,
  compact = false,
  className = '',
}) {
  return (
    <section
      className={`w-full border-b border-line cg-gutter ${
        compact ? 'py-12' : 'py-24'
      } ${className}`}
    >
      <div className="max-w-[1050px]">
        <div className="flex items-center gap-2 text-[15px] text-text-2 mb-4">
          {icon && <span className="w-4 h-4 text-text-2 flex items-center justify-center">{icon}</span>}
          <span>{eyebrow}</span>
        </div>
        <h1 className="cg-display">
          <span className="text-text">{lead}</span>{' '}
          {rest && <span className="text-text-2">{rest}</span>}
        </h1>
      </div>
    </section>
  )
}

export function SkeletonRow({ cols = 5 }) {
  return (
    <tr className="border-b border-line h-[56px]">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div
            className="h-4 bg-surface rounded-none"
            style={{ width: `${55 + ((i * 19) % 35)}%` }}
          />
        </td>
      ))}
    </tr>
  )
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-start justify-center py-8 gap-4">
      {icon && <div className="text-text-3 w-5 h-5">{icon}</div>}
      <p className="text-[15px] text-text-2">
        {description || title}
      </p>
      {action}
    </div>
  )
}

export function Badge({ children, color = 'gray', className = '' }) {
  const colors = {
    gray: 'text-text-2',
    blue: 'text-blue',
    mint: 'text-mint',
    green: 'text-mint',
    amber: 'text-orange',
    orange: 'text-orange',
    red: 'text-red',
  }
  return (
    <span
      className={`inline-flex items-center h-6 px-2.5 rounded-full border border-line text-[12px] font-medium ${colors[color] || colors.gray} ${className}`}
    >
      {children}
    </span>
  )
}

export function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    if (!text) return
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="h-8 px-3 rounded-full border border-line text-[12px] font-medium text-text-2 hover:text-text hover:bg-surface-2 transition-colors duration-150"
    >
      {copied ? 'Copied' : 'Copy'}
    </button>
  )
}

export function CodeBlock({ code, language = '' }) {
  return (
    <div className="border border-line rounded-none bg-bg overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-line bg-surface">
        <span className="text-[12px] text-text-3 font-mono">{language || 'Code'}</span>
        <CopyButton text={code} />
      </div>
      <pre className="p-5 text-[13px] font-mono text-text-2 overflow-x-auto whitespace-pre leading-relaxed">
        {code}
      </pre>
    </div>
  )
}
