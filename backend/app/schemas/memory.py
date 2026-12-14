"""Schemas for Domain Memory Engine & Provenance."""

from __future__ import annotations

from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field


class DomainOverviewItem(BaseModel):
    key: str
    label_en: str
    label_zh: str
    default_visibility: Literal["private", "shared"]
    stale_days: int
    fact_count: int
    last_updated_at: Optional[str] = None
    is_empty: bool
    is_stale: bool


class MemoryFactIn(BaseModel):
    domain_key: str = Field(..., min_length=1, max_length=64)
    fact_key: str = Field(..., min_length=1, max_length=96)
    value_json: Dict[str, Any] = Field(default_factory=dict)
    summary_en: str = Field(default="", max_length=512)
    summary_zh: str = Field(default="", max_length=512)
    source_type: Literal["chat", "tool_run", "manual", "import"] = "manual"
    source_ref: str = Field(default="", max_length=256)
    confidence: float = Field(default=1.0, ge=0.0, le=1.0)
    visibility: Literal["private", "shared"] = "shared"


class MemoryBatchUpsertRequest(BaseModel):
    workspace_id: str = Field(..., min_length=1, max_length=64)
    facts: List[MemoryFactIn] = Field(..., min_length=1, max_length=50)


class MemoryFactPatchRequest(BaseModel):
    value_json: Optional[Dict[str, Any]] = None
    summary_en: Optional[str] = Field(default=None, max_length=512)
    summary_zh: Optional[str] = Field(default=None, max_length=512)
    visibility: Optional[Literal["private", "shared"]] = None
    is_archived: Optional[bool] = None


class MemoryFactOut(BaseModel):
    id: str
    workspace_id: str
    domain_key: str
    fact_key: str
    value_json: Dict[str, Any]
    summary_en: str
    summary_zh: str
    source_type: str
    source_ref: str
    confidence: float
    visibility: str
    updated_at: str
