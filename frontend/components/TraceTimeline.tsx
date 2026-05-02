import { Event } from "@/lib/api"

const AGENT_COLORS: Record<string, string> = {
  Planner: "#6366f1",
  Coder: "#22c55e",
  Reviewer: "#f59e0b",
  Memory: "#818cf8",
  Analyzer: "#ef4444",
  Leader: "#94a3b8",
}

export default function TraceTimeline({ events }: { events: Event[] }) {
  const relevant = events.filter((e) => e.event_type === "llm_call")
  const maxDuration = Math.max(...relevant.map((e) => e.duration_ms), 1)

  return (
    <div className="space-y-2">
      {relevant.map((e) => (
        <div key={e.id} className="flex items-center gap-3">
          <span
            className="text-xs font-bold w-20 shrink-0"
            style={{ color: AGENT_COLORS[e.agent] ?? "#94a3b8" }}
          >
            {e.agent}
          </span>
          <div className="flex-1 bg-border rounded-full h-4 overflow-hidden relative">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${(e.duration_ms / maxDuration) * 100}%`,
                background: AGENT_COLORS[e.agent] ?? "#6366f1",
                opacity: 0.8,
              }}
            />
          </div>
          <span className="text-xs text-slate-500 w-16 text-right shrink-0">
            {e.duration_ms}ms
          </span>
          <span className="text-xs text-slate-600 w-20 text-right shrink-0">
            {(e.tokens_input + e.tokens_output).toLocaleString()} tok
          </span>
        </div>
      ))}
    </div>
  )
}
