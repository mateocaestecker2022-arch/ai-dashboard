import { Overview } from "@/lib/api"

export default function KPICards({ overview }: { overview: Overview | null }) {
  const kpis = [
    { label: "Total Traces", value: overview?.total_traces?.toLocaleString() ?? "—" },
    { label: "Avg Tokens / Trace", value: overview?.avg_tokens_per_trace?.toLocaleString() ?? "—" },
    { label: "Avg Latency", value: overview ? `${overview.avg_duration_ms}ms` : "—" },
    { label: "Error Rate", value: overview ? `${overview.error_rate}%` : "—", warn: (overview?.error_rate ?? 0) > 5 },
    { label: "Est. Cost", value: overview ? `$${overview.estimated_cost_usd}` : "—" },
  ]

  return (
    <div className="grid grid-cols-5 gap-3">
      {kpis.map((k) => (
        <div key={k.label} className="bg-surface border border-border rounded p-4">
          <div className="text-xs text-slate-500">{k.label}</div>
          <div className={`text-2xl font-bold mt-1 ${k.warn ? "text-warning" : "text-white"}`}>
            {k.value}
          </div>
        </div>
      ))}
    </div>
  )
}
