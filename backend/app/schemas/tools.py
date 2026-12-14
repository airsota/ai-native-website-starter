"""Schemas for Headless Tool Registry & execution."""

from __future__ import annotations

from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field


class ProposedMemoryWrite(BaseModel):
    domain_key: str
    fact_key: str
    value_json: Dict[str, Any]
    summary_en: str
    summary_zh: str
    visibility: Literal["private", "shared"] = "shared"


class ToolManifest(BaseModel):
    slug: str
    module: str
    name_en: str
    name_zh: str
    description_for_llm: str
    input_schema: Dict[str, Any]
    output_schema: Dict[str, Any]
    supported_modes: List[Literal["inline_widget", "stage_panel", "full_page"]]
    linked_atom_slugs: List[str]
    memory_binding: Dict[str, Any]
    methodology_md_en: str
    methodology_md_zh: str


class ToolExecuteRequest(BaseModel):
    inputs: Dict[str, Any] = Field(default_factory=dict)
    workspace_id: Optional[str] = None
    use_memory: bool = True
    locale: Literal["en", "zh"] = "en"


class ToolExecuteResponse(BaseModel):
    tool_slug: str
    inputs_used: Dict[str, Any]
    result: Dict[str, Any]
    summary_en: str
    summary_zh: str
    recommended_atoms: List[Dict[str, str]]
    proposed_memory_writes: List[ProposedMemoryWrite] = Field(default_factory=list)
