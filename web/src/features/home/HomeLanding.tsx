"use client";

import Link from "next/link";
import { ArrowRight, Calculator, Database, Layers, MessageSquare } from "lucide-react";
import { PublicOmnibar } from "@/features/assistant-router/PublicOmnibar";
import { BuilderGuideCard } from "@/features/starter-guide/BuilderGuideCard";
import { useLocale } from "@/lib/i18n";
import { SITE_CONFIG } from "@/lib/siteConfig";

export interface HomeEntityCard {
  slug: string;
  entity_type: string;
  pillar: string;
  title_en: string;
  title_zh: string;
  quick_answer_en: string;
  quick_answer_zh: string;
  url: string;
}

export function HomeLanding({ entities }: { entities: HomeEntityCard[] }) {
  const { locale, t } = useLocale();

  const pillars = [
    {
      icon: Layers,
      title: t("Atomic Knowledge Graph (L0–L2)", "跨市场原子知识图谱"),
      desc: t(
        "Cross-linked bilingual atoms with verified citations, zero orphan pages, and instant quick answers.",
        "每个概念独立成原子卡片并自动构建反向关联，首屏结论前置、权威溯源与双语完全对齐。"
      ),
    },
    {
      icon: Calculator,
      title: t("Headless Deterministic Tools", "确定性交互工具引擎"),
      desc: t(
        "Shared calculation engines power both standalone SEO tool pages and in-chat workbench stages.",
        "计算公式与表单彻底解耦，既能作为独立 SEO 工具页访问，也能在对话中被精准调用出图。"
      ),
    },
    {
      icon: Database,
      title: t("Structured Domain Memory", "结构化域记忆底座"),
      desc: t(
        "Automatically prefill tool projections from household memory and save verified snapshots with provenance.",
        "按财务维度沉淀结构化家庭档案，工具测算自动预填参数并支持一键溯源写回。"
      ),
    },
  ];

  return (
    <main>
      {/* Hero + Omnibar Section */}
      <section className="border-b border-stone-200 bg-gradient-to-b from-amber-50/70 via-[#faf8f5] to-[#faf8f5]">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100/70 px-3.5 py-1 text-sm font-semibold text-amber-900">
              AI-Native Bilingual Site Starter v1.0
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-stone-900 sm:text-5xl">
              {locale === "zh" ? SITE_CONFIG.brand.name_zh : SITE_CONFIG.brand.name_en}
            </h1>
            <p className="mt-3 text-lg text-stone-600 sm:text-xl">
              {locale === "zh" ? SITE_CONFIG.brand.tagline_zh : SITE_CONFIG.brand.tagline_en}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/workbench"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-700 px-5 py-3 text-[15px] font-semibold text-white shadow-xs hover:bg-amber-800"
              >
                <MessageSquare className="h-4 w-4" />
                {t("Try Conversational Workbench", "体验对话工作台")}
              </Link>
              <Link
                href="/tools/compound-growth"
                className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 text-[15px] font-semibold text-stone-800 hover:bg-stone-50"
              >
                <Calculator className="h-4 w-4" />
                {t("Open Growth Simulator", "打开复利模拟器")}
              </Link>
            </div>
          </div>

          <div className="mx-auto mt-10 max-w-4xl space-y-4">
            <PublicOmnibar />
            <BuilderGuideCard sectionKey="home_hero" theme="light" />
          </div>
        </div>
      </section>

      {/* 3-Pillar Architecture Strip */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-5 md:grid-cols-3">
          {pillars.map((p, idx) => {
            const Icon = p.icon;
            return (
              <div key={idx} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
                <div className="inline-flex rounded-xl bg-amber-100 p-2.5 text-amber-900">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-stone-900">{p.title}</h2>
                <p className="mt-2 text-[15px] leading-relaxed text-stone-600">{p.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Tool Spotlight */}
      <section className="mx-auto max-w-6xl px-4 pb-10">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-6 sm:flex-row sm:items-center">
          <div>
            <span className="text-[13px] font-semibold uppercase tracking-wider text-amber-900">
              {t("Featured Headless Tool", "核心交互工具")}
            </span>
            <h2 className="mt-1 text-2xl font-bold text-stone-900">
              {t("Compound Growth & Real Return Simulator", "复利增长与实际购买力模拟器")}
            </h2>
            <p className="mt-1.5 text-base text-stone-600">
              {t(
                "Compare USD/CNY nominal wealth vs inflation-adjusted purchasing power, or invoke directly inside the workbench.",
                "支持美元/人民币双币种、扣通胀购买力折现，并可在对话工作台中读取档案自动预填。"
              )}
            </p>
          </div>
          <Link
            href="/tools/compound-growth"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-stone-900 px-5 py-3 text-[15px] font-semibold text-white hover:bg-stone-700"
          >
            {t("Run Simulator", "立即测算")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Verified Knowledge Hub Grid */}
      <section id="knowledge-hub" className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-stone-900">
            {t("Verified Knowledge Atoms & Scenarios", "已核验原子知识与实战路线")}
          </h2>
          <span className="text-sm text-stone-500">{entities.length} {t("entries", "篇内容")}</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {entities.map((ent) => (
            <Link
              key={ent.slug}
              href={ent.url}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 transition hover:border-amber-400"
            >
              <div>
                <span className="inline-block rounded bg-amber-100 px-2.5 py-0.5 text-[13px] font-semibold uppercase text-amber-900">
                  {ent.pillar} · {ent.entity_type}
                </span>
                <h3 className="mt-3 text-lg font-bold text-stone-900">
                  {locale === "zh" ? ent.title_zh : ent.title_en}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-stone-600">
                  {locale === "zh" ? ent.quick_answer_zh : ent.quick_answer_en}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-amber-800">
                {t("Read full guide", "查看完整解析")} →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
