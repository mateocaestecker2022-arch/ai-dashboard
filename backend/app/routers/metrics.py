from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database import get_db
from app.models import Event, Trace
from app.schemas import TokenMetrics, LatencyMetrics

router = APIRouter(prefix="/metrics", tags=["metrics"])


@router.get("/tokens", response_model=TokenMetrics)
async def tokens_metrics(
    project_id: str = Query(...),
    db: AsyncSession = Depends(get_db),
):
    # Total tokens par agent
    q = (
        select(Event.agent, func.sum(Event.tokens_input + Event.tokens_output))
        .where(Event.project_id == project_id)
        .where(Event.event_type == "llm_call")
        .group_by(Event.agent)
    )
    rows = (await db.execute(q)).all()
    tokens_by_agent = {row[0]: row[1] or 0 for row in rows}
    total = sum(tokens_by_agent.values())

    trace_count_q = await db.execute(
        select(func.count(Trace.id)).where(Trace.project_id == project_id)
    )
    trace_count = trace_count_q.scalar() or 1

    return TokenMetrics(
        project_id=project_id,
        total_tokens=total,
        tokens_by_agent=tokens_by_agent,
        avg_tokens_per_trace=round(total / trace_count, 1),
    )


@router.get("/latency", response_model=LatencyMetrics)
async def latency_metrics(
    project_id: str = Query(...),
    db: AsyncSession = Depends(get_db),
):
    q = (
        select(Event.agent, func.avg(Event.duration_ms), func.max(Event.duration_ms))
        .where(Event.project_id == project_id)
        .where(Event.event_type == "llm_call")
        .group_by(Event.agent)
    )
    rows = (await db.execute(q)).all()

    duration_by_agent = {row[0]: round(row[1] or 0, 1) for row in rows}
    slowest = max(duration_by_agent, key=duration_by_agent.get) if duration_by_agent else ""

    all_durations_q = await db.execute(
        select(Event.duration_ms)
        .where(Event.project_id == project_id)
        .where(Event.event_type == "llm_call")
        .order_by(Event.duration_ms)
    )
    all_durations = [r[0] for r in all_durations_q.all() if r[0]]
    avg = round(sum(all_durations) / len(all_durations), 1) if all_durations else 0
    p95 = all_durations[int(len(all_durations) * 0.95)] if all_durations else 0

    return LatencyMetrics(
        project_id=project_id,
        avg_duration_ms=avg,
        p95_duration_ms=p95,
        slowest_agent=slowest,
        duration_by_agent=duration_by_agent,
    )


@router.get("/overview")
async def overview(project_id: str = Query(...), db: AsyncSession = Depends(get_db)):
    """KPIs globaux pour le dashboard."""
    traces_q = await db.execute(
        select(func.count(Trace.id), func.avg(Trace.total_tokens), func.avg(Trace.total_duration_ms))
        .where(Trace.project_id == project_id)
    )
    row = traces_q.one()

    errors_q = await db.execute(
        select(func.count(Trace.id))
        .where(Trace.project_id == project_id)
        .where(Trace.status == "error")
    )
    errors = errors_q.scalar() or 0

    total_traces = row[0] or 0
    avg_tokens = round(row[1] or 0, 1)
    avg_duration = round(row[2] or 0, 1)
    cost_usd = round((avg_tokens * total_traces) / 1_000_000 * 3.0, 4)  # ~$3/M tokens

    return {
        "project_id": project_id,
        "total_traces": total_traces,
        "avg_tokens_per_trace": avg_tokens,
        "avg_duration_ms": avg_duration,
        "error_rate": round(errors / total_traces * 100, 1) if total_traces else 0,
        "estimated_cost_usd": cost_usd,
    }
