"""Admin Tab 3: Atomic Content Engine, Validation Gates, Publish/Rollback & Graph Health."""

from __future__ import annotations

import datetime as dt
import json
import re
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.common.guards import get_or_404
from app.core.database import get_db
from app.models.tables import ContentOverride, User
from app.routers.admin.deps import record_admin_audit, require_admin_user
from app.schemas.admin import EntityDraftRequest, EntityUpdateRequest
from app.services import taxonomy_service

router = APIRouter()
UNESCAPED_CURRENCY_RE = re.compile(r"(?<!\\)\$\d[\d,.]*[kKmMbB]?")
CJK_RE = re.compile(r"[\u4e00-\u9fff]")


def _check_entity_gates(ent: Dict[str, Any]) -> List[str]:
    errs: List[str] = []
    for field in ("title", "meta_description", "quick_answer", "body_md"):
        if not str(ent.get(f"{field}_en", "")).strip():
            errs.append(f"Missing {field}_en")
        if not str(ent.get(f"{field}_zh", "")).strip():
            errs.append(f"Missing {field}_zh")
    if len(str(ent.get("title_en", ""))) >= 58:
        errs.append("title_en >= 58 chars")
    desc_zh = re.sub(r"\s+", "", str(ent.get("meta_description_zh", "")))
    if desc_zh and (len(CJK_RE.findall(desc_zh)) / len(desc_zh)) < 0.30:
        errs.append("meta_description_zh CJK ratio < 30%")
    for lang in ("en", "zh"):
        if UNESCAPED_CURRENCY_RE.search(str(ent.get(f"body_md_{lang}", ""))):
            errs.append(f"Unescaped '$' currency in body_md_{lang}")
    return errs


@router.get("/entities")
async def list_admin_entities(
    entity_type: Optional[str] = Query(default=None),
    pillar: Optional[str] = Query(default=None),
    _admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """List all L0-L2 entities including drafts and archived entries."""
    items = await taxonomy_service.list_entities(
        db, entity_type=entity_type, pillar=pillar, include_non_published=True
    )
    return {"count": len(items), "entities": items}


@router.post("/entities/draft")
async def create_entity_draft(
    req: EntityDraftRequest,
    admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Create or update a draft override for an atomic entity."""
    now = dt.datetime.now(dt.timezone.utc)
    row = await db.get(ContentOverride, req.slug)
    encoded = json.dumps(req.payload, ensure_ascii=False)
    if row is None:
        row = ContentOverride(
            slug=req.slug,
            entity_type=req.entity_type,
            status="draft",
            override_json=encoded,
            updated_by=admin.email,
            updated_at=now,
        )
        db.add(row)
    else:
        row.status = "draft"
        row.override_json = encoded
        row.updated_by = admin.email
        row.updated_at = now
    await db.commit()
    return {"slug": req.slug, "status": "draft"}


@router.put("/entities/{slug}")
async def update_entity_override(
    slug: str,
    req: EntityUpdateRequest,
    admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Update override fields or workflow status for an entity."""
    existing = await taxonomy_service.get_entity_by_slug(db, slug, include_non_published=True)
    if existing is None:
        return await get_or_404(db, ContentOverride, slug, "Entity")

    row = await db.get(ContentOverride, slug)
    now = dt.datetime.now(dt.timezone.utc)
    if row is None:
        row = ContentOverride(
            slug=slug,
            entity_type=existing.get("entity_type", "l0_atom"),
            status=req.status or existing.get("status", "published"),
            override_json=json.dumps(req.override_json, ensure_ascii=False),
            updated_by=admin.email,
            updated_at=now,
        )
        db.add(row)
    else:
        if req.status:
            row.status = req.status
        if req.override_json:
            cur = json.loads(row.override_json or "{}")
            cur.update(req.override_json)
            row.override_json = json.dumps(cur, ensure_ascii=False)
        row.updated_by = admin.email
        row.updated_at = now
    await db.commit()
    return {"slug": slug, "status": row.status}


@router.post("/entities/{slug}/validate")
async def validate_entity_gates(
    slug: str,
    _admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Run bilingual parity, SERP title, Chinese meta, and currency escaping checks."""
    ent = await taxonomy_service.get_entity_by_slug(db, slug, include_non_published=True)
    if ent is None:
        await get_or_404(db, ContentOverride, slug, "Entity")
    errs = _check_entity_gates(ent)
    return {"slug": slug, "passed": len(errs) == 0, "errors": errs}


@router.post("/entities/{slug}/publish")
async def publish_entity(
    slug: str,
    admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Atomically publish entity if all validation gates pass."""
    ent = await taxonomy_service.get_entity_by_slug(db, slug, include_non_published=True)
    if ent is None:
        await get_or_404(db, ContentOverride, slug, "Entity")
    errs = _check_entity_gates(ent)
    if errs:
        return {"published": False, "errors": errs}

    row = await db.get(ContentOverride, slug)
    now = dt.datetime.now(dt.timezone.utc)
    if row is None:
        row = ContentOverride(
            slug=slug, entity_type=ent["entity_type"], status="published", updated_by=admin.email, updated_at=now
        )
        db.add(row)
    else:
        row.status = "published"
        row.updated_by = admin.email
        row.updated_at = now
    await db.commit()
    await record_admin_audit(db, admin.email, "publish", "entity", slug, {"status": "published"})
    return {"published": True, "slug": slug}


@router.post("/entities/{slug}/rollback")
async def rollback_entity(
    slug: str,
    admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Revert entity to draft status and record audit log."""
    row = await db.get(ContentOverride, slug)
    now = dt.datetime.now(dt.timezone.utc)
    if row is None:
        ent = await taxonomy_service.get_entity_by_slug(db, slug, include_non_published=True)
        if ent is None:
            await get_or_404(db, ContentOverride, slug, "Entity")
        row = ContentOverride(
            slug=slug, entity_type=ent["entity_type"], status="draft", updated_by=admin.email, updated_at=now
        )
        db.add(row)
    else:
        row.status = "draft"
        row.updated_by = admin.email
        row.updated_at = now
    await db.commit()
    await record_admin_audit(db, admin.email, "rollback", "entity", slug, {"status": "draft"})
    return {"rolled_back": True, "slug": slug, "status": "draft"}


@router.get("/graph/health")
async def content_graph_health(
    _admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Inspect compiled graph for orphan L0 atoms lacking inbound links."""
    items = await taxonomy_service.list_entities(db, include_non_published=False)
    orphans = [
        i["slug"] for i in items
        if i.get("entity_type") == "l0_atom" and not i.get("backlinks")
    ]
    return {"published_count": len(items), "orphan_l0_atoms": orphans}
