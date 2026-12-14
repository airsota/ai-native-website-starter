import type { GuideSectionSpec } from "./types";

export const ADMIN_GUIDE_SPECS: Record<
  | "admin_overview"
  | "admin_users"
  | "admin_content"
  | "admin_ai_memory"
  | "admin_seo_adsense"
  | "admin_system_audit",
  GuideSectionSpec
> = {
  admin_overview: {
    key: "admin_overview",
    badge_en: "Admin Tab 1 Guide · Growth & Telemetry",
    badge_zh: "Admin 指南 · 增长与三合一监控",
    title_en: "Configure 1st-Party Telemetry & GSC / GA4 / AdSense Snapshot",
    title_zh: "如何接入一手埋点与 GSC / GA4 / AdSense 每日联合快照",
    summary_en:
      "First-party PV/dwell/tool stats auto-exclude admin & @example.com accounts. External GSC/GA4/AdSense metrics read from ANALYTICS_SNAPSHOT_PATH.",
    summary_zh:
      "一手 PV、停留时长与工具执行数会自动剔除管理员与 @example.com 测试流量；外部 GSC/GA4/AdSense 28 天报表则自动读取 ANALYTICS_SNAPSHOT_PATH 对应的联合快照。",
    files: [
      "backend/app/routers/admin/analytics_hub.py",
      "backend/app/services/telemetry_service.py",
      "web/src/features/admin/components/tabs/OverviewGrowthTab.tsx",
    ],
    env_keys: ["NEXT_PUBLIC_GA_MEASUREMENT_ID", "ANALYTICS_SNAPSHOT_PATH"],
    steps_en: [
      "Create a standalone GA4 Property/Stream and set NEXT_PUBLIC_GA_MEASUREMENT_ID in .env.",
      "Register your domain & ga4_property_id in ~/.secrets/analytics_sites.json for daily cron sync.",
      "Verify SQLite WAL size and latest local backup count in the System Health card.",
    ],
    steps_zh: [
      "在 GA4 新建独立 Property 与数据流（防子域串流），填入 `.env` 的 `NEXT_PUBLIC_GA_MEASUREMENT_ID`。",
      "在 `~/.secrets/analytics_sites.json` 追加本站域名与 `ga4_property_id`，次日即可在联合快照卡片看到 GSC/GA4/AdSense 数据。",
      "定期核对右下角 SQLite 体积与本地备份数量，并将项目路径加入每周 `rclone` 异地备份脚本。",
    ],
    ai_prompt:
      "Extend OverviewGrowthTab.tsx and backend/app/routers/admin/analytics_hub.py to display a 7-day daily PV/tool trend chart and top 5 landing pages from PublicPageView (excluding is_admin=True), keeping every file under 400 lines and font size >= 13px.",
  },
  admin_users: {
    key: "admin_users",
    badge_en: "Admin Tab 2 Guide · Google OAuth & RBAC",
    badge_zh: "Admin 指南 · Google OAuth 与用户治理",
    title_en: "Set Up Independent Google OAuth, ADMIN_EMAILS & 360° Privacy",
    title_zh: "如何配置独立 Google 登录、管理员白名单与用户 360° 轨迹",
    summary_en:
      "Each site uses an isolated Google OAuth Client ID. Admin access requires role='admin' or membership in ADMIN_EMAILS; 360° Journey masks sensitive personal values.",
    summary_zh:
      "每个子站必须使用独立的 Google OAuth Client ID 与 ADMIN_EMAILS；管理员每次修改角色或封禁都会强制写入不可变审计日志，360° 抽屉默认对个人敏感数值脱敏。",
    files: [
      "backend/app/routers/auth.py",
      "backend/app/routers/admin/user_governance.py",
      "web/src/features/admin/components/tabs/UsersGovernanceTab.tsx",
      "web/src/features/admin/components/drawers/UserJourneyDrawer.tsx",
    ],
    env_keys: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REDIRECT_URI", "ADMIN_EMAILS", "JWT_SECRET"],
    steps_en: [
      "In Google Cloud Console, create an OAuth Web Client with callback https://<DOMAIN>/api/auth/google/callback.",
      "Fill GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, ADMIN_EMAILS, and a random JWT_SECRET in .env.",
      "Disable ENABLE_DEV_ADMIN_LOGIN (or set APP_ENV=production) before exposing publicly.",
    ],
    steps_zh: [
      "在 Google Cloud Console 创建独立 Web OAuth Client ID，回调填写 `https://<DOMAIN>/api/auth/google/callback`。",
      "在 `.env` 填入 `GOOGLE_CLIENT_ID`、`GOOGLE_CLIENT_SECRET`、`ADMIN_EMAILS` 及随机生成的 `JWT_SECRET`。",
      "公网部署时确保 `APP_ENV=production` 且不开启 `ENABLE_DEV_ADMIN_LOGIN`，使开发预览登录自动关闭。",
    ],
    ai_prompt:
      "Update UsersGovernanceTab.tsx to add an inline role selector dropdown (user/editor/admin) calling adminApi.updateUserRole, and verify admin_audit_logs records the role_change mutation.",
  },
  admin_content: {
    key: "admin_content",
    badge_en: "Admin Tab 3 Guide · Atomic Content & Gates",
    badge_zh: "Admin 指南 · 原子内容引擎与门禁审阅",
    title_en: "Manage Hybrid Content Overrides, 6-Gate Checks & Orphan Scans",
    title_zh: "如何使用静态基线 + 数据库覆写、6 项发布门禁与孤岛扫描",
    summary_en:
      "Git JSON files act as the versioned baseline while content_overrides stores live edits/drafts. Click Review & Gates to validate before atomic publish or rollback.",
    summary_zh:
      "Git 下的 JSON 为基线内容，后台实时修改与状态切换存入 content_overrides 实现全字段 Hybrid Merge；发布前强制过 6 项门禁校验，并可一键回滚为草稿。",
    files: [
      "backend/app/services/taxonomy_service.py",
      "backend/app/routers/admin/content_engine.py",
      "web/src/features/admin/components/tabs/ContentEngineTab.tsx",
      "web/src/features/admin/components/drawers/EntityReviewDrawer.tsx",
    ],
    steps_en: [
      "Check Graph Health banner at top to eliminate 0-inbound-link orphan L0 atoms.",
      "Click 'Review & Gates' on any row to inspect EN/ZH parity and run live validation.",
      "Use 'Atomic Publish' or 'Rollback to Draft'; every action is logged in Tab 6.",
    ],
    steps_zh: [
      "查看顶部 Graph Health 状态条，及时给 0 入链的 L0 孤岛原子卡补齐关联专题。",
      "点击任意行的 `Review & Gates` 打开双语对照抽屉，运行 6 项门禁检查（标题长度/中文摘要/货币转义等）。",
      "点击 `Atomic Publish` 上线或 `Rollback to Draft` 撤回，所有操作均自动进入 Tab 6 审计日志。",
    ],
    ai_prompt:
      "Enhance EntityReviewDrawer.tsx so admins can edit quick_answer_en and quick_answer_zh directly via PUT /api/admin/entities/{slug} before running 6-Gate Validate and Atomic Publish.",
  },
  admin_ai_memory: {
    key: "admin_ai_memory",
    badge_en: "Admin Tab 4 Guide · AI Funnel & Domain Memory",
    badge_zh: "Admin 指南 · 对话漏斗与域记忆健康度",
    title_en: "Monitor Assistant Widget CTR, Tool Latency & Memory Fill Rates",
    title_zh: "如何监控公开对话导流漏斗、工具耗时与各记忆域覆盖率",
    summary_en:
      "Track conversion from dialog_open -> route_turn -> widget_cta_click and monitor which Domain Memory buckets stay empty across real workspaces.",
    summary_zh:
      "量化首页公开对话从提问到卡片点击的转化漏斗，排查各 Headless 工具平均耗时，并按配置好的 memory_domains 统计全局填充率（聚合脱敏，不暴露用户明文）。",
    files: [
      "backend/app/routers/admin/ai_diagnostics.py",
      "backend/app/routers/public_assistant.py",
      "web/src/features/admin/components/tabs/AiMemoryDiagTab.tsx",
    ],
    steps_en: [
      "Ensure PublicOmnibar and WidgetRegistry emit route_turn and widget_cta_click events.",
      "Review Workbench Headless Tool runs to spot slow or unused tools.",
      "Check Domain Memory Coverage: low fill rates indicate where chat starters should prompt users.",
    ],
    steps_zh: [
      "确认前台 `PublicOmnibar` 与 `WidgetRegistry` 正常上报 `route_turn` 与 `widget_cta_click` 事件。",
      "观察各 Headless 工具的调用次数与平均毫秒数，定位高频核心工具与性能瓶颈。",
      "如果某个记忆域覆盖率过低，可在 `chat_workbench_service.py` 的 `starters` 增加对应引导问题。",
    ],
    ai_prompt:
      "Update AiMemoryDiagTab.tsx to compute and display the Widget Click-Through Rate percentage (widget_cta_click / route_turn) in a StatCard.",
  },
  admin_seo_adsense: {
    key: "admin_seo_adsense",
    badge_en: "Admin Tab 5 Guide · SEO, IndexNow & AdSense",
    badge_zh: "Admin 指南 · SEO、IndexNow 推送与 AdSense 门控",
    title_en: "Configure IndexNow Key, GSC Overrides & AdSense Zero-Ad Gates",
    title_zh: "如何配置 IndexNow 秒级推送、打击距离词调优与 AdSense 安全门控",
    summary_en:
      "Verify sitemap coverage, dispatch new URLs to IndexNow, and keep Home/Workbench/Admin strictly ad-free via AdSenseRouteGate.",
    summary_zh:
      "管理 Sitemap 双语收录规模、一键推送新页面至 Bing/Yandex（IndexNow），并在 site.config.json 严格隔离首页、工作台与后台的零广告白名单。",
    files: [
      "backend/app/routers/admin/seo_monitor.py",
      "web/src/features/ads/adsPolicy.ts",
      "web/src/features/ads/AdSenseRouteGate.tsx",
      "content/seo_overrides.json",
    ],
    env_keys: [
      "INDEXNOW_KEY",
      "NEXT_PUBLIC_ADSENSE_CLIENT",
      "NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE",
      "NEXT_PUBLIC_ADSENSE_SLOT_CONTENT_BOTTOM",
      "NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR",
    ],
    steps_en: [
      "Generate an IndexNow key, place <key>.txt in web/public/, and set INDEXNOW_KEY in .env.",
      "Set NEXT_PUBLIC_ADSENSE_* variables and toggle adsense.enabled in site.config.json after site approval.",
      "Use the form below to push freshly published URLs directly to IndexNow.",
    ],
    steps_zh: [
      "生成 IndexNow Key 并在 `web/public/<key>.txt` 放置校验文件，同时配置 `.env` 的 `INDEXNOW_KEY`。",
      "站点通过 AdSense 审核后填入 `NEXT_PUBLIC_ADSENSE_*` 槽位并在 `site.config.json` 打开 `adsense.enabled`。",
      "新文章发布后可在下方输入框直接提交 URL 触发 IndexNow 秒级抓取。",
    ],
    ai_prompt:
      "Extend SeoAdsenseTab.tsx to display the recent IndexNow push logs from GET /api/admin/seo/indexnow/logs and an inline editor for content/seo_overrides.json.",
  },
  admin_system_audit: {
    key: "admin_system_audit",
    badge_en: "Admin Tab 6 Guide · Feature Flags & Audit Trail",
    badge_zh: "Admin 指南 · 运行时开关与操作审计日志",
    title_en: "Toggle Feature Flags Safely & Inspect Immutable Audit Logs",
    title_zh: "如何使用运行时特性开关（Feature Flags）与不可变审计日志",
    summary_en:
      "Toggle site capabilities at runtime without redeploying, and trace every admin write action (publish, rollback, role change, ban, flag update).",
    summary_zh:
      "无需重新部署即可在线切换运行时开关（如全局 AdSense、访客工作台演示、AI 对话开关），所有高危写操作均在右侧保留不可变审计轨迹。",
    files: [
      "backend/app/services/seeder.py",
      "backend/app/routers/admin/system_audit.py",
      "web/src/features/admin/components/tabs/SystemAuditTab.tsx",
    ],
    steps_en: [
      "Add new default flags in `backend/app/services/seeder.py -> DEFAULT_FLAGS`.",
      "Toggle flags live on the left panel; changes are recorded immediately on the right.",
      "Filter or inspect admin_audit_logs before rotating secrets or auditing content releases.",
    ],
    steps_zh: [
      "如需新增系统级特性开关，在 `backend/app/services/seeder.py` 的 `DEFAULT_FLAGS` 注册即可自动幂等初始化。",
      "在左侧实时切换开关状态，右侧审计日志会同步记录操作人邮箱与变更时间。",
      "所有发布、回滚、封禁与提权动作均不可篡改，便于多人协作排查。",
    ],
    ai_prompt:
      "Add a new feature flag `maintenance_mode` to backend/app/services/seeder.py (bump SEED_VERSION or backfill cleanly) and wire a read-only banner on the frontend when enabled.",
  },
};
