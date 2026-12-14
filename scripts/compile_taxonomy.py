#!/usr/bin/env python3
"""Compile & validate L0-L3 bilingual content taxonomy, SEO gates, and slim search index."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any, Dict, List, Set, Tuple

ROOT = Path(__file__).resolve().parents[1]
CONTENT_DIR = ROOT / "content"
CACHE_DIR = ROOT / "memory" / "cache"
SLIM_INDEX_PATH = ROOT / "web" / "public" / "data" / "search-index-slim.json"

CONTENT_SUBDIRS = {
    "l0_atoms": "l0_atom",
    "l1_frameworks": "l1_framework",
    "l2_scenarios": "l2_scenario",
}

REQUIRED_BILINGUAL_FIELDS = [
    "title",
    "meta_description",
    "quick_answer",
    "body_md",
]

CJK_RE = re.compile(r"[\u4e00-\u9fff]")
UNESCAPED_CURRENCY_RE = re.compile(r"(?<!\\)\$\d[\d,.]*[kKmMbB]?")
MAX_SLIM_INDEX_BYTES = 300 * 1024


def load_entities() -> Tuple[Dict[str, Dict[str, Any]], Set[str], List[str]]:
    """Load all L0-L2 entities and L3 tool slugs from content/."""
    entities: Dict[str, Dict[str, Any]] = {}
    errors: List[str] = []

    for subdir, expected_type in CONTENT_SUBDIRS.items():
        folder = CONTENT_DIR / subdir
        if not folder.exists():
            continue
        for fp in sorted(folder.glob("*.json")):
            data = json.loads(fp.read_text(encoding="utf-8"))
            slug = data.get("slug", "").strip()
            if not slug:
                errors.append(f"{fp}: missing slug")
                continue
            if slug in entities:
                errors.append(f"{fp}: duplicate slug '{slug}'")
                continue
            if data.get("entity_type") != expected_type:
                errors.append(f"{fp}: entity_type must be '{expected_type}'")
            data["_source_path"] = str(fp.relative_to(ROOT))
            entities[slug] = data

    tools_file = CONTENT_DIR / "tools_registry.json"
    tool_slugs: Set[str] = set()
    if tools_file.exists():
        tools_data = json.loads(tools_file.read_text(encoding="utf-8"))
        for item in tools_data.get("tools", []):
            if item.get("slug"):
                tool_slugs.add(item["slug"])

    return entities, tool_slugs, errors


def validate_entity(
    slug: str,
    entity: Dict[str, Any],
    all_slugs: Set[str],
    tool_slugs: Set[str],
) -> List[str]:
    """Run all 6 Spec 40 content & SEO validation gates on one entity."""
    errs: List[str] = []
    # 1. Bilingual parity
    for field in REQUIRED_BILINGUAL_FIELDS:
        if not str(entity.get(f"{field}_en", "")).strip():
            errs.append(f"[{slug}] missing {field}_en")
        if not str(entity.get(f"{field}_zh", "")).strip():
            errs.append(f"[{slug}] missing {field}_zh")

    # 2. Chinese meta_description localization (>= 30% CJK ratio)
    desc_zh = str(entity.get("meta_description_zh", ""))
    non_ws = re.sub(r"\s+", "", desc_zh)
    cjk_count = len(CJK_RE.findall(non_ws))
    if non_ws and (cjk_count / len(non_ws)) < 0.30:
        errs.append(f"[{slug}] meta_description_zh CJK ratio < 30% (possible English leak)")

    # 3. Title length & body thickness
    title_en = str(entity.get("title_en", ""))
    if len(title_en) >= 58:
        errs.append(f"[{slug}] title_en length {len(title_en)} >= 58 chars (SERP truncation risk)")

    words_en = len(str(entity.get("body_md_en", "")).split())
    if words_en < 250:
        errs.append(f"[{slug}] body_md_en too thin ({words_en} < 250 words)")

    chars_zh = len(re.sub(r"\s+", "", str(entity.get("body_md_zh", ""))))
    if chars_zh < 350:
        errs.append(f"[{slug}] body_md_zh too thin ({chars_zh} < 350 chars)")

    # 4. Unescaped currency $ vs KaTeX gate
    for lang in ("en", "zh"):
        body = str(entity.get(f"body_md_{lang}", ""))
        bad_matches = UNESCAPED_CURRENCY_RE.findall(body)
        if bad_matches:
            errs.append(f"[{slug}] unescaped currency '$' in body_md_{lang}: {bad_matches[:3]}")

    # 5. FK integrity
    rels = entity.get("relations", {})
    for rel_key in ("requires", "compares_with", "scenarios"):
        for target in rels.get(rel_key, []):
            if target not in all_slugs:
                errs.append(f"[{slug}] broken FK relations.{rel_key} -> '{target}'")
    for tool_ref in rels.get("linked_tools", []):
        if tool_ref not in tool_slugs:
            errs.append(f"[{slug}] broken FK relations.linked_tools -> '{tool_ref}'")

    return errs


def compile_outputs(entities: Dict[str, Dict[str, Any]]) -> Tuple[Dict[str, Any], List[Dict[str, Any]], List[Dict[str, Any]]]:
    """Build compiled graph with backlinks, retrieval chunks, and slim search index."""
    backlinks: Dict[str, List[str]] = {slug: [] for slug in entities}
    for slug, ent in entities.items():
        rels = ent.get("relations", {})
        for rel_key in ("requires", "compares_with", "scenarios"):
            for target in rels.get(rel_key, []):
                if target in backlinks and slug not in backlinks[target]:
                    backlinks[target].append(slug)

    orphans = [
        slug for slug, ent in entities.items()
        if not backlinks[slug] and ent.get("entity_type") == "l0_atom"
    ]

    compiled_entities: Dict[str, Any] = {}
    retrieval_chunks: List[Dict[str, Any]] = []
    slim_index: List[Dict[str, Any]] = []

    for slug, ent in entities.items():
        enriched = {**ent, "backlinks": sorted(backlinks[slug])}
        compiled_entities[slug] = enriched
        url_prefix = {"l0_atom": "/atoms", "l1_framework": "/guides", "l2_scenario": "/scenarios"}.get(
            ent.get("entity_type", "l0_atom"), "/atoms"
        )
        retrieval_chunks.append({
            "slug": slug,
            "entity_type": ent.get("entity_type"),
            "pillar": ent.get("pillar"),
            "status": ent.get("status", "published"),
            "title_en": ent.get("title_en"),
            "title_zh": ent.get("title_zh"),
            "quick_answer_en": ent.get("quick_answer_en"),
            "quick_answer_zh": ent.get("quick_answer_zh"),
            "linked_tools": ent.get("relations", {}).get("linked_tools", []),
            "url": f"{url_prefix}/{slug}",
        })
        if ent.get("status", "published") == "published":
            slim_index.append({
                "slug": slug,
                "entity_type": ent.get("entity_type"),
                "pillar": ent.get("pillar"),
                "title_en": ent.get("title_en"),
                "title_zh": ent.get("title_zh"),
                "quick_answer_en": ent.get("quick_answer_en"),
                "quick_answer_zh": ent.get("quick_answer_zh"),
                "url": f"{url_prefix}/{slug}",
            })

    graph = {
        "entity_count": len(compiled_entities),
        "orphan_l0_atoms": orphans,
        "entities": compiled_entities,
    }
    return graph, retrieval_chunks, slim_index


def main() -> int:
    parser = argparse.ArgumentParser(description="Compile & validate site taxonomy.")
    parser.add_argument("--strict", action="store_true", help="Exit non-zero on any error.")
    args = parser.parse_args()

    entities, tool_slugs, errors = load_entities()
    all_slugs = set(entities.keys())

    for slug, ent in entities.items():
        errors.extend(validate_entity(slug, ent, all_slugs, tool_slugs))

    graph, chunks, slim_index = compile_outputs(entities)
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    SLIM_INDEX_PATH.parent.mkdir(parents=True, exist_ok=True)
    root_cfg = ROOT / "site.config.json"
    web_cfg = ROOT / "web" / "src" / "lib" / "site.config.json"
    if root_cfg.exists() and web_cfg.parent.exists():
        web_cfg.write_text(root_cfg.read_text(encoding="utf-8"), encoding="utf-8")

    (CACHE_DIR / "graph_compiled.json").write_text(
        json.dumps(graph, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (CACHE_DIR / "retrieval_chunks.json").write_text(
        json.dumps(chunks, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    slim_text = json.dumps(slim_index, ensure_ascii=False, separators=(",", ":"))
    if len(slim_text.encode("utf-8")) > MAX_SLIM_INDEX_BYTES:
        errors.append(f"search-index-slim.json exceeds 300KB ({len(slim_text.encode('utf-8'))} bytes)")
    SLIM_INDEX_PATH.write_text(slim_text, encoding="utf-8")

    print(f"TAXONOMY_ENTITIES: {len(entities)}")
    print(f"ORPHAN_L0_ATOMS: {graph['orphan_l0_atoms']}")
    print(f"SLIM_INDEX_BYTES: {len(slim_text.encode('utf-8'))}")
    print(f"TAXONOMY_ERRORS: {len(errors)}")
    for err in errors:
        print(f"  ERROR: {err}")

    if args.strict and errors:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
