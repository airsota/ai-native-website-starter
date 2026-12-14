"""Structured Domain Memory Engine endpoints protected by workspace_guard."""

from __future__ import annotations

from typing import Optional
from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.common.guards import require_current_user, workspace_guard
from app.core.database import get_db
from app.schemas.memory import (
    MemoryBatchUpsertRequest,
    MemoryFactOut,
    MemoryFactPatchRequest,
)
from app.services import memory_service

router = APIRouter(prefix="/api/memory", tags=["domain-memory"])


@router.get("/overview")
async def memory_overview(
    request: Request,
    workspace_id: str = Query(..., min_length=1),
    db: AsyncSession = Depends(get_db),
):
    """Return configured domain summaries with empty/stale onboarding signals."""
    user = await require_current_user(request, db)
    await workspace_guard(db, workspace_id, user)
    items = await memory_service.get_domain_overview(db, workspace_id)
    return {"workspace_id": workspace_id, "domains": [i.model_dump() for i in items]}


@router.get("/facts")
async def list_memory_facts(
    request: Request,
    workspace_id: str = Query(..., min_length=1),
    domain: Optional[str] = Query(default=None),
    visibility: Optional[str] = Query(default=None),
    db: AsyncSession = Depends(get_db),
):
    """List non-archived memory facts for an authorized workspace."""
    user = await require_current_user(request, db)
    await workspace_guard(db, workspace_id, user)
    facts = await memory_service.list_facts(db, workspace_id, domain_key=domain, visibility=visibility)
    return {"facts": [f.model_dump() for f in facts]}


@router.post("/facts/batch")
async def batch_upsert_memory_facts(
    req: MemoryBatchUpsertRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """Batch create or update structured domain facts with provenance."""
    user = await require_current_user(request, db)
    await workspace_guard(db, req.workspace_id, user)
    saved = await memory_service.batch_upsert_facts(db, req.workspace_id, user.id, req.facts)
    return {"saved_count": len(saved), "facts": [f.model_dump() for f in saved]}


@router.patch("/facts/{fact_id}", response_model=MemoryFactOut)
async def patch_memory_fact(
    fact_id: str,
    req: MemoryFactPatchRequest,
    request: Request,
    workspace_id: str = Query(..., min_length=1),
    db: AsyncSession = Depends(get_db),
):
    """Update visibility, value, or archive state of a specific fact."""
    user = await require_current_user(request, db)
    await workspace_guard(db, workspace_id, user)
    return await memory_service.update_fact(db, workspace_id, fact_id, req)
