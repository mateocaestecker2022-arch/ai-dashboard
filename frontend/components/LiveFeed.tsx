"use client"

const AGENT_COLORS: Record<string, string> = {
  Planner: "#6366f1",
  Coder: "#22c55e",
  Reviewer: "#f59e0b",
  Memory: "#818cf8",
  Analyzer: "#ef4444",
  Leader: "#94a3b8",
}

export default function LiveFeed({ events }: { events: unknown[] }) {
  return (
    <div className="bg-surface border border-border rounded">
      <div className="px-4 py-3 border-b border-border text-xs text-slate-500 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
        Live Feed
      </div>
      <div className="divide-y divide-border max-h-[320px] overflow-y-auto">
        {events.length === 0 && (
          <div className="p-4 text-xs text-slate-600">Waiting for events...</div>
        )}
        {(events as Record<string, unknown>[]).map((e, i) => (
          <div key={i} className="px-4 py-2 text-xs">
            <div className="flex items-center gap-2">
              <span
                className="font-bold"
                style={{ color: AGENT_COLORS[e.agent as string] ?? "#94a3b8" }}
              >
                {e.agent as string}
              </span>
              <span className="text-slate-500">{e.event as string}</span>
              {(e.tokens_input as number) > 0 && (
                <span className="ml-auto text-slate-600">
                  {((e.tokens_input as number) + (e.tokens_output as number)).toLocaleString()} tok
                </span>
              )}
            </div>
            {(e.duration_ms as number) > 0 && (
              <div className="text-slate-600 mt-0.5">{e.duration_ms as number}ms</div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
