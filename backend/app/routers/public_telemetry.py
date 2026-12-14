"""Public write-only first-party telemetry ingestion endpoint."""

from __future__ import annotations

from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.common.guards import get_optional_user
from app.core.database import get_db
from app.core.rate_limit import check_rate_limit
from app.schemas.telemetry import TelemetryAckResponse, TelemetryEventIn
from app.services import telemetry_service

router = APIRouter(prefix="/api/public/telemetry", tags=["public-telemetry"])


@router.post("/event", response_model=TelemetryAckResponse)
async def ingest_telemetry_event(
    req: TelemetryEventIn,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """Ingest privacy-preserving telemetry event (admin/test traffic flagged automatically)."""
    check_rate_limit(request, "telemetry", max_calls=120, window_s=60)
    client_ip = request.client.host if request.client else "unknown"
    user = await get_optional_user(request, db)
    await telemetry_service.ingest_event(db, req, client_ip, user)
    return TelemetryAckResponse(ok=True)
