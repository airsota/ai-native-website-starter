"""Schemas for privacy-preserving first-party telemetry."""

from __future__ import annotations

from typing import Any, Dict, Literal, Optional
from pydantic import BaseModel, Field


class TelemetryEventIn(BaseModel):
    event_type: str = Field(..., min_length=1, max_length=64)
    path: Optional[str] = Field(default="/", max_length=256)
    locale: Literal["en", "zh"] = "en"
    pillar: str = Field(default="", max_length=64)
    tool_id: str = Field(default="", max_length=96)
    target_id: str = Field(default="", max_length=128)
    session_id: str = Field(default="", max_length=96)
    workspace_id: str = Field(default="", max_length=64)
    referrer: str = Field(default="", max_length=128)
    device_type: str = Field(default="desktop", max_length=24)
    dwell_seconds: int = Field(default=0, ge=0, le=86400)
    scroll_depth: int = Field(default=0, ge=0, le=100)
    duration_ms: int = Field(default=0, ge=0, le=600000)
    payload: Dict[str, Any] = Field(default_factory=dict)


class TelemetryAckResponse(BaseModel):
    ok: bool
    msg: str = ""
