import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CpuChipIcon,
  Squares2X2Icon,
  PlusCircleIcon,
  ClockIcon,
  ServerStackIcon,
  ArrowRightIcon,
  ArrowDownIcon,
  Bars3Icon,
  XMarkIcon,
  AcademicCapIcon,
  UserGroupIcon,
  BuildingLibraryIcon,
} from '@heroicons/react/24/outline'
import { Button, MetricCell, Meter } from '../components/ui/index'
import StatusBadge from '../components/ui/StatusBadge'
import { useAuth } from '../context/AuthContext'

const PREVIEW_NODES = [
  { id: 'node-beta-02', x: 260, y: 54, active: true },
  { id: 'node-alpha-01', x: 374, y: 120, active: true },
  { id: 'node-delta-04', x: 374, y: 244, active: true },
  { id: 'node-gamma-03', x: 260, y: 310, active: false },
  { id: 'node-epsilon-05', x: 146, y: 244, active: false },
  { id: 'node-zeta-06', x: 146, y: 120, active: false },
]

const PREVIEW_JOBS = [
  {
    id: '7a3f89e2',
    image: 'pytorch:2.2.0-cuda12.1-cudnn8',
    status: 'running',
    cpu: '8 CPU',
    progress: 25,
    chunks: '1/4',
  },
  {
    id: '9b2c41d0',
    image: 'python:3.11-slim-data-pipeline',
    status: 'running',
    cpu: '4 CPU',
    progress: null,
    chunks: null,
  },
  {
    id: '4f1092de',
    image: 'bioinformatics:2.14',
    status: 'done',
    cpu: '8 CPU',
    progress: 100,
    chunks: '3/3',
  },
]

const AUDIENCE_ITEMS = [
  {
    icon: AcademicCapIcon,
    title: 'Students & researchers',
    description:
      'Dispatch containerized experiments, simulations, and data pipelines across campus nodes without configuring clusters by hand.',
  },
  {
    icon: UserGroupIcon,
    title: 'Club & event coordinators',
    description:
      'Coordinate shared compute capacity for hackathons, student labs, and technical workshops from one transparent queue.',
  },
  {
    icon: BuildingLibraryIcon,
    title: 'Faculty & campus administrators',
    description:
      'Monitor node availability, utilization, and workload history across labs with sandboxed execution and clear telemetry.',
  },
]

const PLATFORM_MODULES = [
  {
    to: '/overview',
    icon: Squares2X2Icon,
    name: 'Overview',
    subtitle: 'Cluster telemetry & topology',
    description:
      'Watch live node connectivity, running and completed job counts, recent workloads, and real-time cluster activity.',
    cta: 'Open Overview',
  },
  {
    to: '/submit',
    icon: PlusCircleIcon,
    name: 'Submit job',
    subtitle: 'Containerized workload dispatch',
    description:
      'Choose Light, Standard, or Heavy compute profiles, toggle GPU acceleration, and split jobs across multiple shards.',
    cta: 'Open Submit job',
  },
  {
    to: '/jobs',
    icon: ClockIcon,
    name: 'Job history',
    subtitle: 'Search, filter & live logs',
    description:
      'Filter workloads by status or image name, inspect live execution logs and CPU/RAM charts, and download output artifacts.',
    cta: 'Open Job history',
  },
  {
    to: '/contribute',
    icon: ServerStackIcon,
    name: 'Contribute',
    subtitle: 'Node onboarding portal',
    description:
      'Attach idle lab workstations or servers to the campus grid using isolated Docker sandboxes and scoped infrastructure tokens.',
    cta: 'Open Contribute',
  },
]

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Check live grid capacity in Overview',
    description:
      'Open the Overview workspace to inspect online compute nodes, active packet routes, and current workload pressure across campus.',
    routeLabel: 'View Overview',
    to: '/overview',
  },
  {
    step: '02',
    title: 'Dispatch a container or filter existing runs',
    description:
      'Launch a new Docker job with preset resource limits and optional multi-node sharding, or search historical runs in Job history.',
    routeLabel: 'Submit a job',
    to: '/submit',
  },
  {
    step: '03',
    title: 'Monitor execution and expand the network',
    description:
      'Follow live stdout streams and shard progress per job, download computed results, or onboard spare campus machines via Contribute.',
    routeLabel: 'Join the grid',
    to: '/contribute',
  },
]

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { user } = useAuth()

  return (
    <div className="min-h-screen flex flex-col bg-bg text-text font-sans">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 w-full bg-bg border-b border-line">
        <div className="h-[72px] w-full flex items-center justify-between gap-4">
          <div className="flex items-center h-full">
            <Link
              to="/"
              className="h-full flex items-center gap-2.5 px-4 md:px-6 lg:px-10 border-r border-line shrink-0 text-text hover:bg-surface transition-colors duration-150"
            >
              <CpuChipIcon className="w-5 h-5 text-text shrink-0" />
              <span className="text-[16px] font-semibold tracking-tight">CampusGrid</span>
            </Link>

            <nav aria-label="Landing sections" className="hidden md:flex items-center h-full px-8 gap-7">
              <a
                href="#features"
                className="text-[14px] font-medium text-text-2 hover:text-text transition-colors duration-150"
              >
                Features
              </a>
              <a
                href="#modules"
                className="text-[14px] font-medium text-text-2 hover:text-text transition-colors duration-150"
              >
                Modules
              </a>
              <a
                href="#how-it-works"
                className="text-[14px] font-medium text-text-2 hover:text-text transition-colors duration-150"
              >
                How it works
              </a>
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-3 pr-6 lg:pr-10">
            {!user && (
              <Link to="/login">
                <Button variant="tertiary">Sign in</Button>
              </Link>
            )}
            <Link to="/overview">
              <Button variant="secondary" icon={<ArrowRightIcon className="w-4 h-4" />}>
                Go to Overview
              </Button>
            </Link>
          </div>

          <div className="flex md:hidden items-center pr-4">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="w-10 h-10 flex items-center justify-center text-text-2 hover:text-text transition-colors duration-150"
            >
              {mobileMenuOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-line bg-surface">
            <nav aria-label="Mobile landing navigation" className="flex flex-col border-b border-line">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-3.5 text-[15px] font-medium text-text-2 hover:text-text hover:bg-surface-2 border-b border-line"
              >
                Features
              </a>
              <a
                href="#modules"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-3.5 text-[15px] font-medium text-text-2 hover:text-text hover:bg-surface-2 border-b border-line"
              >
                Modules
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-3.5 text-[15px] font-medium text-text-2 hover:text-text hover:bg-surface-2"
              >
                How it works
              </a>
            </nav>
            <div className="p-4 flex flex-col gap-2">
              {!user && (
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="block">
                  <Button variant="tertiary" className="w-full">
                    Sign in
                  </Button>
                </Link>
              )}
              <Link to="/overview" onClick={() => setMobileMenuOpen(false)} className="block">
                <Button
                  variant="secondary"
                  className="w-full"
                  icon={<ArrowRightIcon className="w-4 h-4" />}
                >
                  Go to Overview
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 w-full">
        {/* Band 1: Hero */}
        <section className="w-full border-b border-line cg-gutter py-16 md:py-24">
          <div className="max-w-[1050px]">
            <div className="flex items-center gap-2 text-[15px] text-text-2 mb-5">
              <CpuChipIcon className="w-4 h-4 text-mint shrink-0" />
              <span>CampusGrid platform</span>
            </div>

            <h1 className="cg-display">
              <span className="text-text">Unify campus compute</span>{' '}
              <span className="text-text-2">
                in one structured grid for live monitoring, jobs, and nodes
              </span>
            </h1>

            <p className="text-[15px] text-text-2 mt-6 max-w-2xl leading-relaxed">
              CampusGrid replaces fragmented lab tools with a single operations workspace. Inspect
              cluster capacity, dispatch containerized workloads, track logs, and contribute idle
              hardware directly from the Overview hub.
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-8">
              <Link to="/overview">
                <Button variant="primary" icon={<ArrowRightIcon className="w-4 h-4" />}>
                  Open Overview
                </Button>
              </Link>
              <a href="#modules">
                <Button variant="tertiary" icon={<ArrowDownIcon className="w-4 h-4" />}>
                  Explore modules
                </Button>
              </a>
            </div>
          </div>
        </section>

        {/* Band 2: Structured UI Preview */}
        <section aria-label="Platform workspace preview" className="w-full border-b border-line">
          {/* Preview Metric Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 min-[1100px]:grid-cols-4 gap-[1px] bg-line border-b border-line">
            <div className="bg-bg">
              <MetricCell label="Active nodes" value={6} dotColor="bg-mint" subtext="online across campus" />
            </div>
            <div className="bg-bg">
              <MetricCell label="Running workloads" value={3} dotColor="bg-orange" subtext="containerized shards" />
            </div>
            <div className="bg-bg">
              <MetricCell label="Completed runs" value={5} dotColor="bg-blue" subtext="artifacts ready" />
            </div>
            <div className="bg-bg">
              <MetricCell label="Operational modules" value={4} subtext="unified workspace" />
            </div>
          </div>

          {/* Preview 2/3 Topology + 1/3 Queue */}
          <div className="grid grid-cols-1 min-[1100px]:grid-cols-3 gap-[1px] bg-line">
            {/* 2/3 Topology Preview */}
            <div className="min-[1100px]:col-span-2 bg-bg flex flex-col">
              <div className="flex items-center justify-between px-6 md:px-10 py-5 border-b border-line">
                <span className="cg-panel-title text-text">Live cluster topology preview</span>
                <div className="flex items-center gap-4 text-[13px] text-text-3 tabular-nums">
                  <span className="inline-flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-mint" aria-hidden="true" />
                    <span>6 online</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-orange" aria-hidden="true" />
                    <span>3 active</span>
                  </span>
                </div>
              </div>

              <div className="flex-1 flex items-center justify-center px-6 py-8 min-h-[340px]">
                <svg
                  className="w-full max-w-[520px] h-auto"
                  viewBox="0 0 520 364"
                  role="img"
                  aria-label="CampusGrid live cluster topology preview"
                >
                  {PREVIEW_NODES.map((node) => (
                    <line
                      key={`edge-${node.id}`}
                      x1="260"
                      y1="182"
                      x2={node.x}
                      y2={node.y}
                      stroke={node.active ? 'var(--orange)' : 'var(--line)'}
                      strokeWidth="1"
                      strokeDasharray={node.active ? '4 4' : undefined}
                    />
                  ))}

                  <circle cx="260" cy="182" r="7" fill="var(--blue)" />
                  <text
                    x="260"
                    y="204"
                    textAnchor="middle"
                    fill="var(--text-3)"
                    fontSize="12"
                    fontFamily="Inter Tight, Inter, sans-serif"
                  >
                    Orchestrator
                  </text>

                  {PREVIEW_NODES.map((node) => (
                    <g key={node.id}>
                      <circle cx={node.x} cy={node.y} r="6" fill="var(--mint)" />
                      <text
                        x={node.x}
                        y={node.y + 20}
                        textAnchor="middle"
                        fill="var(--text-2)"
                        fontSize="11"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {node.id}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>

            {/* 1/3 Recent Queue Preview */}
            <div className="min-[1100px]:col-span-1 bg-bg flex flex-col">
              <div className="flex items-center justify-between px-6 md:px-10 py-5 border-b border-line">
                <span className="cg-panel-title text-text">Active queue snapshot</span>
                <Link
                  to="/overview"
                  className="inline-flex items-center gap-1.5 text-[14px] text-text-2 hover:text-text transition-colors duration-150"
                >
                  <span>Inspect live</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="flex-1 divide-y divide-line">
                {PREVIEW_JOBS.map((job) => (
                  <div
                    key={job.id}
                    className="px-6 md:px-10 py-5 hover:bg-surface transition-colors duration-150"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-[13px] text-text">{job.id}</span>
                        <span className="text-[12px] text-text-3 tabular-nums">{job.cpu}</span>
                      </div>
                      <StatusBadge status={job.status} />
                    </div>
                    <p className="font-mono text-[14px] text-text-2 truncate mt-1.5" title={job.image}>
                      {job.image}
                    </p>
                    {job.progress !== null && (
                      <div className="mt-3 flex items-center gap-3">
                        <div className="flex-1 max-w-[120px]">
                          <Meter value={job.progress} showPercent={false} />
                        </div>
                        <span className="font-mono text-[12px] text-text-3 tabular-nums">
                          {job.chunks}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Band 3: Core Capabilities / Audience */}
        <section id="features" className="w-full border-b border-line">
          <div className="cg-cell border-b border-line">
            <p className="text-[14px] text-text-3 mb-2">Features</p>
            <h2 className="cg-section-title text-text max-w-2xl">
              Built for every group running workloads on campus
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-[1px] bg-line">
            {AUDIENCE_ITEMS.map((item) => (
              <div
                key={item.title}
                className="bg-bg cg-cell flex flex-col justify-between gap-4 hover:bg-surface transition-colors duration-150"
              >
                <div>
                  <item.icon className="w-5 h-5 text-mint mb-4" />
                  <h3 className="text-[20px] font-semibold tracking-tight text-text mb-2">
                    {item.title}
                  </h3>
                  <p className="text-[15px] text-text-2 leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Band 4: Platform Modules (1:1 with live routes) */}
        <section id="modules" className="w-full border-b border-line">
          <div className="cg-cell border-b border-line flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-[14px] text-text-3 mb-2">Modules</p>
              <h2 className="cg-section-title text-text">
                Four connected workspaces from one hub
              </h2>
            </div>
            <Link
              to="/overview"
              className="inline-flex items-center gap-2 text-[14px] text-text-2 hover:text-text transition-colors duration-150"
            >
              <span>Launch Overview</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 min-[1100px]:grid-cols-4 gap-[1px] bg-line">
            {PLATFORM_MODULES.map((mod) => (
              <Link
                key={mod.to}
                to={mod.to}
                className="bg-bg cg-cell flex flex-col justify-between gap-8 hover:bg-surface transition-colors duration-150 group"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <mod.icon className="w-5 h-5 text-mint shrink-0" />
                    <span className="font-mono text-[12px] text-text-3">{mod.to}</span>
                  </div>
                  <h3 className="text-[22px] font-semibold tracking-tight text-text mb-1">
                    {mod.name}
                  </h3>
                  <p className="text-[13px] text-text-3 mb-4">{mod.subtitle}</p>
                  <p className="text-[15px] text-text-2 leading-relaxed">{mod.description}</p>
                </div>

                <div className="inline-flex items-center gap-2 text-[14px] font-medium text-text group-hover:text-mint transition-colors duration-150">
                  <span>{mod.cta}</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Band 5: Workflow / How It Works */}
        <section id="how-it-works" className="w-full border-b border-line">
          <div className="cg-cell border-b border-line">
            <p className="text-[14px] text-text-3 mb-2">How it works</p>
            <h2 className="cg-section-title text-text">
              Move from Overview into live campus workflows
            </h2>
          </div>

          <div className="divide-y divide-line">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="cg-cell grid grid-cols-1 md:grid-cols-[100px_1fr_auto] items-start md:items-center gap-6 hover:bg-surface transition-colors duration-150"
              >
                <span className="font-mono text-[28px] font-semibold text-mint tabular-nums">
                  {item.step}
                </span>
                <div className="max-w-2xl">
                  <h3 className="text-[20px] font-semibold tracking-tight text-text mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-[15px] text-text-2 leading-relaxed">{item.description}</p>
                </div>
                <div className="w-full md:w-[220px] flex md:justify-end">
                  <Link to={item.to} className="w-full md:w-auto">
                    <Button
                      variant="secondary"
                      className="w-full md:w-[200px]"
                      icon={<ArrowRightIcon className="w-4 h-4" />}
                    >
                      {item.routeLabel}
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Band 6: Bottom Call-to-Action Banner */}
        <section aria-label="Get started" className="w-full border-b border-line">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-[1px] bg-line">
            <div className="md:col-span-2 bg-bg cg-cell flex flex-col justify-center">
              <h2 className="text-[28px] md:text-[34px] font-semibold tracking-tight text-text">
                Start directly in the Overview hub
              </h2>
              <p className="text-[15px] text-text-2 mt-2 max-w-xl">
                Explore active compute nodes, submit containerized jobs, and inspect execution logs
                across the campus grid.
              </p>
            </div>
            <Link
              to="/overview"
              className="md:col-span-1 flex items-center justify-center min-h-[112px] px-8 py-8 bg-invert-bg text-invert-text text-[20px] font-semibold rounded-none hover:opacity-90 transition-colors duration-150"
            >
              Open Overview
            </Link>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="w-full bg-bg cg-gutter py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <CpuChipIcon className="w-5 h-5 text-text-2 shrink-0" />
            <span className="text-[15px] font-semibold text-text">CampusGrid</span>
            <span className="text-[14px] text-text-3">
              Distributed campus compute operations
            </span>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-[14px]">
            <Link to="/overview" className="text-text-2 hover:text-text transition-colors duration-150">
              Overview
            </Link>
            <Link to="/submit" className="text-text-2 hover:text-text transition-colors duration-150">
              Submit job
            </Link>
            <Link to="/jobs" className="text-text-2 hover:text-text transition-colors duration-150">
              Job history
            </Link>
            <Link to="/contribute" className="text-text-2 hover:text-text transition-colors duration-150">
              Contribute
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
