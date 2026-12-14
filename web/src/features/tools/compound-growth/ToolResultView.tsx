"use client";

import Link from "next/link";
import { useState } from "react";
import { batchSaveMemoryFacts } from "@/lib/api/memory";
import type { ProposedMemoryWrite } from "@/lib/api/tools";
import type { Locale } from "@/lib/siteConfig";

interface ToolResultViewProps {
  mode: "inline_widget" | "stage_panel" | "full_page";
  locale: Locale;
  result: Record<string, unknown>;
  summaryEn: string;
  summaryZh: string;
  recommendedAtoms?: Array<{ slug: string; title_en: string; title_zh: string; url: string }>;
  proposedMemoryWrites?: ProposedMemoryWrite[];
  workspaceId?: string | null;
  onMemorySaved?: () => void;
}

export function ToolResultView({
  mode,
  locale,
  result,
  summaryEn,
  summaryZh,
  recommendedAtoms = [],
  proposedMemoryWrites = [],
  workspaceId,
  onMemorySaved,
}: ToolResultViewProps) {
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  const symbol = result.currency === "CNY" ? "¥" : "$";
  const nom = Number(result.final_nominal_balance || 0);
  const real = Number(result.final_real_balance || 0);
  const contrib = Number(result.total_contributed || 0);

  async function handleSaveMemory() {
    if (!workspaceId || workspaceId === "guest" || !proposedMemoryWrites.length) return;
    setSaving(true);
    try {
      await batchSaveMemoryFacts(workspaceId, proposedMemoryWrites);
      setSavedMsg(locale === "zh" ? "已保存至家庭财务档案" : "Saved to Domain Memory");
      onMemorySaved?.();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5">
      <p className="text-base font-medium text-stone-800">{locale === "zh" ? summaryZh : summaryEn}</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-amber-50 p-3.5">
          <div className="text-sm text-stone-600">{locale === "zh" ? "名义终值" : "Nominal Balance"}</div>
          <div className="mt-1 text-xl font-bold text-amber-900">
            {symbol}
            {nom.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl bg-stone-50 p-3.5">
          <div className="text-sm text-stone-600">{locale === "zh" ? "扣通胀真实购买力" : "Real Purchasing Power"}</div>
          <div className="mt-1 text-xl font-bold text-stone-900">
            {symbol}
            {real.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl bg-stone-50 p-3.5">
          <div className="text-sm text-stone-600">{locale === "zh" ? "累计投入本金" : "Total Contributed"}</div>
          <div className="mt-1 text-xl font-bold text-stone-900">
            {symbol}
            {contrib.toLocaleString()}
          </div>
        </div>
      </div>

      {proposedMemoryWrites.length > 0 && workspaceId && workspaceId !== "guest" && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/50 px-4 py-3">
          <span className="text-sm text-stone-700">
            {locale === "zh" ? "可将本次测算结果写入域记忆档案" : "Save projection snapshot to Domain Memory"}
          </span>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveMemory}
            className="rounded-lg bg-amber-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-amber-800 disabled:opacity-50"
          >
            {savedMsg || (saving ? "..." : locale === "zh" ? "一键保存到档案" : "Save to Memory")}
          </button>
        </div>
      )}

      {mode !== "inline_widget" && recommendedAtoms.length > 0 && (
        <div className="mt-4 border-t border-stone-100 pt-3.5">
          <div className="text-sm font-semibold text-stone-600">
            {locale === "zh" ? "延伸阅读原子卡" : "Linked Knowledge Atoms"}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {recommendedAtoms.map((a) => (
              <Link
                key={a.slug}
                href={a.url}
                className="rounded-full border border-stone-300 px-3.5 py-1.5 text-sm text-stone-700 hover:bg-stone-100"
              >
                {locale === "zh" ? a.title_zh : a.title_en}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
