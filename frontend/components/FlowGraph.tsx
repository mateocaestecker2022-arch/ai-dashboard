"use client"

import ReactFlow, {
  Node,
  Edge,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
} from "reactflow"
import "reactflow/dist/style.css"
import { TraceFlow } from "@/lib/api"

const STATUS_COLORS: Record<string, string> = {
  success: "#22c55e",
  error: "#ef4444",
  running: "#f59e0b",
}

function AgentNode({ data }: { data: { label: string; tokens_in: number; tokens_out: number; duration_ms: number; status: string } }) {
  const color = STATUS_COLORS[data.status] ?? "#6366f1"
  return (
    <div
      className="bg-surface border rounded px-4 py-3 min-w-[120px] text-center"
      style={{ borderColor: color }}
    >
      <Handle type="target" position={Position.Top} style={{ background: color }} />
      <div className="font-bold text-sm" style={{ color }}>{data.label}</div>
      <div className="text-xs text-slate-500 mt-1">
        {data.tokens_in}→{data.tokens_out} tok
      </div>
      <div className="text-xs text-slate-600">{data.duration_ms}ms</div>
      <Handle type="source" position={Position.Bottom} style={{ background: color }} />
    </div>
  )
}

const nodeTypes = { agent: AgentNode }

export default function FlowGraph({ flow }: { flow: TraceFlow }) {
  const nodes: Node[] = flow.nodes.map((n, i) => ({
    id: n.id,
    type: "agent",
    position: { x: 150, y: i * 120 },
    data: n,
  }))

  const edges: Edge[] = flow.edges.map((e, i) => ({
    id: `e${i}`,
    source: e.source,
    target: e.target,
    style: { stroke: "#2a2d3a" },
    animated: true,
  }))

  return (
    <div style={{ height: 400 }} className="rounded overflow-hidden">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#2a2d3a" gap={16} />
        <Controls />
      </ReactFlow>
    </div>
  )
}
