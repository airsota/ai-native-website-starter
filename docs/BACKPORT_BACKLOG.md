# Starter Backport Backlog (`ai-native-website-starter`)

> Cross-checked automatically during every non-trivial website dev-log update (`~/.gemini/GEMINI.md` §7.5 & `universal-dev-tracker` Step 3.5).
> Status values: `📋 Candidate` | `🚧 Backporting` | `✅ Backported` | `⏭️ Declined`

| Date | Source Repo | Candidate Improvement / Pattern | Target Layer | Status |
| :--- | :--- | :--- | :--- | :--- |
| 2026-12-14 | `TalentMoney` | Run Python FastAPI `uvicorn` under PM2 with `script: "/usr/bin/python3"`, `args: "-m uvicorn app.main:app ..."`, `interpreter: "none"` so PM2 does not invoke Node.js on the Python entrypoint. | `deploy/ecosystem.config.js` | 📋 Candidate |
| 2026-12-14 | `TalentMoney` | Optional dual GTM + GA4 gate component driven by `NEXT_PUBLIC_GTM_ID` and `NEXT_PUBLIC_GA4_ID`, automatically skipping `/admin` routes. | `web/src/features/ads/GoogleAnalyticsGate.tsx` | 📋 Candidate |
