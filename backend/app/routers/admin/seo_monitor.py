"""Admin Tab 5: SEO Coverage, IndexNow Push, Overrides & AdSense Status."""

from __future__ import annotations

import json
import os
import httpx
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import get_db
from app.models.tables import AdminAuditLog, User
from app.routers.admin.deps import record_admin_audit, require_admin_user
from app.schemas.admin import IndexNowPushRequest, SeoOverridesUpdate
from app.services import taxonomy_service

router = APIRouter()


@router.get("/seo/health")
async def seo_health(
    _admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Return bilingual sitemap coverage summary."""
    published = await taxonomy_service.list_entities(db, include_non_published=False)
    locales = get_settings().site_config.get("i18n", {}).get("locales", ["en", "zh"])
    return {
        "published_entities": len(published),
        "locales": locales,
        "estimated_sitemap_urls": len(published) * len(locales) + len(locales),
    }


@router.post("/seo/indexnow/push")
async def push_indexnow(
    req: IndexNowPushRequest,
    admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Push URLs to IndexNow asynchronously and log the dispatch."""
    settings = get_settings()
    domain = settings.site_config["domain"]
    key = settings.indexnow_key
    if not key:
        await record_admin_audit(
            db, admin.email, "indexnow_push", "seo", domain, {"urls": req.urls, "status": "dry_run_no_key"}
        )
        return {"pushed": False, "status": "skipped_no_key", "url_count": len(req.urls)}

    payload = {
        "host": domain,
        "key": key,
        "keyLocation": f"https://{domain}/{key}.txt",
        "urlList": req.urls,
    }
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.post("https://api.indexnow.org/indexnow", json=payload)
    await record_admin_audit(
        db,
        admin.email,
        "indexnow_push",
        "seo",
        domain,
        {"url_count": len(req.urls), "http_status": resp.status_code},
    )
    return {"pushed": resp.status_code in (200, 202), "http_status": resp.status_code}


@router.get("/seo/indexnow/logs")
async def indexnow_logs(
    _admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Fetch recent IndexNow push audit entries."""
    stmt = (
        select(AdminAuditLog)
        .where(AdminAuditLog.action == "indexnow_push")
        .order_by(AdminAuditLog.created_at.desc())
        .limit(20)
    )
    rows = (await db.execute(stmt)).scalars().all()
    return {
        "logs": [
            {"id": r.id, "admin_email": r.admin_email, "diff": json.loads(r.diff_json or "{}"), "at": r.created_at.isoformat()}
            for r in rows
        ]
    }


@router.get("/seo/overrides")
async def get_seo_overrides(_admin: User = Depends(require_admin_user)):
    """Read content/seo_overrides.json for GSC striking-distance tuning."""
    path = get_settings().root_dir / "content" / "seo_overrides.json"
    if not path.exists():
        return {"overrides": {}}
    return json.loads(path.read_text(encoding="utf-8"))


@router.put("/seo/overrides")
async def update_seo_overrides(
    req: SeoOverridesUpdate,
    admin: User = Depends(require_admin_user),
    db: AsyncSession = Depends(get_db),
):
    """Update content/seo_overrides.json and record audit log."""
    path = get_settings().root_dir / "content" / "seo_overrides.json"
    path.write_text(json.dumps({"overrides": req.overrides}, ensure_ascii=False, indent=2), encoding="utf-8")
    await record_admin_audit(db, admin.email, "seo_overrides_update", "seo", "seo_overrides.json", {"count": len(req.overrides)})
    return {"ok": True, "count": len(req.overrides)}


@router.get("/seo/adsense-status")
async def adsense_status(_admin: User = Depends(require_admin_user)):
    """Inspect AdSense env slot bindings and zero-ad protected route policy."""
    cfg = get_settings().site_config.get("adsense", {})
    slots = {
        "in_article": bool(os.getenv("NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE")),
        "content_bottom": bool(os.getenv("NEXT_PUBLIC_ADSENSE_SLOT_CONTENT_BOTTOM")),
        "sidebar": bool(os.getenv("NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR")),
    }
    return {
        "enabled_in_config": cfg.get("enabled", False),
        "client_configured": bool(get_settings().adsense_client),
        "slots": slots,
        "blocked_prefixes": cfg.get("blocked_prefixes", []),
    }
