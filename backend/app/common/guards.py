"""Common repository helpers, anti-IDOR workspace guards, and path boundary checks."""

from __future__ import annotations

from pathlib import Path
from typing import Optional, Type, TypeVar

from fastapi import HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.core.security import verify_jwt_token
from app.models.tables import User, WorkspaceMember

T = TypeVar("T")


async def get_or_404(db: AsyncSession, model: Type[T], obj_id: object, label: str = "Resource") -> T:
    """Fetch a row by primary key or raise HTTP 404."""
    obj = await db.get(model, obj_id)
    if obj is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"{label} not found")
    return obj


def is_test_email(email: str, settings: Optional[Settings] = None) -> bool:
    """Identify synthetic/test accounts excluded from analytics."""
    cfg = settings or get_settings()
    domains = cfg.site_config.get("analytics", {}).get("exclude_test_email_domains", ["example.com"])
    lower = email.strip().lower()
    return any(lower.endswith(f"@{d.lower()}") for d in domains)


def safe_resolve_path(base_dir: Path, relative_or_name: str) -> Path:
    """Resolve path safely inside base_dir, rejecting traversal sequences."""
    clean_base = base_dir.resolve()
    candidate = (clean_base / relative_or_name).resolve()
    if not candidate.is_relative_to(clean_base):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid file path")
    return candidate


async def get_optional_user(request: Request, db: AsyncSession) -> Optional[User]:
    """Read HttpOnly session cookie and return active User or None."""
    settings = get_settings()
    token = request.cookies.get(settings.cookie_name)
    if not token:
        return None
    claims = verify_jwt_token(token, settings.jwt_secret)
    if not claims or "sub" not in claims:
        return None
    user = await db.get(User, str(claims["sub"]))
    if user is None or user.is_banned:
        return None
    return user


async def require_current_user(request: Request, db: AsyncSession) -> User:
    """Require an authenticated, non-banned user."""
    user = await get_optional_user(request, db)
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required")
    return user


async def workspace_guard(db: AsyncSession, workspace_id: str, user: User) -> WorkspaceMember:
    """Verify the authenticated user is a member of the requested workspace (anti-IDOR)."""
    stmt = select(WorkspaceMember).where(
        WorkspaceMember.workspace_id == workspace_id,
        WorkspaceMember.user_id == user.id,
    )
    res = await db.execute(stmt)
    membership = res.scalars().first()
    if membership is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied for requested workspace",
        )
    return membership
