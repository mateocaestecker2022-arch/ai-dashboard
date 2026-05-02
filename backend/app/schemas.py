from pydantic import BaseModel
from typing import Any


class EventIn(BaseModel):
    trace_id: str
    project_id: str
    agent: str
    event: str
    tokens_input: int = 0
    tokens_output: int = 0
    duration_ms: int = 0
    status: str = "success"
    timestamp: int
    metadata: dict[str, Any] = {}


class EventOut(BaseModel):
    id: int
    trace_id: str
    agent: str
    event_type: str
    tokens_input: int
    tokens_output: int
    duration_ms: int
    status: str
    timestamp: int
    metadata_: dict | None

    class Config:
        from_attributes = True


class TraceOut(BaseModel):
    id: str
    project_id: str
    query: str | None
    total_tokens: int
    total_duration_ms: int
    status: str
    started_at: int
    ended_at: int | None
    events: list[EventOut] = []

    class Config:
        from_attributes = True


class TraceSummary(BaseModel):
    id: str
    project_id: str
    query: str | None
    total_tokens: int
    total_duration_ms: int
    status: str
    started_at: int

    class Config:
        from_attributes = True


class TokenMetrics(BaseModel):
    project_id: str
    total_tokens: int
    tokens_by_agent: dict[str, int]
    avg_tokens_per_trace: float


class LatencyMetrics(BaseModel):
    project_id: str
    avg_duration_ms: float
    p95_duration_ms: float
    slowest_agent: str
    duration_by_agent: dict[str, float]
