from sqlalchemy import Column, String, Integer, Float, BigInteger, JSON, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database import Base


class Project(Base):
    __tablename__ = "projects"

    id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    created_at = Column(BigInteger, nullable=False)

    traces = relationship("Trace", back_populates="project")


class Trace(Base):
    __tablename__ = "traces"

    id = Column(String, primary_key=True)
    project_id = Column(String, ForeignKey("projects.id"), nullable=False)
    query = Column(Text, nullable=True)
    total_tokens = Column(Integer, default=0)
    total_duration_ms = Column(Integer, default=0)
    status = Column(String, default="running")  # running | success | error
    started_at = Column(BigInteger, nullable=False)
    ended_at = Column(BigInteger, nullable=True)

    project = relationship("Project", back_populates="traces")
    events = relationship("Event", back_populates="trace", order_by="Event.timestamp")


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, autoincrement=True)
    trace_id = Column(String, ForeignKey("traces.id"), nullable=False)
    project_id = Column(String, nullable=False)
    agent = Column(String, nullable=False)
    event_type = Column(String, nullable=False)
    tokens_input = Column(Integer, default=0)
    tokens_output = Column(Integer, default=0)
    duration_ms = Column(Integer, default=0)
    status = Column(String, default="success")
    timestamp = Column(BigInteger, nullable=False)
    metadata_ = Column("metadata", JSON, nullable=True)

    trace = relationship("Trace", back_populates="events")
