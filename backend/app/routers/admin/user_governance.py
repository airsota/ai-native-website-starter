"""Admin Tab 2: User Governance, RBAC, Test Account Filtering & 360° Journey."""

from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.common.guards import get_or_404
from app.core.database import get_db
from app.models.tables import (
    DomainMemory,
    PublicPageView,
    ToolTelemetryEvent,
    User,
    WorkspaceMember,
)
from app.routers.admin.deps import record_admin_audit, require_admin_user
from app.schemas.admin import UserBanUpdate, UserRoleUpdate

router = APIRouter()


@router.get("/users")
async def list_users(
    q: str = Query(default="", max_length=120),
    role: str = Query(default="", max_length=24),
    hide_test: bool = Query(default=True),
    _admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """List users with optional search, role filter, and test account exclusion."""
    stmt = select(User)
    if hide_test:
        stmt = stmt.where(User.is_test_account == False)  # noqa: E712
    if role:
        stmt = stmt.where(User.role == role)
    if q.strip():
        like_pat = f"%{q.strip()}%"
        stmt = stmt.where((User.email.ilike(like_pat)) | (User.display_name.ilike(like_pat)))
    stmt = stmt.order_by(User.created_at.desc()).limit(100)
    rows = (await db.execute(stmt)).scalars().all()
    return {
        "users": [
            {
                "id": u.id,
                "email": u.email,
                "display_name": u.display_name,
                "role": u.role,
                "is_banned": u.is_banned,
                "is_test_account": u.is_test_account,
                "last_login_at": u.last_login_at.isoformat(),
            }
            for u in rows
        ]
    }


@router.get("/users/{user_id}/journey")
async def user_journey_360(
    user_id: str,
    _admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Return 360° telemetry & workspace summary (masks raw personal financial numbers)."""
    user = await get_or_404(db, User, user_id, "User")
    pv_rows = (
        await db.execute(
            select(PublicPageView)
            .where(PublicPageView.user_id == user.id)
            .order_by(PublicPageView.created_at.desc())
            .limit(20)
        )
    ).scalars().all()
    tool_rows = (
        await db.execute(
            select(ToolTelemetryEvent)
            .where(ToolTelemetryEvent.user_id == user.id)
            .order_by(ToolTelemetryEvent.created_at.desc())
            .limit(20)
        )
    ).scalars().all()
    ws_ids = [
        r[0]
        for r in (
            await db.execute(
                select(WorkspaceMember.workspace_id).where(WorkspaceMember.user_id == user.id)
            )
        ).all()
    ]
    mem_count = 0
    if ws_ids:
        mem_count = (
            await db.execute(
                select(func.count(DomainMemory.id)).where(
                    DomainMemory.workspace_id.in_(ws_ids),
                    DomainMemory.is_archived == False,  # noqa: E712
                )
            )
        ).scalar() or 0

    return {
        "user": {"id": user.id, "email": user.email, "display_name": user.display_name, "role": user.role},
        "workspace_count": len(ws_ids),
        "memory_fact_count": int(mem_count),
        "recent_page_views": [
            {"path": p.path, "dwell_seconds": p.dwell_seconds, "at": p.created_at.isoformat()}
            for p in pv_rows
        ],
        "recent_tool_events": [
            {"tool_id": t.tool_id, "event_type": t.event_type, "at": t.created_at.isoformat()}
            for t in tool_rows
        ],
    }


@router.patch("/users/{user_id}/role")
async def update_user_role(
    user_id: str,
    req: UserRoleUpdate,
    admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Update user RBAC role and write audit log."""
    user = await get_or_404(db, User, user_id, "User")
    prev_role = user.role
    user.role = req.role
    await db.commit()
    await record_admin_audit(
        db, admin.email, "role_change", "user", user.id, {"from": prev_role, "to": req.role}
    )
    return {"id": user.id, "role": user.role}


@router.patch("/users/{user_id}/ban")
async def update_user_ban(
    user_id: str,
    req: UserBanUpdate,
    admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Ban or unban user and write audit log."""
    user = await get_or_404(db, User, user_id, "User")
    user.is_banned = req.is_banned
    await db.commit()
    await record_admin_audit(
        db, admin.email, "ban", "user", user.id, {"is_banned": req.is_banned}
    )
    return {"id": user.id, "is_banned": user.is_banned}
