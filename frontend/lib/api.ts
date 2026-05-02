const BASE = process.env.NEXT_PUBLIC_API_URL

export async function fetchJSON<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) throw new Error(`${res.status} ${path}`)
  return res.json()
}

export const api = {
  overview: (projectId: string) =>
    fetchJSON<Overview>(`/metrics/overview?project_id=${projectId}`),

  tokens: (projectId: string) =>
    fetchJSON<TokenMetrics>(`/metrics/tokens?project_id=${projectId}`),

  latency: (projectId: string) =>
    fetchJSON<LatencyMetrics>(`/metrics/latency?project_id=${projectId}`),

  traces: (projectId: string, limit = 50) =>
    fetchJSON<TraceSummary[]>(`/traces?project_id=${projectId}&limit=${limit}`),

  trace: (id: string) =>
    fetchJSON<Trace>(`/traces/${id}`),

  traceFlow: (id: string) =>
    fetchJSON<TraceFlow>(`/traces/${id}/flow`),
}

export interface Overview {
  project_id: string
  total_traces: number
  avg_tokens_per_trace: number
  avg_duration_ms: number
  error_rate: number
  estimated_cost_usd: number
}

export interface TokenMetrics {
  total_tokens: number
  tokens_by_agent: Record<string, number>
  avg_tokens_per_trace: number
}

export interface LatencyMetrics {
  avg_duration_ms: number
  p95_duration_ms: number
  slowest_agent: string
  duration_by_agent: Record<string, number>
}

export interface TraceSummary {
  id: string
  project_id: string
  query: string | null
  total_tokens: number
  total_duration_ms: number
  status: "running" | "success" | "error"
  started_at: number
}

export interface Trace extends TraceSummary {
  events: Event[]
}

export interface Event {
  id: number
  agent: string
  event_type: string
  tokens_input: number
  tokens_output: number
  duration_ms: number
  status: string
  timestamp: number
}

export interface TraceFlow {
  trace_id: string
  nodes: FlowNode[]
  edges: FlowEdge[]
}

export interface FlowNode {
  id: string
  label: string
  tokens_in: number
  tokens_out: number
  duration_ms: number
  status: string
}

export interface FlowEdge {
  source: string
  target: string
}
