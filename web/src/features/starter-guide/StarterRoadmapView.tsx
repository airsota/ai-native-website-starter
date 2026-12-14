"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { BuilderGuideCard } from "./BuilderGuideCard";
import type { GuideSectionKey } from "./types";

interface RoadmapStep {
  num: string;
  title_en: string;
  title_zh: string;
  command: string;
  guideKeys: GuideSectionKey[];
  theme?: "light" | "dark";
}

const ROADMAP_STEPS: RoadmapStep[] = [
  {
    num: "01",
    title_en: "Rebrand & Configure site.config.json",
    title_zh: "第一步：配置品牌、域名与工作台模块（site.config.json）",
    command: "python3 scripts/init_new_site.py --config site.config.json --target ../MyNewSite",
    guideKeys: ["home_hero"],
  },
  {
    num: "02",
    title_en: "Author Bilingual Atomic Content & Verify 6 SEO Gates",
    title_zh: "第二步：编写双语原子库（L0–L2）并运行 6 项 SEO 门禁",
    command: "python3 scripts/compile_taxonomy.py --strict",
    guideKeys: ["knowledge_atom"],
  },
  {
    num: "03",
    title_en: "Build Headless Tools & Bind Domain Memory",
    title_zh: "第三步：开发 Headless 计算工具并绑定对话工作台与记忆域",
    command: "PYTHONPATH=backend python3 -m unittest discover -s backend/tests -v",
    guideKeys: ["headless_tool", "workbench_shell"],
  },
  {
    num: "04",
    title_en: "Configure Independent Google OAuth & 6-Tab Admin Portal",
    title_zh: "第四步：配置独立 Google 登录与 6 大 Admin 管理面板",
    command: "APP_ENV=dev ENABLE_DEV_ADMIN_LOGIN=true python3 -m uvicorn app.main:app --host 127.0.0.1 --port 8099",
    guideKeys: [
      "admin_overview",
      "admin_users",
      "admin_content",
      "admin_ai_memory",
      "admin_seo_adsense",
      "admin_system_audit",
    ],
  },
  {
    num: "05",
    title_en: "Run Code Health Audit, Build & Deploy",
    title_zh: "第五步：全量代码健康体检（13px 底线 / 500 行红线）与上线部署",
    command: "python3 scripts/code_health_audit.py && cd web && npx tsc --noEmit && npm run build",
    guideKeys: [],
  },
];

export function StarterRoadmapView() {
  const { locale, t } = useLocale();
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  async function copyCmd(cmd: string) {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCmd(cmd);
      setTimeout(() => setCopiedCmd(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 sm:p-8">
        <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-[13px] font-semibold text-amber-900">
          AirSOTA Site Starter v1.0 · Interactive Builder Playbook
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-stone-900 sm:text-4xl">
          {t("Zero-to-Launch Template Roadmap", "从 0 到 1 站点孵化与 AI 协作开发指南")}
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-stone-700">
          {t(
            "Every section and Admin Tab has step-by-step setup instructions and a one-click AI prompt. Set starter_guide_enabled=false in site.config.json when launching to production.",
            "每个业务板块与 Admin Tab 均内置配置说明与一键 AI Prompt。上线前只需在 site.config.json 将 starter_guide_enabled 设为 false 即可隐藏所有引导卡。"
          )}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/workbench"
            className="rounded-xl bg-amber-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-800"
          >
            {t("Open Workbench", "体验对话工作台")}
          </Link>
          <Link
            href="/admin"
            className="rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-stone-700"
          >
            {t("Open 6-Tab Admin", "打开 Admin 控制台")}
          </Link>
        </div>
      </div>

      <div className="mt-10 space-y-8">
        {ROADMAP_STEPS.map((step) => (
          <section key={step.num} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-700 text-sm font-bold text-white">
                  {step.num}
                </span>
                <h2 className="text-xl font-bold text-stone-900">
                  {locale === "zh" ? step.title_zh : step.title_en}
                </h2>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-950 px-4 py-3 text-stone-100">
              <div className="flex items-center gap-2 overflow-x-auto font-mono text-[13px]">
                <Terminal className="h-4 w-4 shrink-0 text-amber-400" />
                <span>{step.command}</span>
              </div>
              <button
                type="button"
                onClick={() => copyCmd(step.command)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-stone-800 px-3 py-1.5 text-[13px] font-medium text-stone-200 hover:bg-stone-700"
              >
                {copiedCmd === step.command ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedCmd === step.command ? t("Copied", "已复制") : t("Copy", "复制")}</span>
              </button>
            </div>

            {step.guideKeys.length > 0 && (
              <div className="mt-4 space-y-3">
                {step.guideKeys.map((gk) => (
                  <BuilderGuideCard key={gk} sectionKey={gk} theme="light" />
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </main>
  );
}
