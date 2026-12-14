"""Independent Google OAuth 2.0 authentication and automatic workspace provisioning."""

from __future__ import annotations

import datetime as dt
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.common.guards import get_optional_user, is_test_email
from app.core.config import get_settings
from app.core.database import get_db
from app.core.security import (
    build_google_auth_url,
    clear_session_cookie,
    create_jwt_token,
    exchange_google_code,
    set_session_cookie,
    verify_jwt_token,
)
from app.models.tables import User, Workspace, WorkspaceMember

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.get("/google/url")
async def google_login_url():
    """Return Google OAuth authorization URL and CSRF state."""
    settings = get_settings()
    if not settings.google_client_id:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google OAuth is not configured for this site",
        )
    url, state = build_google_auth_url(settings)
    return {"url": url, "state": state}


@router.get("/google/callback")
async def google_callback(
    code: str,
    state: str,
    db: AsyncSession = Depends(get_db),
):
    """Verify Google OAuth callback, auto-provision workspace, and set HttpOnly cookie."""
    settings = get_settings()
    if not verify_jwt_token(state, settings.jwt_secret):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid OAuth state")

    profile = await exchange_google_code(code, settings)
    email = str(profile.get("email", "")).strip().lower()
    sub = str(profile.get("sub", "")).strip()
    if not email or not sub:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Incomplete Google profile")

    stmt = select(User).where(User.email == email)
    user = (await db.execute(stmt)).scalars().first()
    now = dt.datetime.now(dt.timezone.utc)
    default_role = "admin" if email in settings.admin_emails else "user"

    if user is None:
        user = User(
            email=email,
            google_sub=sub,
            display_name=str(profile.get("name", email.split("@")[0])),
            avatar_url=str(profile.get("picture", "")),
            role=default_role,
            is_test_account=is_test_email(email, settings),
            last_login_at=now,
        )
        db.add(user)
        await db.flush()
        if settings.site_config.get("workbench", {}).get("auto_provision_on_signup", True):
            ws = Workspace(owner_user_id=user.id, name=f"{user.display_name}'s Workspace")
            db.add(ws)
            await db.flush()
            db.add(WorkspaceMember(workspace_id=ws.id, user_id=user.id, member_role="owner"))
    else:
        if user.is_banned:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account suspended")
        user.last_login_at = now
        if email in settings.admin_emails and user.role != "admin":
            user.role = "admin"

    await db.commit()
    token = create_jwt_token({"sub": user.id, "role": user.role}, settings.jwt_secret)
    resp = RedirectResponse(url=f"{settings.frontend_url}/workbench", status_code=302)
    set_session_cookie(resp, token, settings)
    return resp


@router.get("/me")
async def get_me(request: Request, db: AsyncSession = Depends(get_db)):
    """Return authenticated user profile, primary workspace ID, and dev login flag."""
    settings = get_settings()
    user = await get_optional_user(request, db)
    if user is None:
        return {
            "authenticated": False,
            "user": None,
            "workspace_id": None,
            "dev_admin_login_enabled": settings.enable_dev_admin_login,
        }

    stmt = select(WorkspaceMember).where(WorkspaceMember.user_id == user.id)
    membership = (await db.execute(stmt)).scalars().first()
    return {
        "authenticated": True,
        "user": {
            "id": user.id,
            "email": user.email,
            "display_name": user.display_name,
            "avatar_url": user.avatar_url,
            "role": user.role,
        },
        "workspace_id": membership.workspace_id if membership else None,
        "dev_admin_login_enabled": settings.enable_dev_admin_login,
    }


@router.post("/dev-admin-login")
async def dev_admin_login(
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    """Loopback-only dev admin preview login gated by APP_ENV=dev and ENABLE_DEV_ADMIN_LOGIN=true."""
    settings = get_settings()
    client_host = request.client.host if request.client else ""
    if (
        settings.app_env != "dev"
        or not settings.enable_dev_admin_login
        or client_host not in ("127.0.0.1", "::1", "testclient")
    ):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not Found")

    email = "dev-admin@example.com"
    stmt = select(User).where(User.email == email)
    user = (await db.execute(stmt)).scalars().first()
    now = dt.datetime.now(dt.timezone.utc)
    if user is None:
        user = User(
            email=email,
            google_sub="dev_admin_local",
            display_name="Dev Admin Preview",
            role="admin",
            is_test_account=True,
            last_login_at=now,
        )
        db.add(user)
        await db.flush()
        ws = Workspace(owner_user_id=user.id, name="Dev Admin Workspace")
        db.add(ws)
        await db.flush()
        db.add(WorkspaceMember(workspace_id=ws.id, user_id=user.id, member_role="owner"))
    else:
        user.role = "admin"
        user.is_test_account = True
        user.last_login_at = now
    await db.commit()

    token = create_jwt_token({"sub": user.id, "role": "admin"}, settings.jwt_secret)
    set_session_cookie(response, token, settings)
    return {"ok": True, "email": user.email, "role": user.role}


@router.post("/logout")
async def logout(response: Response):
    """Clear HttpOnly session cookie."""
    clear_session_cookie(response, get_settings())
    return {"ok": True}
