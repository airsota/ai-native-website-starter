"""Admin Portal 6-Tab modular router package."""

from fastapi import APIRouter

from app.routers.admin import (
    ai_diagnostics,
    analytics_hub,
    content_engine,
    seo_monitor,
    system_audit,
    user_governance,
)

admin_router = APIRouter(prefix="/api/admin", tags=["admin"])
admin_router.include_router(analytics_hub.router)
admin_router.include_router(user_governance.router)
admin_router.include_router(content_engine.router)
admin_router.include_router(ai_diagnostics.router)
admin_router.include_router(seo_monitor.router)
admin_router.include_router(system_audit.router)
