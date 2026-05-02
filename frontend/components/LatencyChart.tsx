"use client"

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from "recharts"
import { LatencyMetrics } from "@/lib/api"

export default function LatencyChart({ data }: { data: LatencyMetrics | null }) {
  const chartData = data
    ? Object.entries(data.duration_by_agent).map(([agent, ms]) => ({ agent, ms }))
    : []

  return (
    <div className="bg-surface border border-border rounded p-4">
      <div className="text-xs text-slate-500 mb-1">Latency by Agent (ms)</div>
      <div className="text-sm font-bold mb-4 flex gap-4">
        <span>Avg: {data?.avg_duration_ms ?? "—"}ms</span>
        <span className="text-slate-500">P95: {data?.p95_duration_ms ?? "—"}ms</span>
        {data?.slowest_agent && (
          <span className="text-warning text-xs">Slowest: {data.slowest_agent}</span>
        )}
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <XAxis dataKey="agent" tick={{ fontSize: 11, fill: "#94a3b8" }} />
          <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
          <Tooltip
            contentStyle={{ background: "#1a1d27", border: "1px solid #2a2d3a", borderRadius: 6 }}
            labelStyle={{ color: "#e2e8f0" }}
            formatter={(v: number) => [`${v}ms`]}
          />
          {data && <ReferenceLine y={data.avg_duration_ms} stroke="#f59e0b" strokeDasharray="4 2" />}
          <Bar dataKey="ms" radius={[4, 4, 0, 0]}>
            {chartData.map((entry, i) => (
              <Cell
                key={i}
                fill={entry.agent === data?.slowest_agent ? "#ef4444" : "#6366f1"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
