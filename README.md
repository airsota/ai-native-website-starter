<div align="center">

# AirSOTA AI-Native Website Starter

**A bilingual (EN/ZH) starter framework built around the `Content × Headless Tool × Domain Memory` triad — engineered for solo builders and AI coding agents.**

[![CI](https://github.com/airsota/ai-native-website-starter/actions/workflows/ci.yml/badge.svg)](https://github.com/airsota/ai-native-website-starter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Async-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![SQLite WAL](https://img.shields.io/badge/SQLite-WAL-003B57?logo=sqlite)](https://www.sqlite.org/)

**English** · [中文说明](README.zh-CN.md)

</div>

---

## Why This Starter Exists

Most boilerplates stop at auth + CRUD, and AI-generated demos quickly rot into 2,000-line files, broken SEO descriptions, bloated client bundles, and static forms that cannot plug into an AI chat workbench.

`ai-native-website-starter` distills hard-won operational guardrails from running multiple bilingual content & tool sites into one lightweight, Docker-optional stack (**Next.js 16 + FastAPI + SQLite WAL**):

1. **Content × Headless Tool × Domain Memory Triad**:
   - **Atomic Content (`L0–L2`)**: Bilingual JSON knowledge atoms compiled into SSR SEO pages, zero-hallucination chat widgets, and slim `<300KB` on-demand search indexes.
   - **Headless Tools (`L3`)**: Pure deterministic backend calculation engines (`schema.py` + `engine.py` + `spec.py`) automatically exported as LLM Tool Calling definitions and shared across standalone SEO tool pages and the Conversational Workbench stage.
   - **Structured Domain Memory**: Config-driven memory domains with provenance (`source_type`, `source_ref`), `private`/`shared` visibility, empty-domain onboarding signals, and one-click tool write-back.
2. **Self-Documenting Builder UI (`/guide` + Per-Section Tutorials)**:
   - Every public surface and **all 6 Admin Portal tabs** include collapsible setup instructions and one-click **"Copy AI Prompt"** buttons (toggle off in production via `"starter_guide_enabled": false` in `site.config.json`).
3. **6-Tab Admin Portal (Dark High-Density Console)**:
   - Overview & GSC/GA4/AdSense Snapshot · Users & 360° Privacy-Masked Journey · Hybrid Content Engine & Orphan Graph Scanner · AI Funnel & Memory Coverage · SEO & IndexNow Push · Runtime Feature Flags & Immutable Audit Logs.
4. **13 Automated Quality, SEO & Typography Gates**:
   - `compile_taxonomy.py --strict`: FK integrity, EN/ZH parity, CJK meta localization (`>= 30%`), SERP title `< 58` chars, body thickness, escaped `\$` currency vs KaTeX check, slim index `< 300KB`.
   - `code_health_audit.py`: 500-line ceiling, router `<= 80` / service `<= 150` lines, zero blocking IO in `async def`, zero `> 50KB` JSON imports in client components, zero orphan TSX components, zero hardcoded secrets, and a **`>= 13px` global typography floor**.

---

## Build With Your AI Coding Agent

Paste into Claude Code, Cursor, or Antigravity:

```text
Read AGENTS.md and llms.txt, then adapt site.config.json and build 5 bilingual L0 atoms + 1 Headless Tool for "<your niche>".
```

---

## 3-Minute Zero-OAuth Local Quick Start

Run the full stack locally without configuring Google OAuth or external keys:

```bash
# 1. Compile content taxonomy & sync site.config.json
python3 scripts/compile_taxonomy.py --strict

# 2. Start FastAPI backend (with loopback-only Dev Admin Preview enabled)
cd backend
APP_ENV=dev ENABLE_DEV_ADMIN_LOGIN=true python3 -m uvicorn app.main:app --host 127.0.0.1 --port 8099

# 3. In a second terminal, install & start Next.js 16 frontend
cd web && npm install && npm run build && BACKEND_ORIGIN=http://127.0.0.1:8099 npm run start -- -H 127.0.0.1 -p 3099
```

Open in your browser:
- `http://127.0.0.1:3099/` — Bilingual Home + Public Assistant Omnibar
- `http://127.0.0.1:3099/guide` — 5-Step Interactive Roadmap & AI Prompts
- `http://127.0.0.1:3099/workbench` — Guest Conversational Workbench + Tool Stage
- `http://127.0.0.1:3099/admin` — Click **"Dev Admin Preview Login (APP_ENV=dev)"** to explore all 6 Admin Tabs

---

## Repository Structure

| Path | Purpose |
| :--- | :--- |
| `site.config.json` | Central config (brand, domain, ports, locales, YMYL, AdSense gates, modules, memory domains) |
| `AGENTS.md` & `llms.txt` | AI agent architecture rules & machine-readable repo index (`/llms.txt` route included) |
| `content/` | Bilingual L0 atoms, L1 frameworks, L2 scenarios, SEO overrides, tools registry |
| `backend/app/` | Layered FastAPI app (`core/`, `common/`, `models/`, `schemas/`, `tools/`, `services/`, `routers/admin/`) |
| `web/src/features/` | Modular frontend (`home/`, `content-hub/`, `tools/`, `workbench-shell/`, `domain-memory/`, `admin/`, `ads/`, `legal/`, `starter-guide/`) |
| `scripts/` | `compile_taxonomy.py`, `code_health_audit.py`, `snapshot_api.py`, `init_new_site.py`, `backup_local.sh` |
| `deploy/` | Parameterized Nginx reverse-proxy & PM2 ecosystem templates |

---

## Verification Suite

```bash
python3 scripts/compile_taxonomy.py --strict
python3 -m compileall -q backend/app
PYTHONPATH=backend python3 -m unittest discover -s backend/tests -v
PYTHONPATH=backend python3 scripts/snapshot_api.py verify
cd web && npx tsc --noEmit && npm run build
cd .. && python3 scripts/code_health_audit.py
```

## License

MIT © 2026 AirSOTA
