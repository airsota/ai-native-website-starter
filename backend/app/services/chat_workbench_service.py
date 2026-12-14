"""Dual-mode conversational orchestration: Public Router (zero-hallucination) + Workbench Chat."""

from __future__ import annotations

import datetime as dt
import json
import re
from typing import Any, Dict, List, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.models.tables import ChatMessage, ChatThread
from app.schemas.chat import (
    FollowUpChip,
    PublicAssistantTurnRequest,
    PublicAssistantTurnResponse,
    StagePayload,
    UniversalWidgetSpec,
    WorkbenchTurnRequest,
    WorkbenchTurnResponse,
)
from app.services import memory_service, taxonomy_service, tool_registry_service

NUMBER_RE = re.compile(r"(\d+(?:\.\d+)?)")


def _build_widget_for_entity(ent: Dict[str, Any]) -> UniversalWidgetSpec:
    etype = ent.get("entity_type", "l0_atom")
    wtype = "atom_card_preview"
    if etype == "l1_framework":
        wtype = "comparison_preview"
    elif etype == "l2_scenario":
        wtype = "scenario_checklist"
    return UniversalWidgetSpec(
        id=f"w_{ent['slug']}",
        widget_type=wtype,
        badge_en=etype.upper().replace("_", " "),
        badge_zh="核心概念" if etype == "l0_atom" else "专题策略",
        title_en=ent["title_en"],
        title_zh=ent["title_zh"],
        reason_en=ent["quick_answer_en"],
        reason_zh=ent["quick_answer_zh"],
        cta_label_en="Read Full Guide",
        cta_label_zh="查看完整解析",
        click_through_url=ent["url"],
        payload={
            "slug": ent["slug"],
            "key_metrics": ent.get("key_metrics", [])[:3],
        },
    )


async def handle_public_assistant_turn(
    db: AsyncSession, req: PublicAssistantTurnRequest
) -> PublicAssistantTurnResponse:
    """Stateless zero-hallucination router grounded strictly in compiled taxonomy & tools."""
    last_msg = req.messages[-1].content
    hits = await taxonomy_service.search_entities(db, last_msg, limit=3)
    if not hits:
        hits = await taxonomy_service.list_entities(db)
        hits = hits[:2]

    widgets: List[UniversalWidgetSpec] = [_build_widget_for_entity(h) for h in hits[:2]]
    manifests = tool_registry_service.list_manifests()
    if manifests:
        m = manifests[0]
        widgets.append(
            UniversalWidgetSpec(
                id=f"tool_{m.slug}",
                widget_type="tool_mini_runner",
                badge_en="Interactive Tool",
                badge_zh="交互模拟器",
                title_en=m.name_en,
                title_zh=m.name_zh,
                reason_en="Run deterministic projections and save results to your workbench.",
                reason_zh="即时测算名义与扣通胀真实收益，支持一键写入工作台档案。",
                cta_label_en="Open Simulator",
                cta_label_zh="打开模拟器",
                click_through_url=f"/tools/{m.slug}",
                payload={"tool_slug": m.slug},
            )
        )

    citations = [
        {"id": h["slug"], "title_en": h["title_en"], "title_zh": h["title_zh"], "path": h["url"]}
        for h in hits[:4]
    ]
    top = hits[0] if hits else None
    ans_en = (
        f"Based on our verified knowledge hub, start with **{top['title_en']}**: {top['quick_answer_en']}"
        if top
        else "Explore our verified atoms and interactive tools below."
    )
    ans_zh = (
        f"基于站内已核验知识库，建议先看 **{top['title_zh']}**：{top['quick_answer_zh']}"
        if top
        else "你可以直接查看下方推荐的原子知识卡与交互模拟器。"
    )
    follow_ups = [
        FollowUpChip(
            label_en="Compare DCA vs Lump Sum",
            label_zh="对比定投与一次性买入",
            prompt_en="Should I invest via DCA or lump sum?",
            prompt_zh="大额资金应该分批定投还是一次性投入？",
        ),
        FollowUpChip(
            label_en="Simulate 20y Compounding",
            label_zh="测算 20 年复利收益",
            prompt_en="Simulate $10,000 initial + $500/month over 20 years.",
            prompt_zh="帮我算初始 1 万、每月定投 500 坚持 20 年的复利收益。",
        ),
    ]
    return PublicAssistantTurnResponse(
        answer_en=ans_en,
        answer_zh=ans_zh,
        widgets=widgets[:3],
        follow_ups=follow_ups,
        citations=citations,
    )


def _extract_tool_inputs(message: str, override: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    if override:
        return override
    parsed: Dict[str, Any] = {}
    lower = message.lower()
    yr_match = re.search(r"(\d+)\s*(?:years?|yrs?|年)", lower)
    if yr_match:
        parsed["years"] = max(1, min(60, int(yr_match.group(1))))
    rate_match = re.search(r"(\d+(?:\.\d+)?)\s*%", lower)
    if rate_match:
        parsed["annual_return_pct"] = max(0.0, min(50.0, float(rate_match.group(1))))
    if "cny" in lower or "人民币" in lower or "元" in lower:
        parsed["currency"] = "CNY"
    return parsed


async def _get_or_create_thread(
    db: AsyncSession, workspace_id: str, user_id: str, channel: str, visibility: str
) -> ChatThread:
    stmt = select(ChatThread).where(
        ChatThread.workspace_id == workspace_id,
        ChatThread.channel == channel,
    )
    res = await db.execute(stmt)
    thread = res.scalars().first()
    if thread is None:
        thread = ChatThread(
            workspace_id=workspace_id,
            user_id=user_id,
            channel=channel,
            visibility=visibility,
            title=f"{channel} workbench",
        )
        db.add(thread)
        await db.commit()
        await db.refresh(thread)
    return thread


async def get_workbench_bootstrap(
    db: AsyncSession, workspace_id: str, module: str
) -> Dict[str, Any]:
    """Return existing thread history, module tools, and memory domain overview."""
    settings = get_settings()
    manifests = tool_registry_service.list_manifests(module=module) or tool_registry_service.list_manifests()
    messages: List[Dict[str, Any]] = []
    mem_overview = []

    if workspace_id != "guest":
        stmt = select(ChatThread).where(
            ChatThread.workspace_id == workspace_id, ChatThread.channel == module
        )
        thread = (await db.execute(stmt)).scalars().first()
        if thread:
            msg_stmt = (
                select(ChatMessage)
                .where(ChatMessage.thread_id == thread.id)
                .order_by(ChatMessage.created_at.asc())
                .limit(40)
            )
            for m in (await db.execute(msg_stmt)).scalars().all():
                messages.append({
                    "id": m.id,
                    "role": m.role,
                    "content": m.content,
                    "widgets": json.loads(m.widgets_json or "[]"),
                    "created_at": m.created_at.isoformat(),
                })
        mem_overview = [item.model_dump() for item in await memory_service.get_domain_overview(db, workspace_id)]
    else:
        for dom in settings.site_config.get("memory_domains", []):
            mem_overview.append({
                "key": dom["key"],
                "label_en": dom["label_en"],
                "label_zh": dom["label_zh"],
                "fact_count": 0,
                "is_empty": True,
                "is_stale": True,
            })

    return {
        "workspace_id": workspace_id,
        "module": module,
        "messages": messages,
        "tools": [m.model_dump() for m in manifests],
        "memory_overview": mem_overview,
        "starters": [
            {"label_en": "Run 20y Compound Simulation", "label_zh": "测算 20 年复利与购买力", "prompt": "Simulate compound growth over 20 years at 7%"},
            {"label_en": "Check Empty Memory Domains", "label_zh": "检查尚未填写的财务档案", "prompt": "/memory"},
        ],
    }


async def handle_workbench_turn(
    db: AsyncSession, req: WorkbenchTurnRequest, user_id: str
) -> WorkbenchTurnResponse:
    """Process a module-scoped workbench turn, invoking Headless tools + memory context."""
    is_guest = req.workspace_id == "guest"
    manifests = tool_registry_service.list_manifests(module=req.module) or tool_registry_service.list_manifests()
    active_tool = manifests[0] if manifests else None

    stage_payload: Optional[StagePayload] = None
    domains_used: List[str] = []
    if active_tool:
        domains_used = active_tool.memory_binding.get("reads_domains", [])
        tool_inputs = _extract_tool_inputs(req.message, req.tool_inputs_override)
        exec_res = await tool_registry_service.execute_tool(
            db, active_tool.slug, tool_inputs, workspace_id=req.workspace_id, use_memory=(not is_guest)
        )
        stage_payload = StagePayload(
            tool_slug=active_tool.slug,
            mode="stage_panel",
            inputs_used=exec_res.inputs_used,
            result=exec_res.result,
            summary_en=exec_res.summary_en,
            summary_zh=exec_res.summary_zh,
            recommended_atoms=exec_res.recommended_atoms,
            proposed_memory_writes=[p.model_dump() for p in exec_res.proposed_memory_writes],
        )

    hits = await taxonomy_service.search_entities(db, req.message, limit=2)
    citations = [
        {"id": h["slug"], "title_en": h["title_en"], "title_zh": h["title_zh"], "path": h["url"]}
        for h in hits
    ]
    ans_en = stage_payload.summary_en if stage_payload else "Workbench updated."
    ans_zh = stage_payload.summary_zh if stage_payload else "工作台已响应。"

    thread_id = "guest_thread"
    msg_id = "guest_msg"
    if not is_guest:
        thread = await _get_or_create_thread(db, req.workspace_id, user_id, req.module, req.visibility)
        thread.updated_at = dt.datetime.now(dt.timezone.utc)
        user_msg = ChatMessage(thread_id=thread.id, role="user", content=req.message)
        assistant_msg = ChatMessage(
            thread_id=thread.id,
            role="assistant",
            content=ans_zh if req.locale == "zh" else ans_en,
            tool_calls_json=json.dumps([stage_payload.tool_slug] if stage_payload else []),
            widgets_json=json.dumps([stage_payload.model_dump()] if stage_payload else []),
            citations_json=json.dumps(citations),
        )
        db.add(user_msg)
        db.add(assistant_msg)
        await db.commit()
        await db.refresh(assistant_msg)
        thread_id = thread.id
        msg_id = assistant_msg.id

    return WorkbenchTurnResponse(
        thread_id=thread_id,
        message_id=msg_id,
        answer_en=ans_en,
        answer_zh=ans_zh,
        stage_payload=stage_payload,
        citations=citations,
        memory_domains_used=domains_used,
    )
