"""Public Headless Tool manifests & execution endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.common.guards import get_optional_user, workspace_guard
from app.core.database import get_db
from app.core.rate_limit import check_rate_limit
from app.schemas.tools import ToolExecuteRequest, ToolExecuteResponse
from app.services import tool_registry_service

router = APIRouter(prefix="/api/public/tools", tags=["public-tools"])


@router.get("")
async def list_tools():
    """List registered Headless Tool manifests & LLM schemas."""
    manifests = tool_registry_service.list_manifests()
    return {
        "tools": [m.model_dump() for m in manifests],
        "llm_definitions": tool_registry_service.export_llm_tool_definitions(),
    }


@router.post("/{slug}/execute", response_model=ToolExecuteResponse)
async def execute_public_tool(
    slug: str,
    req: ToolExecuteRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """Execute deterministic Headless Tool; optionally prefill from authenticated workspace memory."""
    check_rate_limit(request, "tool_execute", max_calls=60, window_s=60)
    ws_id = req.workspace_id
    if ws_id and ws_id != "guest":
        user = await get_optional_user(request, db)
        if user is None:
            ws_id = None
        else:
            await workspace_guard(db, ws_id, user)
    return await tool_registry_service.execute_tool(
        db, slug, req.inputs, workspace_id=ws_id, use_memory=req.use_memory
    )
