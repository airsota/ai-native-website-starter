"use client";

import type { Locale } from "@/lib/siteConfig";

export interface MemoryDomainSummary {
  key: string;
  label_en: string;
  label_zh: string;
  fact_count: number;
  is_empty: boolean;
  is_stale: boolean;
}

export function MemoryOverviewPanel({
  domains,
  locale,
  onPromptDomain,
}: {
  domains: MemoryDomainSummary[];
  locale: Locale;
  onPromptDomain: (prompt: string) => void;
}) {
  return (
    <div className="space-y-2.5">
      <div className="text-[13px] font-semibold uppercase tracking-wider text-stone-500">
        {locale === "zh" ? "结构化域记忆" : "Domain Memory"}
      </div>
      {domains.map((d) => (
        <button
          key={d.key}
          type="button"
          onClick={() =>
            onPromptDomain(
              locale === "zh"
                ? `帮我补充或更新「${d.label_zh}」档案`
                : `Help me populate ${d.label_en}`
            )
          }
          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
            d.is_empty
              ? "border-dashed border-stone-300 bg-stone-50 text-stone-600 hover:border-amber-400"
              : "border-stone-200 bg-white text-stone-800 hover:border-amber-500"
          }`}
        >
          <span className="truncate font-medium">{locale === "zh" ? d.label_zh : d.label_en}</span>
          <span className="ml-2 shrink-0 rounded-full bg-stone-100 px-2.5 py-0.5 text-[13px]">
            {d.is_empty ? (locale === "zh" ? "待补充" : "Empty") : d.fact_count}
          </span>
        </button>
      ))}
    </div>
  );
}
