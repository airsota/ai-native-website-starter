"""Headless Tool Registry, LLM Function Calling export, and memory-prefilled execution."""

from __future__ import annotations

from typing import Any, Callable, Dict, List, Optional, Tuple

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.schemas.tools import ProposedMemoryWrite, ToolExecuteResponse, ToolManifest
from app.services import memory_service, taxonomy_service
from app.tools.compound_growth import engine as cg_engine
from app.tools.compound_growth.schema import CompoundGrowthInput
from app.tools.compound_growth.spec import MANIFEST as CG_MANIFEST

ToolEntry = Tuple[ToolManifest, Any, Callable[..., Any]]

TOOL_REGISTRY: Dict[str, ToolEntry] = {
    CG_MANIFEST.slug: (CG_MANIFEST, CompoundGrowthInput, cg_engine.execute),
}


def list_manifests(module: Optional[str] = None) -> List[ToolManifest]:
    """Return registered tool manifests, optionally filtered by workbench module."""
    items = [entry[0] for entry in TOOL_REGISTRY.values()]
    if module:
        items = [m for m in items if m.module == module]
    return items


def export_llm_tool_definitions(module: Optional[str] = None) -> List[Dict[str, Any]]:
    """Export OpenAI/Gemini-compatible Function Calling definitions directly from Pydantic schemas."""
    defs: List[Dict[str, Any]] = []
    for manifest in list_manifests(module=module):
        defs.append({
            "type": "function",
            "function": {
                "name": manifest.slug.replace("-", "_"),
                "description": manifest.description_for_llm,
                "parameters": manifest.input_schema,
            },
        })
    return defs


async def _prefill_from_memory(
    db: AsyncSession, workspace_id: str, manifest: ToolManifest, raw_inputs: Dict[str, Any]
) -> Tuple[Dict[str, Any], Dict[str, Any]]:
    """Prefill omitted tool parameters from bound domain_memories."""
    domains = manifest.memory_binding.get("reads_domains", [])
    mem_ctx: Dict[str, Any] = {}
    merged_inputs = {**raw_inputs}

    for dom in domains:
        facts = await memory_service.list_facts(db, workspace_id, domain_key=dom)
        for fact in facts:
            mem_ctx[fact.fact_key] = fact.value_json
            if fact.fact_key == "liquid_cash_reserve" and "initial_principal" not in merged_inputs:
                val = fact.value_json.get("amount")
                if isinstance(val, (int, float)):
                    merged_inputs["initial_principal"] = float(val)
            if fact.fact_key == "monthly_investable_surplus" and "monthly_contribution" not in merged_inputs:
                val = fact.value_json.get("amount")
                if isinstance(val, (int, float)):
                    merged_inputs["monthly_contribution"] = float(val)
    return merged_inputs, mem_ctx


async def execute_tool(
    db: AsyncSession,
    slug: str,
    raw_inputs: Dict[str, Any],
    workspace_id: Optional[str] = None,
    use_memory: bool = True,
) -> ToolExecuteResponse:
    """Validate inputs, optionally prefill from Domain Memory, and run deterministic engine."""
    if slug not in TOOL_REGISTRY:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Tool '{slug}' not found")

    manifest, input_cls, runner = TOOL_REGISTRY[slug]
    mem_ctx: Dict[str, Any] = {}
    inputs_to_parse = dict(raw_inputs)
    if use_memory and workspace_id and workspace_id != "guest":
        inputs_to_parse, mem_ctx = await _prefill_from_memory(db, workspace_id, manifest, inputs_to_parse)

    parsed_input = input_cls(**inputs_to_parse)
    output_obj, proposed_raw, summary_en, summary_zh = runner(parsed_input, mem_ctx)

    recommended_atoms: List[Dict[str, str]] = []
    for atom_slug in manifest.linked_atom_slugs:
        ent = await taxonomy_service.get_entity_by_slug(db, atom_slug)
        if ent:
            recommended_atoms.append({
                "slug": ent["slug"],
                "title_en": ent["title_en"],
                "title_zh": ent["title_zh"],
                "url": ent["url"],
            })

    return ToolExecuteResponse(
        tool_slug=slug,
        inputs_used=parsed_input.model_dump(),
        result=output_obj.model_dump(),
        summary_en=summary_en,
        summary_zh=summary_zh,
        recommended_atoms=recommended_atoms,
        proposed_memory_writes=[ProposedMemoryWrite(**p) for p in proposed_raw],
    )
