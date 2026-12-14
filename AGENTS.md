# AGENTS.md — AI Coding Agent Rules for AirSOTA Site Starter v1.0

This repository is engineered **for both human developers and AI coding agents** (Claude Code, Cursor, Antigravity). Follow these non-negotiable architectural and quality rails whenever extending content, tools, memory domains, or UI.

## 1. Core AI-Native Triad (Content × Headless Tool × Domain Memory)
1. **Atomic Content (`content/l0_atoms/`, `l1_frameworks/`, `l2_scenarios/`)**:
   - Every entity must have full EN/ZH parity (`title_{en,zh}`, `meta_description_{en,zh}`, `quick_answer_{en,zh}`, `body_md_{en,zh}`).
   - `title_en` MUST stay `< 58` chars; `meta_description_zh` MUST be real Chinese (`>= 30%` CJK); escape all currency dollars in Markdown as `\$` (e.g., `\$10,000`).
   - Run `python3 scripts/compile_taxonomy.py --strict` after any content edit.
2. **Headless Tools (`backend/app/tools/<slug>/` + `web/src/features/tools/<slug>/`)**:
   - Never hardcode math inside React components. Put `schema.py` (Pydantic), `engine.py` (deterministic calc), and `spec.py` (`ToolManifest`) in the backend so both web forms and the conversational workbench share one engine.
   - Register in `backend/app/services/tool_registry_service.py` and `content/tools_registry.json`.
3. **Domain Memory (`site.config.json` -> `memory_domains`)**:
   - Define domain keys in `site.config.json` and bind tools via `memory_binding` (`reads_domains`, `writes_facts`).

## 2. Hard Engineering & Typography Guardrails
- **File & Function Limits**: Any `.py`, `.ts`, `.tsx` file MUST stay `< 500` lines (split at `400`). Router handlers `<= 80` lines; service functions `<= 150` lines.
- **Typography Floor**: Minimum font size across `web/src/` (including `/admin`) is **`13px`** (`text-[13px]`). Never use `text-xs` or `text-[8px..12px]`.
- **Security & Performance**: Never hardcode secrets; never import `>50KB` `.json` files in `'use client'` components; never use `dangerouslySetInnerHTML`; never call blocking IO (`requests`, `urllib.request`, `time.sleep`) inside `async def`.
- **Disable Built-in Starter Tutorials for Production**: Set `"starter_guide_enabled": false` in `site.config.json` when ready to launch publicly.

## 3. Mandatory Verification Commands
```bash
python3 scripts/compile_taxonomy.py --strict
python3 -m compileall -q backend/app
PYTHONPATH=backend python3 -m unittest discover -s backend/tests -v
PYTHONPATH=backend python3 scripts/snapshot_api.py verify
cd web && npx tsc --noEmit && npm run build
cd .. && python3 scripts/code_health_audit.py
```
