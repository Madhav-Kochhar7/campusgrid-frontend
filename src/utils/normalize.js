/**
 * Defensive adapters normalizing backend API payloads to consistent UI props.
 */
export function normalizeNode(n) {
  if (!n) return n
  const id = n.node_id ?? n.id
  const ramMb = n.total_ram_mb ?? n.ram_mb ?? 0
  const freeRamMb = n.free_ram_mb
  const cpuUsage =
    n.cpu_usage ??
    (n.free_cpu_pct != null ? Math.max(0, Math.min(100, 100 - n.free_cpu_pct)) : 0)
  const ramUsage =
    n.ram_usage ??
    (ramMb > 0 && freeRamMb != null
      ? Math.round(((ramMb - freeRamMb) / ramMb) * 100)
      : 0)
  const status = n.status ?? (n.current_job_id ? 'busy' : 'online')

  return {
    ...n,
    id,
    node_id: id,
    cpu_usage: cpuUsage,
    ram_usage: ramUsage,
    ram_mb: ramMb,
    gpu: n.gpu ?? n.gpu_model ?? (n.has_gpu ? 'GPU Enabled' : null),
    status,
  }
}

export function normalizeJob(j) {
  if (!j) return j
  const id = j.job_id ?? j.id
  return {
    ...j,
    id,
    job_id: id,
    cpu: j.cpu ?? j.cpu_req ?? 1,
    memory: j.memory ?? (j.memory_mb_req ? `${Math.round(j.memory_mb_req / 1024)}g` : '—'),
    gpu: Boolean(j.gpu ?? j.gpu_req),
    node_id: j.node_id ?? j.assigned_node_id ?? null,
    chunks: j.chunks ?? [],
    logs: j.logs ?? [],
  }
}

const LEGACY_SPLIT_STRATEGY_MAP = {
  distributed: 'row_range',
  concentrated: 'row_range',
}

export function normalizeSplitBy(splitBy, fallbackChunks = 4, fallbackRows = null) {
  if (!splitBy) return null
  const rawStrategy = splitBy.strategy || 'row_range'
  const strategy = LEGACY_SPLIT_STRATEGY_MAP[rawStrategy] ?? rawStrategy
  const num_chunks = Number(splitBy.num_chunks) || Number(fallbackChunks) || 4
  const normalized = { ...splitBy, strategy, num_chunks }

  if (strategy === 'row_range' && !normalized.total_rows) {
    normalized.total_rows = Number(fallbackRows) || num_chunks * 25000
  }
  return normalized
}

export function buildRetryPayload(job) {
  const payload = {
    image: job.image,
    cpu: job.cpu ?? job.cpu_req ?? 1,
    memory: job.memory ?? (job.memory_mb_req ? `${Math.round(job.memory_mb_req / 1024)}g` : '1g'),
    gpu: Boolean(job.gpu ?? job.gpu_req),
    timeout_seconds: job.timeout_seconds ?? 3600,
  }
  const rawSplit =
    job.split_by ??
    (job.split_strategy && job.total_chunks
      ? {
          strategy: job.split_strategy,
          num_chunks: job.total_chunks,
          total_rows: job.total_rows,
        }
      : null)

  const splitBy = normalizeSplitBy(rawSplit, job.total_chunks, job.total_rows)
  if (splitBy) {
    payload.split_by = splitBy
  }
  return payload
}
