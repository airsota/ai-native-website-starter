# `ai-native-website-starter` Development Log

## [2026-12-15] Backport Dynamic `sitemap.xml` & `llms.txt` Discovery

- **What Changed**:
  - Added shared server helper [seoDiscovery.ts](../web/src/lib/seoDiscovery.ts) to read `content/tools_registry.json` and published entries in `memory/cache/retrieval_chunks.json`.
  - Upgraded [sitemap.ts](../web/src/app/sitemap.ts) and [route.ts](../web/src/app/llms.txt/route.ts) with `export const dynamic = "force-dynamic"`, removing the hardcoded `/tools/compound-growth` entry, conditionally including `/guide` only when `SITE_CONFIG.starter_guide_enabled` is true, and adding `/privacy` + `/terms` to the sitemap.
- **Why / Trade-offs**:
  - Ensures newly registered tools or published content appear in `sitemap.xml` and `llms.txt` immediately without requiring a fresh `npm run build`.
- **Verification**:
  - `cd web && npx tsc --noEmit && npm run build` (`0` errors; `/sitemap.xml` and `/llms.txt` built as `ƒ (Dynamic)`), `python3 scripts/code_health_audit.py` (`HEALTH_WARNINGS: 0`, `HEALTH_ERRORS: 0`).
- **Starter Backport & AirSOTA Topic Check**:
  - **Starter Backport (`ai-native-website-starter`)**: `Applied directly in starter` (synced with `TalentMoney`).
  - **AirSOTA Topic Seed (`airsota.com`)**: `None`.
