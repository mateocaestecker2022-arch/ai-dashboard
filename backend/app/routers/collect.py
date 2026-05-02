import time
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models import Event, Trace, Project
from app.schemas import EventIn
from app.ws import broadcast

router = APIRouter()


@router.post("/collect")
async def collect(event: EventIn, db: AsyncSession = Depends(get_db)):
    # Auto-create project
    project = await db.get(Project, event.project_id)
    if not project:
        db.add(Project(
            id=event.project_id,
            name=event.project_id,
            created_at=int(time.time()),
        ))

    # Auto-create / update trace
    trace = await db.get(Trace, event.trace_id)
    if event.event == "trace_start":
        if not trace:
            trace = Trace(
                id=event.trace_id,
                project_id=event.project_id,
                query=event.metadata.get("query"),
                total_tokens=0,
                total_duration_ms=0,
                status="running",
                started_at=event.timestamp,
            )
            db.add(trace)
    elif event.event == "trace_end" and trace:
        trace.status = event.status
        trace.ended_at = event.timestamp
        trace.total_duration_ms = event.duration_ms
        trace.total_tokens += event.tokens_input
    elif trace:
        trace.total_tokens += event.tokens_input + event.tokens_output

    # Insert event
    db_event = Event(
        trace_id=event.trace_id,
        project_id=event.project_id,
        agent=event.agent,
        event_type=event.event,
        tokens_input=event.tokens_input,
        tokens_output=event.tokens_output,
        duration_ms=event.duration_ms,
        status=event.status,
        timestamp=event.timestamp,
        metadata_=event.metadata,
    )
    db.add(db_event)
    await db.commit()

    # Broadcast WebSocket
    await broadcast({
        "type": "event",
        "trace_id": event.trace_id,
        "agent": event.agent,
        "event": event.event,
        "tokens_input": event.tokens_input,
        "tokens_output": event.tokens_output,
        "duration_ms": event.duration_ms,
        "status": event.status,
        "timestamp": event.timestamp,
    })

    return {"status": "ok"}
