"""Shared Admin RBAC dependency and immutable audit log recorder."""

from __future__ import annotations

import json
from typing import Any, Dict

from fastapi import Depends, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.common.guards import require_current_user
from app.core.config import get_settings
from app.core.database import get_db
from app.models.tables import AdminAuditLog, User


async def require_admin_user(
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> User:
    """Require an authenticated admin user (role == 'admin' or listed in ADMIN_EMAILS)."""
    user = await require_current_user(request, db)
    settings = get_settings()
    if user.role != "admin" and user.email.lower() not in settings.admin_emails:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin privilege required")
    return user


async def record_admin_audit(
    db: AsyncSession,
    admin_email: str,
    action: str,
    target_type: str,
    target_id: str,
    diff: Dict[str, Any] | None = None,
) -> None:
    """Persist an immutable Admin audit log entry."""
    db.add(
        AdminAuditLog(
            admin_email=admin_email,
            action=action,
            target_type=target_type,
            target_id=target_id,
            diff_json=json.dumps(diff or {}, ensure_ascii=False),
        )
    )
    await db.commit()
