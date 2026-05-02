"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { api, Trace, TraceFlow } from "@/lib/api"
import FlowGraph from "@/components/FlowGraph"
import TraceTimeline from "@/components/TraceTimeline"
import Link from "next/link"

export default function TracePage() {
  const { id } = useParams<{ id: string }>()
  const [trace, setTrace] = useState<Trace | null>(null)
  const [flow, setFlow] = useState<TraceFlow | null>(null)

  useEffect(() => {
    api.trace(id).then(setTrace).catch(() => {})
    api.traceFlow(id).then(setFlow).catch(() => {})
  }, [id])

  if (!trace) return <div className="p-6 text-slate-500">Loading...</div>

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/dashboard" className="text-slate-500 hover:text-white text-sm">
          ← Dashboard
        </Link>
        <span className="text-slate-600">/</span>
        <span className="text-sm text-slate-300">Trace</span>
        <code className="text-xs text-accent bg-surface px-2 py-1 rounded">{id}</code>
        <StatusBadge status={trace.status} />
      </div>

      <div className="grid grid-cols-4 gap-3">
        <Stat label="Tokens" value={trace.total_tokens.toLocaleString()} />
        <Stat label="Duration" value={`${trace.total_duration_ms}ms`} />
        <Stat label="Events" value={String(trace.events.length)} />
        <Stat label="Project" value={trace.project_id} />
      </div>

      {trace.query && (
        <div className="bg-surface border border-border rounded p-4">
          <div className="text-xs text-slate-500 mb-1">Query</div>
          <div className="text-sm">{trace.query}</div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-surface border border-border rounded p-4">
          <div className="text-xs text-slate-500 mb-3">Flow</div>
          {flow && <FlowGraph flow={flow} />}
        </div>
        <div className="bg-surface border border-border rounded p-4">
          <div className="text-xs text-slate-500 mb-3">Timeline</div>
          <TraceTimeline events={trace.events} />
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface border border-border rounded p-3">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="text-lg font-bold mt-1">{value}</div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    success: "text-success bg-success/10 border-success/30",
    error: "text-danger bg-danger/10 border-danger/30",
    running: "text-warning bg-warning/10 border-warning/30",
  }
  return (
    <span className={`text-xs border px-2 py-0.5 rounded ${colors[status] ?? ""}`}>
      {status}
    </span>
  )
}
