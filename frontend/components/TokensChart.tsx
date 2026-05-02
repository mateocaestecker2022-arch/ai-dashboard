"use client"

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts"
import { TokenMetrics } from "@/lib/api"

const COLORS = ["#6366f1", "#818cf8", "#a5b4fc", "#c7d2fe", "#e0e7ff"]

export default function TokensChart({ data }: { data: TokenMetrics | null }) {
  const chartData = data
    ? Object.entries(data.tokens_by_agent).map(([agent, tokens]) => ({ agent, tokens }))
    : []

  return (
    <div className="bg-surface border border-border rounded p-4">
      <div className="text-xs text-slate-500 mb-1">Tokens by Agent</div>
      <div className="text-sm font-bold mb-4">
        Total: {data?.total_tokens?.toLocaleString() ?? "—"}
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <XAxis dataKey="agent" tick={{ fontSize: 11, fill: "#94a3b8" }} />
          <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
          <Tooltip
            contentStyle={{ background: "#1a1d27", border: "1px solid #2a2d3a", borderRadius: 6 }}
            labelStyle={{ color: "#e2e8f0" }}
          />
          <Bar dataKey="tokens" radius={[4, 4, 0, 0]}>
            {chartData.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
