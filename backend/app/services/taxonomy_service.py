"""Taxonomy loader, retrieval search, and Static+DB full-field Hybrid Merge."""

from __future__ import annotations

import json
from typing import Any, Dict, List, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.models.tables import ContentOverride

EDITABLE_FIELDS = [
    "status",
    "title_en",
    "title_zh",
    "meta_description_en",
    "meta_description_zh",
    "quick_answer_en",
    "quick_answer_zh",
    "body_md_en",
    "body_md_zh",
    "key_metrics",
    "relations",
    "source_citations",
    "last_verified_at",
    "faq",
]


def _load_compiled_graph() -> Dict[str, Any]:
    settings = get_settings()
    graph_path = settings.root_dir / "memory" / "cache" / "graph_compiled.json"
    if graph_path.exists():
        return json.loads(graph_path.read_text(encoding="utf-8"))
    return {"entity_count": 0, "orphan_l0_atoms": [], "entities": {}}


def _apply_override(base: Dict[str, Any], override: Optional[ContentOverride]) -> Dict[str, Any]:
    """Merge all editable fields from DB override on top of static baseline."""
    merged = {**base}
    if override is None:
        return merged
    merged["status"] = override.status or merged.get("status", "published")
    try:
        patch = json.loads(override.override_json or "{}")
    except json.JSONDecodeError:
        patch = {}
    for key in EDITABLE_FIELDS:
        if key in patch and patch[key] not in (None, ""):
            merged[key] = patch[key]
    return merged


def _entity_url(ent: Dict[str, Any]) -> str:
    prefix = {"l0_atom": "/atoms", "l1_framework": "/guides", "l2_scenario": "/scenarios"}.get(
        ent.get("entity_type", "l0_atom"), "/atoms"
    )
    return f"{prefix}/{ent['slug']}"


async def list_entities(
    db: AsyncSession,
    entity_type: Optional[str] = None,
    pillar: Optional[str] = None,
    include_non_published: bool = False,
) -> List[Dict[str, Any]]:
    """List merged atomic entities with optional filtering."""
    graph = _load_compiled_graph()
    raw_entities: Dict[str, Any] = graph.get("entities", {})
    res = await db.execute(select(ContentOverride))
    overrides = {row.slug: row for row in res.scalars().all()}

    items: List[Dict[str, Any]] = []
    for slug, base in raw_entities.items():
        merged = _apply_override(base, overrides.get(slug))
        merged["url"] = _entity_url(merged)
        if not include_non_published and merged.get("status") != "published":
            continue
        if entity_type and merged.get("entity_type") != entity_type:
            continue
        if pillar and merged.get("pillar") != pillar:
            continue
        items.append(merged)

    for slug, ov in overrides.items():
        if slug in raw_entities:
            continue
        merged = _apply_override({"slug": slug, "entity_type": ov.entity_type}, ov)
        merged["url"] = _entity_url(merged)
        if not include_non_published and merged.get("status") != "published":
            continue
        items.append(merged)

    return sorted(items, key=lambda x: x["slug"])


async def get_entity_by_slug(
    db: AsyncSession, slug: str, include_non_published: bool = False
) -> Optional[Dict[str, Any]]:
    """Fetch a single entity with full DB override merge."""
    graph = _load_compiled_graph()
    base = graph.get("entities", {}).get(slug)
    ov = await db.get(ContentOverride, slug)
    if base is None and ov is None:
        return None
    merged = _apply_override(base or {"slug": slug, "entity_type": ov.entity_type}, ov)
    if not include_non_published and merged.get("status") != "published":
        return None
    merged["url"] = _entity_url(merged)
    return merged


async def search_entities(db: AsyncSession, query: str, limit: int = 8) -> List[Dict[str, Any]]:
    """Lightweight keyword search across published bilingual entities."""
    q = query.strip().lower()
    all_items = await list_entities(db, include_non_published=False)
    if not q:
        return all_items[:limit]

    scored: List[tuple[int, Dict[str, Any]]] = []
    tokens = [t for t in q.replace("?", " ").replace("？", " ").split() if len(t) >= 2] or [q]
    for item in all_items:
        hay = " ".join([
            str(item.get("slug", "")),
            str(item.get("title_en", "")),
            str(item.get("title_zh", "")),
            str(item.get("quick_answer_en", "")),
            str(item.get("quick_answer_zh", "")),
            str(item.get("pillar", "")),
        ]).lower()
        score = sum(3 if t in str(item.get("slug", "")).lower() else 1 for t in tokens if t in hay)
        if q in hay:
            score += 3
        if score > 0:
            scored.append((score, item))

    scored.sort(key=lambda pair: (-pair[0], pair[1]["slug"]))
    return [pair[1] for pair in scored[:limit]]
