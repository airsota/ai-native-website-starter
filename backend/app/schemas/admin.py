"""Schemas for the 6-Tab Admin Portal."""

from __future__ import annotations

from typing import Any, Dict, Literal, Optional
from pydantic import BaseModel, Field


class UserRoleUpdate(BaseModel):
    role: Literal["user", "editor", "admin"]


class UserBanUpdate(BaseModel):
    is_banned: bool


class EntityDraftRequest(BaseModel):
    slug: str = Field(..., min_length=2, max_length=128)
    entity_type: Literal["l0_atom", "l1_framework", "l2_scenario"]
    payload: Dict[str, Any]


class EntityUpdateRequest(BaseModel):
    status: Optional[Literal["draft", "review", "published", "archived"]] = None
    override_json: Dict[str, Any] = Field(default_factory=dict)


class IndexNowPushRequest(BaseModel):
    urls: list[str] = Field(..., min_length=1, max_length=100)


class SeoOverridesUpdate(BaseModel):
    overrides: Dict[str, Dict[str, str]]


class FeatureFlagUpdate(BaseModel):
    enabled: bool
    config_json: Optional[Dict[str, Any]] = None
    description: Optional[str] = Field(default=None, max_length=256)
