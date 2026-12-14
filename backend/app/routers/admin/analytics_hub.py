"""Admin Tab 1: Overview, Growth & GSC/GA4/AdSense External Snapshot."""

from __future__ import annotations

import json
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import get_db
from app.models.tables import User
from app.routers.admin.deps import require_admin_user
from app.services import telemetry_service

router = APIRouter()


@router.get("/overview")
async def admin_overview(
    days: int = Query(default=28, ge=1, le=365),
    _admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Return first-party KPIs excluding admin and test traffic."""
    return await telemetry_service.get_overview_metrics(db, days=days)


@router.get("/external-snapshot")
async def admin_external_snapshot(_admin: User = Depends(require_admin_user)):
    """Read cross-site daily GSC + GA4 + AdSense snapshot JSON for this domain."""
    settings = get_settings()
    snap_path = settings.snapshot_path
    domain = settings.site_config["domain"]
    if not snap_path.exists():
        return {"available": False, "domain": domain, "snapshot": None}
    data = json.loads(snap_path.read_text(encoding="utf-8"))
    sites_data = data.get("sites", {})
    site_block = sites_data.get(domain) or sites_data.get(settings.site_id)
    return {
        "available": site_block is not None,
        "domain": domain,
        "generated_at": data.get("generated_at", ""),
        "snapshot": site_block,
    }


@router.get("/system-health")
async def admin_system_health(_admin: User = Depends(require_admin_user)):
    """Return SQLite DB size, latest local backup timestamp, and site config summary."""
    settings = get_settings()
    db_size_kb = round(settings.db_path.stat().st_size / 1024.0, 1) if settings.db_path.exists() else 0.0
    backup_dir = settings.root_dir / "memory" / "backups"
    backups = sorted(backup_dir.glob("*.db")) if backup_dir.exists() else []
    latest_backup = backups[-1].name if backups else None
    return {
        "site_id": settings.site_id,
        "domain": settings.site_config["domain"],
        "db_size_kb": db_size_kb,
        "backup_count": len(backups),
        "latest_backup": latest_backup,
    }
