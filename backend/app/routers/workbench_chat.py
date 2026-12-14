"""Module-scoped Conversational Workbench endpoints (Guest demo + Workspace guarded)."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.common.guards import require_current_user, workspace_guard
from app.core.config import get_settings
from app.core.database import get_db
from app.core.rate_limit import check_rate_limit
from app.schemas.chat import WorkbenchTurnRequest, WorkbenchTurnResponse
from app.services import chat_workbench_service

router = APIRouter(prefix="/api/workbench/chat", tags=["workbench-chat"])


@router.get("/bootstrap")
async def workbench_bootstrap(
    request: Request,
    workspace_id: str = Query(default="guest"),
    module: str = Query(default="investing"),
    db: AsyncSession = Depends(get_db),
):
    """Bootstrap workbench thread history, module tools, and memory domain overview."""
    settings = get_settings()
    if workspace_id == "guest":
        if not settings.site_config.get("workbench", {}).get("guest_demo_enabled", True):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Guest mode disabled")
        return await chat_workbench_service.get_workbench_bootstrap(db, "guest", module)

    user = await require_current_user(request, db)
    await workspace_guard(db, workspace_id, user)
    return await chat_workbench_service.get_workbench_bootstrap(db, workspace_id, module)


@router.post("/turn", response_model=WorkbenchTurnResponse)
async def workbench_turn(
    req: WorkbenchTurnRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """Run a module-scoped conversational turn with Headless Tool & Domain Memory bridge."""
    check_rate_limit(request, "workbench_turn", max_calls=30, window_s=60)
    settings = get_settings()
    if req.workspace_id == "guest":
        if not settings.site_config.get("workbench", {}).get("guest_demo_enabled", True):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Guest mode disabled")
        return await chat_workbench_service.handle_workbench_turn(db, req, user_id="guest")

    user = await require_current_user(request, db)
    await workspace_guard(db, req.workspace_id, user)
    return await chat_workbench_service.handle_workbench_turn(db, req, user_id=user.id)
