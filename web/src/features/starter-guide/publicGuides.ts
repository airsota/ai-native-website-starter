import type { GuideSectionSpec } from "./types";

export const PUBLIC_GUIDE_SPECS: Record<
  "home_hero" | "knowledge_atom" | "headless_tool" | "workbench_shell",
  GuideSectionSpec
> = {
  home_hero: {
    key: "home_hero",
    badge_en: "Starter Guide · Home & Brand",
    badge_zh: "模板指南 · 首页与品牌配置",
    title_en: "How to Customize Brand, Hero & Omnibar",
    title_zh: "如何修改站点品牌、首页结构与智能搜索框",
    summary_en:
      "Update site.config.json for brand identity, pillars, and memory domains; edit HomeLanding.tsx to adapt hero messaging and showcase cards.",
    summary_zh:
      "在 site.config.json 修改品牌名、域名与模块支柱，并在 HomeLanding.tsx 调整 Hero 主视觉与核心入口卡片；上线前可把 starter_guide_enabled 设为 false 一键隐藏本引导条。",
    files: [
      "site.config.json",
      "web/src/features/home/HomeLanding.tsx",
      "web/src/features/layout/SiteHeader.tsx",
      "web/src/features/assistant-router/PublicOmnibar.tsx",
    ],
    steps_en: [
      "Edit brand, domain, ports, and workbench.modules in site.config.json.",
      "Run `python3 scripts/compile_taxonomy.py --strict` to sync config & slim search index.",
      "Customize Hero copy and 3-pillar cards in web/src/features/home/HomeLanding.tsx.",
      "Set `starter_guide_enabled: false` in site.config.json when ready for production launch.",
    ],
    steps_zh: [
      "在 `site.config.json` 修改 `brand`、`domain`、`ports` 与 `workbench.modules`。",
      "运行 `python3 scripts/compile_taxonomy.py --strict` 同步配置并编译轻量搜索索引。",
      "在 `web/src/features/home/HomeLanding.tsx` 调整首屏文案、功能卡片与专题入口。",
      "正式上线时将 `site.config.json` 的 `starter_guide_enabled` 改为 `false` 即可全局隐藏模板提示。",
    ],
    ai_prompt:
      "Read AGENTS.md and site.config.json. Rebrand this starter for my niche (<YOUR_NICHE>): update site.config.json brand/modules/memory_domains, customize HomeLanding.tsx hero copy and 3 pillars in EN/ZH, run `python3 scripts/compile_taxonomy.py --strict` and `python3 scripts/code_health_audit.py`.",
  },
  knowledge_atom: {
    key: "knowledge_atom",
    badge_en: "Starter Guide · Atomic Content (L0–L2)",
    badge_zh: "模板指南 · 双语原子内容库",
    title_en: "How to Add Bilingual Atoms & Cross-Links",
    title_zh: "如何新增双语原子知识卡并自动建立交叉内链",
    summary_en:
      "Add JSON entities in content/l0_atoms/, l1_frameworks/, or l2_scenarios/. The compiler enforces EN/ZH parity, CJK meta localization, >=250w EN / >=350c ZH, escaped \\$ currency, and zero broken FKs.",
    summary_zh:
      "在 content/l0_atoms/、l1_frameworks/ 或 l2_scenarios/ 下新增 JSON 文件；编译脚本会自动检查双语对齐、中文摘要占比、标题截断（<58 字符）、货币 \\$ 转义及反向链接。",
    files: [
      "content/l0_atoms/*.json",
      "content/l1_frameworks/*.json",
      "content/l2_scenarios/*.json",
      "scripts/compile_taxonomy.py",
    ],
    steps_en: [
      "Duplicate an existing JSON in content/l0_atoms/ with a unique kebab-case slug.",
      "Fill EN & ZH fields, escape currency as \\$100, and declare `relations` + `source_citations`.",
      "Run `python3 scripts/compile_taxonomy.py --strict` to verify 0 errors & rebuild backlinks.",
    ],
    steps_zh: [
      "复制 `content/l0_atoms/` 下的示例 JSON 并改为唯一 kebab-case `slug`。",
      "补全中英文双语字段（正文货币金额需写为 `\\$100`），填写 `relations` 与 `source_citations`。",
      "运行 `python3 scripts/compile_taxonomy.py --strict` 校验 6 项 SEO 门禁并自动生成反向链接。",
    ],
    ai_prompt:
      "Read AGENTS.md and content/l0_atoms/compound-interest.json. Create 3 new bilingual L0 atoms for <YOUR_TOPIC> under content/l0_atoms/, link them to a new L1 framework in content/l1_frameworks/, escape all currency dollars as \\$, and verify with `python3 scripts/compile_taxonomy.py --strict`.",
  },
  headless_tool: {
    key: "headless_tool",
    badge_en: "Starter Guide · Headless Tool Engine",
    badge_zh: "模板指南 · Headless 交互工具引擎",
    title_en: "How to Build a Tool Shared by Web & Workbench Chat",
    title_zh: "如何开发网页表单与对话工作台共用的计算工具",
    summary_en:
      "Keep math deterministic in backend/app/tools/<slug>/ (schema.py + engine.py + spec.py) so both /tools/<slug> and /workbench can invoke it and propose Domain Memory writes.",
    summary_zh:
      "把公式与输入输出 Schema 写进后端 backend/app/tools/<slug>/，系统会自动将其导出为 LLM Function Calling 定义，并同时支持独立 SEO 工具页和对话工作台右侧舞台渲染。",
    files: [
      "backend/app/tools/compound_growth/{schema,engine,spec}.py",
      "backend/app/services/tool_registry_service.py",
      "content/tools_registry.json",
      "web/src/features/tools/compound-growth/{ToolForm,ToolResultView}.tsx",
    ],
    steps_en: [
      "Create backend/app/tools/<new_slug>/{schema,engine,spec}.py with Pydantic input/output.",
      "Register the tool in backend/app/services/tool_registry_service.py & content/tools_registry.json.",
      "Create matching ToolForm & ToolResultView components and wire `/tools/<new_slug>`.",
    ],
    steps_zh: [
      "在 `backend/app/tools/<new_slug>/` 新建 `schema.py`、`engine.py` 与 `spec.py`（声明 `memory_binding`）。",
      "将新工具注册到 `tool_registry_service.py` 与 `content/tools_registry.json`。",
      "编写前端 `ToolForm` 与 `ToolResultView`（支持 `stage_panel` / `full_page`）并接入路由。",
    ],
    ai_prompt:
      "Read AGENTS.md and backend/app/tools/compound_growth/. Create a new Headless Tool `<TOOL_SLUG>` with schema.py, deterministic engine.py, spec.py (including memory_binding), register it in tool_registry_service.py and content/tools_registry.json, add frontend views, and test via E2E + code_health_audit.py.",
  },
  workbench_shell: {
    key: "workbench_shell",
    badge_en: "Starter Guide · Conversational Workbench & Memory",
    badge_zh: "模板指南 · 对话工作台与域记忆",
    title_en: "How to Configure Modules, Chat Channels & Memory Domains",
    title_zh: "如何配置工作台业务模块、对话通道与结构化记忆域",
    summary_en:
      "Modules and memory domains are 100% config-driven via site.config.json. Each module gets an isolated chat thread and reads/writes typed domain facts with provenance.",
    summary_zh:
      "左侧模块导航与结构化记忆域完全由 site.config.json 驱动；每个模块自动拥有独立的对话通道（channel），并在后端加载绑定记忆域预填工具参数。",
    files: [
      "site.config.json",
      "backend/app/services/chat_workbench_service.py",
      "backend/app/services/memory_service.py",
      "web/src/features/workbench-shell/WorkbenchShell.tsx",
    ],
    steps_en: [
      "Add module keys (`stage_mode: 'side' | 'overlay'`) in `site.config.json -> workbench.modules`.",
      "Define domain keys and `stale_days` in `site.config.json -> memory_domains`.",
      "Connect your LLM provider inside `chat_workbench_service.py` using `export_llm_tool_definitions()`.",
    ],
    steps_zh: [
      "在 `site.config.json` 的 `workbench.modules` 配置各业务模块及右侧舞台模式（`side` 或 `overlay`）。",
      "在 `memory_domains` 定义域 Key、双语名称、默认可见性（`private`/`shared`）与过期天数。",
      "在 `chat_workbench_service.py` 接入你的 LLM API，传入 `export_llm_tool_definitions()` 实现多工具自动路由。",
    ],
    ai_prompt:
      "Read AGENTS.md, site.config.json, and backend/app/services/chat_workbench_service.py. Add a new workbench module `<MODULE>` and 2 memory domains in site.config.json, wire tool parameter extraction/LLM tool calling in chat_workbench_service.py, and verify with backend tests.",
  },
};
