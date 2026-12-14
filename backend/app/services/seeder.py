"""Idempotent Null-Backfill startup seeder tracked via seed_meta."""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.tables import FeatureFlag, SeedMeta

SEED_KEY = "starter_defaults"
SEED_VERSION = "1.0.0"

DEFAULT_FLAGS = [
    ("adsense_enabled", False, "Global AdSense route gate toggle"),
    ("guest_workbench_enabled", True, "Allow unauthenticated guest preview on /workbench"),
    ("assistant_llm_enabled", True, "Enable conversational router & workbench tool bridge"),
]


async def run_startup_seed(db: AsyncSession) -> None:
    """Seed baseline feature_flags once without overwriting admin changes."""
    existing = await db.get(SeedMeta, SEED_KEY)
    if existing and existing.version == SEED_VERSION:
        return

    res = await db.execute(select(FeatureFlag.flag_key))
    present_keys = {row[0] for row in res.all()}

    for key, enabled, desc in DEFAULT_FLAGS:
        if key not in present_keys:
            db.add(
                FeatureFlag(
                    flag_key=key,
                    enabled=enabled,
                    config_json="{}",
                    description=desc,
                    updated_by="system_seed",
                )
            )

    if existing is None:
        db.add(SeedMeta(key=SEED_KEY, version=SEED_VERSION))
    else:
        existing.version = SEED_VERSION

    await db.commit()
