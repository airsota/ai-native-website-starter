"use client";

import Link from "next/link";
import { useEffect } from "react";
import type { AtomicEntity } from "@/lib/api/content";
import { trackEvent } from "@/lib/api/telemetry";
import { useLocale } from "@/lib/i18n";
import { SITE_CONFIG } from "@/lib/siteConfig";
import { SponsoredAdUnit } from "@/features/ads/SponsoredAdUnit";
import { BuilderGuideCard } from "@/features/starter-guide/BuilderGuideCard";
import { SafeMarkdown } from "./SafeMarkdown";

export function AtomDetailView({ entity }: { entity: AtomicEntity }) {
  const { locale, setLocale, t } = useLocale();

  useEffect(() => {
    trackEvent({
      event_type: "view_page",
      path: entity.url,
      locale,
      pillar: entity.pillar,
      target_id: entity.slug,
      dwell_seconds: 15,
    });
  }, [entity.slug, entity.url, entity.pillar, locale]);

  const title = locale === "zh" ? entity.title_zh : entity.title_en;
  const quickAnswer = locale === "zh" ? entity.quick_answer_zh : entity.quick_answer_en;
  const body = locale === "zh" ? entity.body_md_zh : entity.body_md_en;

  return (
    <article className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-stone-600">
          <Link href="/" className="hover:underline">
            {t("Home", "首页")}
          </Link>
          <span>/</span>
          <span className="rounded bg-amber-100 px-2.5 py-0.5 text-[13px] font-medium text-amber-900">
            {entity.pillar}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "zh" : "en")}
            className="rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
          >
            {locale === "en" ? "中文" : "EN"}
          </button>
          <Link
            href="/workbench"
            className="rounded-lg bg-amber-700 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-amber-800"
          >
            {t("Open Workbench", "进入对话工作台")}
          </Link>
        </div>
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">{title}</h1>
      <p className="mt-2 text-sm text-stone-500">
        {t("Last verified:", "最近核验:")} {entity.last_verified_at || "2026-12-13"}
      </p>

      <div className="mt-6">
        <BuilderGuideCard sectionKey="knowledge_atom" theme="light" />
      </div>

      {/* Above-the-fold Quick Answer */}
      <section className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/70 p-6">
        <div className="text-[13px] font-semibold uppercase tracking-wide text-amber-900">
          {t("Quick Answer", "核心结论")}
        </div>
        <p className="mt-2 text-lg font-medium leading-relaxed text-stone-900">{quickAnswer}</p>
        {entity.key_metrics.length > 0 && (
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {entity.key_metrics.map((m, idx) => (
              <div key={idx} className="rounded-xl bg-white p-3.5 shadow-xs">
                <div className="text-sm text-stone-500">
                  {locale === "zh" ? m.label_zh : m.label_en}
                </div>
                <div className="mt-1 text-base font-semibold text-stone-900">{m.value}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
        <SafeMarkdown content={body} />
      </div>

      <SponsoredAdUnit slotKey="inArticle" />

      {/* Cross-Linked Relations & Tools */}
      <section className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="text-base font-semibold text-stone-900">
            {t("Related Concepts & Backlinks", "关联原子与反向链接")}
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {[...entity.relations.requires, ...entity.relations.compares_with, ...entity.backlinks]
              .filter((v, i, arr) => arr.indexOf(v) === i)
              .map((relSlug) => (
                <Link
                  key={relSlug}
                  href={`/atoms/${relSlug}`}
                  className="rounded-full border border-stone-300 px-3.5 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  {relSlug}
                </Link>
              ))}
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="text-base font-semibold text-stone-900">
            {t("Interactive Tools", "关联交互工具")}
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {entity.relations.linked_tools.map((toolSlug) => (
              <Link
                key={toolSlug}
                href={`/tools/${toolSlug}`}
                className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-stone-700"
              >
                {toolSlug}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {SITE_CONFIG.compliance.ymyl_enabled && (
        <footer className="mt-8 rounded-xl border border-stone-200 bg-stone-100 p-4 text-sm text-stone-600">
          {locale === "zh" ? SITE_CONFIG.compliance.disclaimer_zh : SITE_CONFIG.compliance.disclaimer_en}
        </footer>
      )}
    </article>
  );
}
