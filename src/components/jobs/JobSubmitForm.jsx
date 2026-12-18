import React, { useState } from 'react'
import {
  ChevronDownIcon,
  CubeIcon,
  Cog6ToothIcon,
  ChevronRightIcon,
  ShieldCheckIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline'
import { Button, CodeBlock, Badge, Spinner } from '../ui/index'
import { useSubmitJob } from '../../hooks/useJobs'

const DOCKERFILE_TEMPLATE = `FROM python:3.11-slim
WORKDIR /job
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY script.py .
CMD ["python", "script.py"]
# Write all outputs to /job/output/`

const SPLIT_VARS_TEMPLATE = `# For split jobs, read from env:
import os
start = int(os.environ.get("CHUNK_START", 0))
end   = int(os.environ.get("CHUNK_END", 100000))
idx   = int(os.environ.get("CHUNK_INDEX", 0))
total = int(os.environ.get("CHUNK_TOTAL", 1))`

export default function JobSubmitForm() {
  const { mutate: submit, isPending } = useSubmitJob()

  const [image, setImage] = useState('')
  const [cpu, setCpu] = useState(4)
  const [memory, setMemory] = useState('8g')
  const [gpu, setGpu] = useState(false)
  const [timeout, setTimeoutVal] = useState(3600)
  const [numChunks, setNumChunks] = useState(4)
  const [strategy, setStrategy] = useState('row_range')
  const [totalRows, setTotalRows] = useState(100000)
  const [filesInput, setFilesInput] = useState('part-001.csv, part-002.csv, part-003.csv, part-004.csv')
  const [paramsInput, setParamsInput] = useState('lr=0.001, lr=0.005, lr=0.01, lr=0.05')
  const [advOpen, setAdvOpen] = useState(false)
  const [splitEnabled, setSplitEnabled] = useState(false)
  const [preset, setPreset] = useState(1)
  const [envText, setEnvText] = useState('')
  const [envError, setEnvError] = useState('')

  const presets = [
    { name: 'Light', cpu: 1, mem: '2g', desc: 'Web apps, scripts' },
    { name: 'Standard', cpu: 4, mem: '8g', desc: 'CI/CD, API' },
    { name: 'Heavy', cpu: 8, mem: '16g', desc: 'ML Training, Big Data' },
  ]

  const validateEnvJson = (raw) => {
    const trimmed = raw.trim()
    if (!trimmed) {
      setEnvError('')
      return true
    }
    try {
      const parsed = JSON.parse(trimmed)
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        setEnvError('Environment variables must be a JSON object, e.g. {"KEY": "value"}')
        return false
      }
      setEnvError('')
      return true
    } catch {
      setEnvError('Invalid JSON syntax in runtime environment configuration')
      return false
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!image.trim()) return
    if (!validateEnvJson(envText)) return

    const payload = {
      image: image.trim(),
      cpu,
      memory,
      gpu,
      timeout_seconds: timeout,
    }
    if (splitEnabled) {
      if (strategy === 'file_list') {
        const files = filesInput
          .split(/[,\n]/)
          .map((s) => s.trim())
          .filter(Boolean)
        payload.split_by = {
          strategy: 'file_list',
          num_chunks: numChunks,
          files: files.length ? files : ['part-001.csv', 'part-002.csv'],
        }
      } else if (strategy === 'param_grid') {
        const items = paramsInput
          .split(/[,\n]/)
          .map((s) => s.trim())
          .filter(Boolean)
        const params = (items.length ? items : ['lr=0.001', 'lr=0.01']).map((item) => {
          const eq = item.indexOf('=')
          if (eq > 0) {
            const key = item.slice(0, eq).trim()
            const rawVal = item.slice(eq + 1).trim()
            const numVal = Number(rawVal)
            return { [key]: rawVal !== '' && !Number.isNaN(numVal) ? numVal : rawVal }
          }
          return { value: item }
        })
        payload.split_by = {
          strategy: 'param_grid',
          num_chunks: params.length,
          params,
        }
      } else {
        const parsedRows = Math.max(numChunks, Number(totalRows) || numChunks * 25000)
        payload.split_by = {
          strategy: 'row_range',
          num_chunks: numChunks,
          total_rows: parsedRows,
        }
      }
    }
    submit(payload)
  }

  const applyPreset = (p, i) => {
    setCpu(p.cpu)
    setMemory(p.mem)
    setPreset(i)
  }

  return (
    <div className="max-w-6xl">
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-10">
        <div className="space-y-8">
          {/* Core Container Identity */}
          <div className="space-y-4">
            <label
              htmlFor="container-image-input"
              className="block text-[12px] font-medium uppercase tracking-[0.2em] text-text-3"
            >
              Container Image
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-text-3 group-focus-within:text-mint transition-colors">
                <CubeIcon className="w-5 h-5" />
              </div>
              <input
                id="container-image-input"
                type="text"
                placeholder="e.g. library/ubuntu:latest"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full bg-surface border border-line rounded-none pl-12 pr-5 py-4 text-[15px] text-text placeholder:text-text-3 focus:outline-none focus:border-mint transition-colors font-mono"
                required
              />
            </div>

            {/* Resource Profile Presets */}
            <div className="pt-4">
              <span className="block text-[12px] font-medium uppercase tracking-[0.2em] text-text-3 mb-4">
                Resource Profile
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-[1px] bg-line border border-line">
                {presets.map((p, i) => {
                  const active = preset === i
                  return (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => applyPreset(p, i)}
                      className={`flex flex-col p-6 text-left transition-colors duration-150 border ${
                        active
                          ? 'border-mint bg-surface-2'
                          : 'border-transparent bg-surface hover:bg-surface-2'
                      }`}
                    >
                      <p className={`text-[16px] font-semibold tracking-tight mb-1.5 ${active ? 'text-mint' : 'text-text'}`}>
                        {p.name}
                      </p>
                      <p className="text-[12px] font-mono text-text-2 mb-3">
                        {p.cpu} vCPU &bull; {p.mem}
                      </p>
                      <p className="text-[13px] text-text-3 leading-relaxed">{p.desc}</p>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Parallel Orchestration (Sharding) */}
          <div className="bg-surface border border-line rounded-none p-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-[16px] font-semibold text-text">Parallel Orchestration</h3>
                <p className="text-[13px] text-text-3 mt-1">
                  Split workload across multiple compute nodes
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={splitEnabled}
                aria-label="Toggle parallel orchestration"
                onClick={() => setSplitEnabled(!splitEnabled)}
                className={`w-14 h-7 relative flex items-center rounded-full transition-colors cursor-pointer border ${
                  splitEnabled ? 'bg-mint/20 border-mint' : 'bg-bg border-line'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full transition-transform ${
                    splitEnabled ? 'translate-x-8 bg-mint' : 'translate-x-1 bg-text-3'
                  }`}
                />
              </button>
            </div>

            {splitEnabled && (
              <div className="space-y-8 pt-8 mt-8 border-t border-line">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[12px] font-medium uppercase tracking-[0.2em] text-text-3">
                      Partitioning Strategy
                    </span>
                    <Badge color="blue">{strategy}</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-[1px] bg-line border border-line">
                    {[
                      { id: 'row_range', label: 'Row Range' },
                      { id: 'file_list', label: 'File List' },
                      { id: 'param_grid', label: 'Param Grid' },
                    ].map(({ id, label }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setStrategy(id)}
                        className={`py-3 text-[13px] font-medium transition-colors ${
                          strategy === id
                            ? 'bg-surface-2 text-text'
                            : 'bg-bg text-text-3 hover:text-text'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {strategy === 'row_range' && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label
                        htmlFor="split-total-rows"
                        className="text-[12px] font-medium uppercase tracking-[0.2em] text-text-3"
                      >
                        Total Dataset Rows
                      </label>
                      <span className="text-[11px] font-mono text-text-3">
                        ~{Math.max(1, Math.floor((Number(totalRows) || 0) / numChunks)).toLocaleString()} rows/shard
                      </span>
                    </div>
                    <input
                      id="split-total-rows"
                      type="number"
                      min={1}
                      step={1}
                      value={totalRows}
                      onChange={(e) => setTotalRows(e.target.value)}
                      className="w-full px-4 py-3 text-[14px] font-mono bg-bg border border-line rounded-none text-text focus:border-mint focus:outline-none"
                    />
                  </div>
                )}

                {strategy === 'file_list' && (
                  <div>
                    <label
                      htmlFor="split-files"
                      className="block text-[12px] font-medium uppercase tracking-[0.2em] text-text-3 mb-2"
                    >
                      Input Files (comma-separated)
                    </label>
                    <input
                      id="split-files"
                      type="text"
                      value={filesInput}
                      onChange={(e) => setFilesInput(e.target.value)}
                      placeholder="part-001.csv, part-002.csv, part-003.csv, part-004.csv"
                      className="w-full px-4 py-3 text-[13px] font-mono bg-bg border border-line rounded-none text-text focus:border-mint focus:outline-none"
                    />
                  </div>
                )}

                {strategy === 'param_grid' && (
                  <div>
                    <label
                      htmlFor="split-params"
                      className="block text-[12px] font-medium uppercase tracking-[0.2em] text-text-3 mb-2"
                    >
                      Parameter Sweep Sets (comma-separated)
                    </label>
                    <input
                      id="split-params"
                      type="text"
                      value={paramsInput}
                      onChange={(e) => setParamsInput(e.target.value)}
                      placeholder="lr=0.001, lr=0.005, lr=0.01, lr=0.05"
                      className="w-full px-4 py-3 text-[13px] font-mono bg-bg border border-line rounded-none text-text focus:border-mint focus:outline-none"
                    />
                  </div>
                )}

                {strategy !== 'param_grid' && (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[12px] font-medium uppercase tracking-[0.2em] text-text-3">
                        Target Shards
                      </span>
                      <span className="text-[12px] font-mono text-mint tabular-nums">
                        {numChunks} SHARDS
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-[1px] bg-line border border-line">
                      {[2, 4, 8, 16].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setNumChunks(n)}
                          className={`h-12 text-[14px] font-mono font-medium transition-colors border ${
                            numChunks === n
                              ? 'border-mint bg-surface-2 text-mint'
                              : 'border-transparent bg-bg text-text-3 hover:text-text'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Advanced Orchestration */}
          <div className="border border-line rounded-none bg-surface">
            <button
              type="button"
              onClick={() => setAdvOpen(!advOpen)}
              aria-expanded={advOpen}
              className="w-full flex items-center justify-between p-6 hover:bg-surface-2 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <Cog6ToothIcon className={`w-5 h-5 ${advOpen ? 'text-orange' : 'text-text-3'}`} />
                <span className="text-[14px] font-medium text-text">
                  Advanced Orchestration
                </span>
              </div>
              <ChevronDownIcon
                className={`w-5 h-5 transition-transform duration-200 ${
                  advOpen ? 'rotate-180 text-orange' : 'text-text-3'
                }`}
              />
            </button>

            {advOpen && (
              <div className="p-8 border-t border-line grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="job-timeout-input"
                    className="block text-[12px] font-medium uppercase tracking-[0.2em] text-text-3 mb-3"
                  >
                    Timeout Policy (sec)
                  </label>
                  <input
                    id="job-timeout-input"
                    type="number"
                    min={10}
                    value={timeout}
                    onChange={(e) => setTimeoutVal(Number(e.target.value))}
                    className="w-full bg-bg border border-line rounded-none px-4 py-3 text-[14px] text-text focus:outline-none focus:border-mint transition-colors font-mono"
                  />
                </div>

                <div>
                  <span className="block text-[12px] font-medium uppercase tracking-[0.2em] text-text-3 mb-3">
                    GPU Acceleration
                  </span>
                  <button
                    type="button"
                    onClick={() => setGpu(!gpu)}
                    className={`w-full h-[46px] rounded-none border flex items-center justify-between px-4 transition-colors ${
                      gpu
                        ? 'bg-surface-2 border-orange text-orange'
                        : 'bg-bg border-line text-text-2 hover:text-text'
                    }`}
                  >
                    <span className="text-[13px] font-medium">
                      {gpu ? 'GPU Compute Enabled' : 'Require GPU Node'}
                    </span>
                    {gpu ? (
                      <CheckCircleIcon className="w-5 h-5" />
                    ) : (
                      <span className="w-4 h-4 rounded-full border border-line" />
                    )}
                  </button>
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="job-env-json"
                    className="block text-[12px] font-medium uppercase tracking-[0.2em] text-text-3 mb-3"
                  >
                    Runtime Environment JSON (optional check)
                  </label>
                  <textarea
                    id="job-env-json"
                    value={envText}
                    onChange={(e) => {
                      setEnvText(e.target.value)
                      if (envError) validateEnvJson(e.target.value)
                    }}
                    onBlur={(e) => validateEnvJson(e.target.value)}
                    placeholder='{"ENV_VAR": "value"}'
                    className="w-full bg-bg border border-line rounded-none px-4 py-3 text-[13px] text-text placeholder:text-text-3 font-mono focus:outline-none focus:border-mint resize-none h-24"
                  />
                  {envError && <p className="text-[12px] text-red mt-2">{envError}</p>}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Column */}
        <div className="space-y-6 lg:sticky lg:top-24 self-start">
          {/* Submission Protocol */}
          <div className="bg-surface border border-line rounded-none p-6">
            <h3 className="text-[14px] font-semibold text-text mb-6 flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-mint shrink-0" />
              <span>Execution protocol</span>
            </h3>
            <div className="space-y-4">
              {[
                'Image resolution & verification',
                'Distributed shard allocation',
                'Sandboxed execution layer',
                'Encrypted output retrieval',
              ].map((step, i) => (
                <div key={step} className="flex gap-3 items-center">
                  <span className="w-7 h-7 border border-line bg-bg text-text-2 font-mono text-[12px] flex items-center justify-center shrink-0">
                    0{i + 1}
                  </span>
                  <p className="text-[13px] text-text-2">{step}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Dockerfile Preview */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-text-3">
                Runtime Config
              </p>
              <Badge color="gray">Dockerfile</Badge>
            </div>
            <CodeBlock code={DOCKERFILE_TEMPLATE} language="dockerfile" />
          </div>

          {/* Conditional Shard Mapper Preview */}
          {splitEnabled && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-mint">
                  Shard Mapper
                </p>
                <Badge color="blue">Env vars</Badge>
              </div>
              <CodeBlock code={SPLIT_VARS_TEMPLATE} language="python" />
            </div>
          )}

          {/* Submit Action */}
          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isPending || !image.trim()}
              className="w-full h-12 !justify-center text-[15px]"
            >
              {isPending ? (
                <>
                  <Spinner size="sm" />
                  <span>Dispatching...</span>
                </>
              ) : (
                <>
                  <span>Dispatch</span>
                  <ChevronRightIcon className="w-4 h-4" />
                </>
              )}
            </Button>
            <div className="flex items-center justify-center gap-2 mt-4 text-text-3">
              <ShieldCheckIcon className="w-4 h-4 text-mint" />
              <p className="text-[12px]">Sandboxed Docker Execution</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
