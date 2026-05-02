"use client"

import { useEffect, useState } from "react"
import { api, Overview, TokenMetrics, LatencyMetrics, TraceSummary } from "@/lib/api"
import { connectWS, onEvent } from "@/lib/websocket"
import KPICards from "@/components/KPICards"
import TokensChart from "@/components/TokensChart"
import LatencyChart from "@/components/LatencyChart"
import TraceList from "@/components/TraceList"
import LiveFeed from "@/components/LiveFeed"

const PROJECT_ID = "my-project" // TODO: sélecteur de projet

export default function DashboardPage() {
  const [overview, setOverview] = useState<Overview | null>(null)
  const [tokens, setTokens] = useState<TokenMetrics | null>(null)
  const [latency, setLatency] = useState<LatencyMetrics | null>(null)
  const [traces, setTraces] = useState<TraceSummary[]>([])
  const [liveEvents, setLiveEvents] = useState<unknown[]>([])

  useEffect(() => {
    Promise.all([
      api.overview(PROJECT_ID).then(setOverview).catch(() => {}),
      api.tokens(PROJECT_ID).then(setTokens).catch(() => {}),
      api.latency(PROJECT_ID).then(setLatency).catch(() => {}),
      api.traces(PROJECT_ID).then(setTraces).catch(() => {}),
    ])

    connectWS()
    return onEvent((e) => {
      setLiveEvents((prev) => [e, ...prev.slice(0, 49)])
    })
  }, [])

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold tracking-tight">AI Dashboard</h1>
        <span className="text-xs text-slate-500 bg-surface px-2 py-1 rounded border border-border">
          {PROJECT_ID}
        </span>
      </div>

      <KPICards overview={overview} />

      <div className="grid grid-cols-2 gap-4">
        <TokensChart data={tokens} />
        <LatencyChart data={latency} />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2">
          <TraceList traces={traces} />
        </div>
        <LiveFeed events={liveEvents} />
      </div>
    </div>
  )
}
