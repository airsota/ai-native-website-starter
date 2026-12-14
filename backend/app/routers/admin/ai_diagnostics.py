"""Admin Tab 4: Conversational Router Funnel, Workbench Tool Stats & Domain Memory Coverage."""

from __future__ import annotations

import datetime as dt
from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import get_db
from app.models.tables import DomainMemory, ToolTelemetryEvent, User, Workspace
from app.routers.admin.deps import require_admin_user
from app.services import telemetry_service

router = APIRouter()


@router.get("/ai/assistant-funnel")
async def ai_assistant_funnel(
    days: int = Query(default=14, ge=1, le=90),
    _admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Return Public Assistant Router conversion funnel counts."""
    funnel = await telemetry_service.get_assistant_funnel(db, days=days)
    return {"days": days, "funnel": funnel}


@router.get("/ai/workbench-tools")
async def ai_workbench_tools(
    days: int = Query(default=14, ge=1, le=90),
    _admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Summarize Headless Tool execution volume and average duration."""
    cutoff = dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=days)
    stmt = (
        select(
            ToolTelemetryEvent.tool_id,
            func.count(ToolTelemetryEvent.id),
            func.coalesce(func.avg(ToolTelemetryEvent.duration_ms), 0.0),
        )
        .where(
            ToolTelemetryEvent.created_at >= cutoff,
            ToolTelemetryEvent.is_admin == False,  # noqa: E712
            ToolTelemetryEvent.event_type == "tool_execute",
        )
        .group_by(ToolTelemetryEvent.tool_id)
    )
    rows = (await db.execute(stmt)).all()
    return {
        "days": days,
        "tools": [
            {"tool_id": r[0], "runs": int(r[1]), "avg_duration_ms": round(float(r[2]), 1)}
            for r in rows
        ],
    }


@router.get("/ai/memory-coverage")
async def ai_memory_coverage(
    _admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Aggregate domain memory fill rates across workspaces without exposing user PII."""
    settings = get_settings()
    ws_total = int((await db.execute(select(func.count(Workspace.id)))).scalar() or 0)
    domains = settings.site_config.get("memory_domains", [])
    coverage = []
    for dom in domains:
        key = dom["key"]
        filled_ws = (
            await db.execute(
                select(func.count(func.distinct(DomainMemory.workspace_id))).where(
                    DomainMemory.domain_key == key,
                    DomainMemory.is_archived == False,  # noqa: E712
                )
            )
        ).scalar() or 0
        coverage.append({
            "domain_key": key,
            "label_en": dom["label_en"],
            "label_zh": dom["label_zh"],
            "filled_workspaces": int(filled_ws),
            "total_workspaces": ws_total,
            "fill_rate_pct": round((filled_ws / ws_total) * 100.0, 1) if ws_total else 0.0,
        })
    return {"total_workspaces": ws_total, "domains": coverage}
