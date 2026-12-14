"""Schemas for bilingual atomic content entities."""

from __future__ import annotations

from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field


class KeyMetric(BaseModel):
    label_en: str
    label_zh: str
    value: str


class CitationRef(BaseModel):
    title: str
    url: str
    publisher: Optional[str] = ""


class FaqItem(BaseModel):
    q_en: str
    a_en: str
    q_zh: str
    a_zh: str


class AtomicRelations(BaseModel):
    requires: List[str] = Field(default_factory=list)
    compares_with: List[str] = Field(default_factory=list)
    linked_tools: List[str] = Field(default_factory=list)
    scenarios: List[str] = Field(default_factory=list)


class AtomicEntitySummary(BaseModel):
    slug: str
    entity_type: Literal["l0_atom", "l1_framework", "l2_scenario"]
    pillar: str
    status: str = "published"
    title_en: str
    title_zh: str
    quick_answer_en: str
    quick_answer_zh: str
    url: str


class AtomicEntityDetail(AtomicEntitySummary):
    meta_description_en: str
    meta_description_zh: str
    body_md_en: str
    body_md_zh: str
    key_metrics: List[KeyMetric] = Field(default_factory=list)
    relations: AtomicRelations = Field(default_factory=AtomicRelations)
    backlinks: List[str] = Field(default_factory=list)
    source_citations: List[CitationRef] = Field(default_factory=list)
    last_verified_at: str = ""
    faq: List[FaqItem] = Field(default_factory=list)
    extra_overrides: Dict[str, Any] = Field(default_factory=dict)
