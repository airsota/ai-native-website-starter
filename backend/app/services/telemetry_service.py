"""Privacy-preserving first-party telemetry ingestion and Admin analytics aggregation."""

from __future__ import annotations

import datetime as dt
import hashlib
import json
from typing import Any, Dict, Optional

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.common.guards import is_test_email
from app.core.config import get_settings
from app.models.tables import PublicPageView, ToolTelemetryEvent, User
from app.schemas.telemetry import TelemetryEventIn


def hash_ip(ip: str, salt: str) -> str:
    """Hash client IP with site-specific salt without storing raw IP."""
    return hashlib.sha256(f"{ip}_{salt}".encode("utf-8")).hexdigest()[:24]


async def ingest_event(
    db: AsyncSession,
    req: TelemetryEventIn,
    client_ip: str,
    current_user: Optional[User],
) -> None:
    """Store first-party telemetry while marking admin/test traffic as is_admin=True."""
    settings = get_settings()
    is_admin_flag = False
    user_id = ""
    if current_user is not None:
        user_id = current_user.id
        if (
            current_user.role == "admin"
            or current_user.email.lower() in settings.admin_emails
            or current_user.is_test_account
            or is_test_email(current_user.email, settings)
        ):
            is_admin_flag = True

    if req.event_type == "view_page":
        db.add(
            PublicPageView(
                path=req.path or "/",
                locale=req.locale,
                pillar=req.pillar,
                session_id=req.session_id,
                user_id=user_id,
                visitor_ip_hash=hash_ip(client_ip, settings.site_id),
                referrer_domain=req.referrer,
                device_type=req.device_type,
                dwell_seconds=req.dwell_seconds,
                scroll_depth=req.scroll_depth,
                is_admin=is_admin_flag,
            )
        )
    else:
        db.add(
            ToolTelemetryEvent(
                tool_id=req.tool_id or "general",
                pillar=req.pillar,
                event_type=req.event_type,
                target_id=req.target_id,
                session_id=req.session_id,
                user_id=user_id,
                workspace_id=req.workspace_id,
                duration_ms=req.duration_ms,
                payload_json=json.dumps(req.payload or {}, ensure_ascii=False),
                is_admin=is_admin_flag,
            )
        )
    await db.commit()


async def get_overview_metrics(db: AsyncSession, days: int = 28) -> Dict[str, Any]:
    """Aggregate clean non-admin, non-test KPIs over the requested lookback window."""
    cutoff = dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=days)
    pv_stmt = select(
        func.count(PublicPageView.id),
        func.coalesce(func.avg(PublicPageView.dwell_seconds), 0.0),
    ).where(
        PublicPageView.created_at >= cutoff,
        PublicPageView.is_admin == False,  # noqa: E712
    )
    pv_count, avg_dwell = (await db.execute(pv_stmt)).one()

    tool_stmt = select(func.count(ToolTelemetryEvent.id)).where(
        ToolTelemetryEvent.created_at >= cutoff,
        ToolTelemetryEvent.is_admin == False,  # noqa: E712
        ToolTelemetryEvent.event_type == "tool_execute",
    )
    tool_runs = (await db.execute(tool_stmt)).scalar() or 0

    user_count = (
        await db.execute(
            select(func.count(User.id)).where(User.is_test_account == False)  # noqa: E712
        )
    ).scalar() or 0

    return {
        "days": days,
        "page_views": int(pv_count or 0),
        "avg_dwell_seconds": round(float(avg_dwell or 0.0), 1),
        "tool_executions": int(tool_runs),
        "registered_users": int(user_count),
    }


async def get_assistant_funnel(db: AsyncSession, days: int = 14) -> Dict[str, int]:
    """Compute public assistant router funnel counts (excluding admin/test)."""
    cutoff = dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=days)
    stages = ["dialog_open", "route_turn", "widget_render", "widget_interact", "widget_cta_click"]
    counts: Dict[str, int] = {}
    for stage in stages:
        stmt = select(func.count(ToolTelemetryEvent.id)).where(
            ToolTelemetryEvent.created_at >= cutoff,
            ToolTelemetryEvent.is_admin == False,  # noqa: E712
            ToolTelemetryEvent.event_type == stage,
        )
        counts[stage] = int((await db.execute(stmt)).scalar() or 0)
    return counts
