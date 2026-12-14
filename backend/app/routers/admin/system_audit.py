"""Admin Tab 6: Feature Flags & Immutable Admin Audit Logs."""

from __future__ import annotations

import datetime as dt
import json
from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.tables import AdminAuditLog, FeatureFlag, User
from app.routers.admin.deps import record_admin_audit, require_admin_user
from app.schemas.admin import FeatureFlagUpdate

router = APIRouter()


@router.get("/system/flags")
async def list_feature_flags(
    _admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """List runtime feature flags."""
    rows = (await db.execute(select(FeatureFlag).order_by(FeatureFlag.flag_key.asc()))).scalars().all()
    return {
        "flags": [
            {
                "flag_key": f.flag_key,
                "enabled": f.enabled,
                "config_json": json.loads(f.config_json or "{}"),
                "description": f.description,
                "updated_by": f.updated_by,
                "updated_at": f.updated_at.isoformat(),
            }
            for f in rows
        ]
    }


@router.put("/system/flags/{flag_key}")
async def upsert_feature_flag(
    flag_key: str,
    req: FeatureFlagUpdate,
    admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Toggle or create a runtime feature flag and log the mutation."""
    now = dt.datetime.now(dt.timezone.utc)
    row = await db.get(FeatureFlag, flag_key)
    if row is None:
        row = FeatureFlag(
            flag_key=flag_key,
            enabled=req.enabled,
            config_json=json.dumps(req.config_json or {}),
            description=req.description or "",
            updated_by=admin.email,
            updated_at=now,
        )
        db.add(row)
    else:
        row.enabled = req.enabled
        if req.config_json is not None:
            row.config_json = json.dumps(req.config_json)
        if req.description is not None:
            row.description = req.description
        row.updated_by = admin.email
        row.updated_at = now
    await db.commit()
    await record_admin_audit(db, admin.email, "flag_update", "feature_flag", flag_key, {"enabled": req.enabled})
    return {"flag_key": flag_key, "enabled": row.enabled}


@router.get("/system/audit-logs")
async def list_audit_logs(
    limit: int = Query(default=50, ge=1, le=200),
    action: str = Query(default="", max_length=64),
    _admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """List immutable Admin audit logs."""
    stmt = select(AdminAuditLog)
    if action:
        stmt = stmt.where(AdminAuditLog.action == action)
    stmt = stmt.order_by(AdminAuditLog.created_at.desc()).limit(limit)
    rows = (await db.execute(stmt)).scalars().all()
    return {
        "logs": [
            {
                "id": r.id,
                "admin_email": r.admin_email,
                "action": r.action,
                "target_type": r.target_type,
                "target_id": r.target_id,
                "diff": json.loads(r.diff_json or "{}"),
                "created_at": r.created_at.isoformat(),
            }
            for r in rows
        ]
    }
