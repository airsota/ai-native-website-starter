"""Schemas for dual-mode conversational architecture (Public Router + Workbench Chat)."""

from __future__ import annotations

from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field

WidgetType = Literal[
    "atom_card_preview",
    "tool_mini_runner",
    "comparison_preview",
    "scenario_checklist",
]


class TurnMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=2500)


class PublicAssistantTurnRequest(BaseModel):
    messages: List[TurnMessage] = Field(..., min_length=1, max_length=8)
    locale: Literal["en", "zh"] = "en"
    session_id: Optional[str] = Field(default=None, max_length=96)
    source_location: str = Field(default="home_omnibar", max_length=64)
    active_page_path: Optional[str] = Field(default=None, max_length=200)


class UniversalWidgetSpec(BaseModel):
    id: str
    widget_type: WidgetType
    badge_en: str
    badge_zh: str
    title_en: str
    title_zh: str
    reason_en: str
    reason_zh: str
    cta_label_en: str
    cta_label_zh: str
    click_through_url: str
    payload: Dict[str, Any] = Field(default_factory=dict)


class FollowUpChip(BaseModel):
    label_en: str
    label_zh: str
    prompt_en: str
    prompt_zh: str


class PublicAssistantTurnResponse(BaseModel):
    answer_en: str
    answer_zh: str
    widgets: List[UniversalWidgetSpec] = Field(default_factory=list, max_length=3)
    follow_ups: List[FollowUpChip] = Field(default_factory=list, max_length=4)
    citations: List[Dict[str, str]] = Field(default_factory=list, max_length=6)


class WorkbenchTurnRequest(BaseModel):
    workspace_id: str = Field(..., min_length=1, max_length=64)
    module: str = Field(..., min_length=1, max_length=64)
    message: str = Field(..., min_length=1, max_length=2500)
    locale: Literal["en", "zh"] = "en"
    visibility: Literal["private", "shared"] = "shared"
    tool_inputs_override: Optional[Dict[str, Any]] = None


class StagePayload(BaseModel):
    tool_slug: str
    mode: Literal["inline_widget", "stage_panel"] = "stage_panel"
    inputs_used: Dict[str, Any]
    result: Dict[str, Any]
    summary_en: str
    summary_zh: str
    recommended_atoms: List[Dict[str, str]] = Field(default_factory=list)
    proposed_memory_writes: List[Dict[str, Any]] = Field(default_factory=list)


class WorkbenchTurnResponse(BaseModel):
    thread_id: str
    message_id: str
    answer_en: str
    answer_zh: str
    stage_payload: Optional[StagePayload] = None
    citations: List[Dict[str, str]] = Field(default_factory=list)
    memory_domains_used: List[str] = Field(default_factory=list)
