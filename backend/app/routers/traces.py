from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.database import get_db
from app.models import Trace, Event
from app.schemas import TraceOut, TraceSummary

router = APIRouter(prefix="/traces", tags=["traces"])


@router.get("", response_model=list[TraceSummary])
async def list_traces(
    project_id: str | None = Query(None),
    limit: int = Query(50, le=200),
    offset: int = Query(0),
    db: AsyncSession = Depends(get_db),
):
    q = select(Trace).order_by(desc(Trace.started_at)).limit(limit).offset(offset)
    if project_id:
        q = q.where(Trace.project_id == project_id)
    result = await db.execute(q)
    return result.scalars().all()


@router.get("/{trace_id}", response_model=TraceOut)
async def get_trace(trace_id: str, db: AsyncSession = Depends(get_db)):
    trace = await db.get(Trace, trace_id)
    if not trace:
        raise HTTPException(404, "Trace not found")
    events_q = await db.execute(
        select(Event).where(Event.trace_id == trace_id).order_by(Event.timestamp)
    )
    trace.events = events_q.scalars().all()
    return trace


@router.get("/{trace_id}/flow")
async def get_trace_flow(trace_id: str, db: AsyncSession = Depends(get_db)):
    """Retourne le flow d'une trace pour la visualisation graphe."""
    events_q = await db.execute(
        select(Event).where(Event.trace_id == trace_id).order_by(Event.timestamp)
    )
    events = events_q.scalars().all()

    nodes = []
    edges = []
    seen = set()
    prev = None

    for e in events:
        if e.agent not in seen and e.event_type not in ("trace_start", "trace_end"):
            nodes.append({
                "id": e.agent,
                "label": e.agent,
                "tokens_in": e.tokens_input,
                "tokens_out": e.tokens_output,
                "duration_ms": e.duration_ms,
                "status": e.status,
            })
            seen.add(e.agent)
            if prev:
                edges.append({"source": prev, "target": e.agent})
            prev = e.agent

    return {"trace_id": trace_id, "nodes": nodes, "edges": edges}
