"""Structured Domain Memory Engine with provenance and empty/stale domain signals."""

from __future__ import annotations

import datetime as dt
import json
from typing import Any, Dict, List, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.common.guards import get_or_404
from app.core.config import get_settings
from app.models.tables import DomainMemory
from app.schemas.memory import (
    DomainOverviewItem,
    MemoryFactIn,
    MemoryFactOut,
    MemoryFactPatchRequest,
)


def _to_out(row: DomainMemory) -> MemoryFactOut:
    try:
        val = json.loads(row.value_json or "{}")
    except json.JSONDecodeError:
        val = {}
    return MemoryFactOut(
        id=row.id,
        workspace_id=row.workspace_id,
        domain_key=row.domain_key,
        fact_key=row.fact_key,
        value_json=val,
        summary_en=row.summary_en,
        summary_zh=row.summary_zh,
        source_type=row.source_type,
        source_ref=row.source_ref,
        confidence=row.confidence,
        visibility=row.visibility,
        updated_at=row.updated_at.isoformat(),
    )


async def get_domain_overview(db: AsyncSession, workspace_id: str) -> List[DomainOverviewItem]:
    """Summarize all configured domains with empty/stale signals for onboarding & chat."""
    settings = get_settings()
    domains = settings.site_config.get("memory_domains", [])
    stmt = select(DomainMemory).where(
        DomainMemory.workspace_id == workspace_id,
        DomainMemory.is_archived == False,  # noqa: E712
    )
    res = await db.execute(stmt)
    rows = res.scalars().all()

    now = dt.datetime.now(dt.timezone.utc)
    grouped: Dict[str, List[DomainMemory]] = {}
    for row in rows:
        grouped.setdefault(row.domain_key, []).append(row)

    overview: List[DomainOverviewItem] = []
    for dom in domains:
        key = dom["key"]
        facts = grouped.get(key, [])
        stale_days = int(dom.get("stale_days", 90))
        latest_dt: Optional[dt.datetime] = None
        for f in facts:
            ts = f.updated_at if f.updated_at.tzinfo else f.updated_at.replace(tzinfo=dt.timezone.utc)
            if latest_dt is None or ts > latest_dt:
                latest_dt = ts
        is_empty = len(facts) == 0
        is_stale = is_empty or (
            latest_dt is not None and (now - latest_dt).days > stale_days
        )
        overview.append(
            DomainOverviewItem(
                key=key,
                label_en=dom["label_en"],
                label_zh=dom["label_zh"],
                default_visibility=dom.get("default_visibility", "shared"),
                stale_days=stale_days,
                fact_count=len(facts),
                last_updated_at=latest_dt.isoformat() if latest_dt else None,
                is_empty=is_empty,
                is_stale=is_stale,
            )
        )
    return overview


async def list_facts(
    db: AsyncSession,
    workspace_id: str,
    domain_key: Optional[str] = None,
    visibility: Optional[str] = None,
) -> List[MemoryFactOut]:
    """List non-archived memory facts for a workspace."""
    stmt = select(DomainMemory).where(
        DomainMemory.workspace_id == workspace_id,
        DomainMemory.is_archived == False,  # noqa: E712
    )
    if domain_key:
        stmt = stmt.where(DomainMemory.domain_key == domain_key)
    if visibility:
        stmt = stmt.where(DomainMemory.visibility == visibility)
    stmt = stmt.order_by(DomainMemory.updated_at.desc())
    res = await db.execute(stmt)
    return [_to_out(r) for r in res.scalars().all()]


async def batch_upsert_facts(
    db: AsyncSession,
    workspace_id: str,
    user_id: str,
    facts: List[MemoryFactIn],
) -> List[MemoryFactOut]:
    """Insert or update facts by (workspace_id, domain_key, fact_key)."""
    now = dt.datetime.now(dt.timezone.utc)
    saved: List[DomainMemory] = []

    for item in facts:
        stmt = select(DomainMemory).where(
            DomainMemory.workspace_id == workspace_id,
            DomainMemory.domain_key == item.domain_key,
            DomainMemory.fact_key == item.fact_key,
            DomainMemory.is_archived == False,  # noqa: E712
        )
        res = await db.execute(stmt)
        existing = res.scalars().first()
        encoded_val = json.dumps(item.value_json, ensure_ascii=False)
        if existing is not None:
            existing.value_json = encoded_val
            existing.summary_en = item.summary_en or existing.summary_en
            existing.summary_zh = item.summary_zh or existing.summary_zh
            existing.source_type = item.source_type
            existing.source_ref = item.source_ref
            existing.confidence = item.confidence
            existing.visibility = item.visibility
            existing.updated_at = now
            saved.append(existing)
        else:
            row = DomainMemory(
                workspace_id=workspace_id,
                user_id=user_id,
                domain_key=item.domain_key,
                fact_key=item.fact_key,
                value_json=encoded_val,
                summary_en=item.summary_en,
                summary_zh=item.summary_zh,
                source_type=item.source_type,
                source_ref=item.source_ref,
                confidence=item.confidence,
                visibility=item.visibility,
                updated_at=now,
            )
            db.add(row)
            saved.append(row)

    await db.commit()
    for r in saved:
        await db.refresh(r)
    return [_to_out(r) for r in saved]


async def update_fact(
    db: AsyncSession, workspace_id: str, fact_id: str, patch: MemoryFactPatchRequest
) -> MemoryFactOut:
    """Patch a single memory fact after verifying workspace ownership."""
    row = await get_or_404(db, DomainMemory, fact_id, "MemoryFact")
    if row.workspace_id != workspace_id:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Workspace mismatch")

    if patch.value_json is not None:
        row.value_json = json.dumps(patch.value_json, ensure_ascii=False)
    if patch.summary_en is not None:
        row.summary_en = patch.summary_en
    if patch.summary_zh is not None:
        row.summary_zh = patch.summary_zh
    if patch.visibility is not None:
        row.visibility = patch.visibility
    if patch.is_archived is not None:
        row.is_archived = patch.is_archived
    row.updated_at = dt.datetime.now(dt.timezone.utc)
    await db.commit()
    await db.refresh(row)
    return _to_out(row)
