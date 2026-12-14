"""FastAPI application entrypoint with WAL startup, idempotent seed, and health check."""

from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import AsyncSessionLocal, Base, engine, get_db
from app.routers import (
    auth,
    memory,
    public_assistant,
    public_content,
    public_telemetry,
    public_tools,
    workbench_chat,
)
from app.routers.admin import admin_router
from app.services.seeder import run_startup_seed


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Create tables and execute Null-Backfill startup seeding once."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    async with AsyncSessionLocal() as db:
        await run_startup_seed(db)
    yield
    await engine.dispose()


settings = get_settings()
app = FastAPI(
    title=f"{settings.site_config['brand']['name_en']} API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url, "http://127.0.0.1:3099", "http://localhost:3099"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/healthz")
async def healthz(db: AsyncSession = Depends(get_db)):
    """Verify DB connectivity and WAL journal mode."""
    mode = (await db.execute(text("PRAGMA journal_mode;"))).scalar()
    return {
        "ok": True,
        "site_id": settings.site_id,
        "wal_enabled": str(mode).lower() == "wal",
    }


app.include_router(auth.router)
app.include_router(public_content.router)
app.include_router(public_tools.router)
app.include_router(public_assistant.router)
app.include_router(workbench_chat.router)
app.include_router(memory.router)
app.include_router(public_telemetry.router)
app.include_router(admin_router)
