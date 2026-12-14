"""Stateless zero-hallucination Public Assistant Router endpoint."""

from __future__ import annotations

from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.rate_limit import check_rate_limit
from app.schemas.chat import PublicAssistantTurnRequest, PublicAssistantTurnResponse
from app.services import chat_workbench_service

router = APIRouter(prefix="/api/public/assistant", tags=["public-assistant"])


@router.post("/turn", response_model=PublicAssistantTurnResponse)
async def assistant_turn(
    req: PublicAssistantTurnRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """Handle unauthenticated Omnibar conversational routing with strict rate limits."""
    check_rate_limit(request, "public_assistant", max_calls=20, window_s=60)
    return await chat_workbench_service.handle_public_assistant_turn(db, req)
