import Link from "next/link"
import { TraceSummary } from "@/lib/api"

const STATUS_COLORS: Record<string, string> = {
  success: "text-success",
  error: "text-danger",
  running: "text-warning",
}

export default function TraceList({ traces }: { traces: TraceSummary[] }) {
  return (
    <div className="bg-surface border border-border rounded">
      <div className="px-4 py-3 border-b border-border text-xs text-slate-500">
        Recent Traces
      </div>
      <div className="divide-y divide-border">
        {traces.length === 0 && (
          <div className="p-4 text-sm text-slate-600">No traces yet.</div>
        )}
        {traces.map((t) => (
          <Link
            key={t.id}
            href={`/traces/${t.id}`}
            className="flex items-center gap-4 px-4 py-3 hover:bg-white/5 transition-colors"
          >
            <span className={`text-xs font-bold w-16 ${STATUS_COLORS[t.status]}`}>
              {t.status}
            </span>
            <span className="flex-1 text-sm text-slate-300 truncate">
              {t.query ?? t.id}
            </span>
            <span className="text-xs text-slate-500 w-24 text-right">
              {t.total_tokens.toLocaleString()} tok
            </span>
            <span className="text-xs text-slate-500 w-20 text-right">
              {t.total_duration_ms}ms
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
