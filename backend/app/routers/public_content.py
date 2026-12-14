"""Public bilingual atomic content & search endpoints."""

from __future__ import annotations

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.services import taxonomy_service

router = APIRouter(prefix="/api/public/content", tags=["public-content"])


@router.get("/atoms")
async def list_public_entities(
    entity_type: Optional[str] = Query(default=None),
    pillar: Optional[str] = Query(default=None),
    db: AsyncSession = Depends(get_db),
):
    """List published L0-L2 bilingual entities with Hybrid DB overrides applied."""
    items = await taxonomy_service.list_entities(db, entity_type=entity_type, pillar=pillar)
    return {"count": len(items), "items": items}


@router.get("/entity/{slug}")
async def get_public_entity(slug: str, db: AsyncSession = Depends(get_db)):
    """Fetch a single published atomic entity by slug."""
    ent = await taxonomy_service.get_entity_by_slug(db, slug)
    if ent is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Entity not found")
    return ent


@router.get("/search")
async def search_public_entities(
    q: str = Query(default="", max_length=160),
    limit: int = Query(default=8, ge=1, le=25),
    db: AsyncSession = Depends(get_db),
):
    """Keyword search across published bilingual entities."""
    items = await taxonomy_service.search_entities(db, q, limit=limit)
    return {"query": q, "items": items}
