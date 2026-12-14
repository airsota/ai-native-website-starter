"use client";

import { useState } from "react";
import { BookOpen, Check, ChevronDown, ChevronUp, Copy, Sparkles } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { SITE_CONFIG } from "@/lib/siteConfig";
import { ADMIN_GUIDE_SPECS } from "./adminGuides";
import { PUBLIC_GUIDE_SPECS } from "./publicGuides";
import type { GuideSectionKey, GuideSectionSpec } from "./types";

const ALL_GUIDES: Record<GuideSectionKey, GuideSectionSpec> = {
  ...PUBLIC_GUIDE_SPECS,
  ...ADMIN_GUIDE_SPECS,
};

interface BuilderGuideCardProps {
  sectionKey: GuideSectionKey;
  theme?: "light" | "dark";
  defaultOpen?: boolean;
}

export function BuilderGuideCard({
  sectionKey,
  theme = "light",
  defaultOpen = false,
}: BuilderGuideCardProps) {
  const { locale, t } = useLocale();
  const [open, setOpen] = useState(defaultOpen);
  const [copied, setCopied] = useState(false);

  if (!SITE_CONFIG.starter_guide_enabled) {
    return null;
  }

  const spec = ALL_GUIDES[sectionKey];
  if (!spec) return null;

  const isDark = theme === "dark";
  const boxCls = isDark
    ? "border-amber-500/40 bg-slate-900/90 text-slate-100"
    : "border-amber-300/80 bg-amber-50/70 text-stone-900";
  const subTextCls = isDark ? "text-slate-300" : "text-stone-700";
  const chipCls = isDark
    ? "border-slate-700 bg-slate-800 text-amber-300"
    : "border-amber-200 bg-white text-amber-900";
  const promptBoxCls = isDark
    ? "border-slate-700 bg-slate-950 text-slate-200"
    : "border-stone-200 bg-white text-stone-800";

  async function handleCopyPrompt() {
    try {
      await navigator.clipboard.writeText(spec.ai_prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  const steps = locale === "zh" ? spec.steps_zh : spec.steps_en;

  return (
    <div className={`rounded-2xl border p-4 transition ${boxCls}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="flex flex-1 items-center gap-2.5 text-left"
        >
          <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[13px] font-semibold ${chipCls}`}>
            <BookOpen className="h-3.5 w-3.5" />
            {locale === "zh" ? spec.badge_zh : spec.badge_en}
          </span>
          <span className="text-[15px] font-semibold">
            {locale === "zh" ? spec.title_zh : spec.title_en}
          </span>
          {open ? <ChevronUp className="h-4 w-4 shrink-0" /> : <ChevronDown className="h-4 w-4 shrink-0" />}
        </button>

        <button
          type="button"
          onClick={handleCopyPrompt}
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-amber-600"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span>{copied ? t("Copied!", "已复制 ✓") : t("Copy AI Prompt", "复制 AI 开发指令")}</span>
        </button>
      </div>

      {open && (
        <div className="mt-4 space-y-4 border-t border-amber-500/20 pt-4">
          <p className={`text-[15px] leading-relaxed ${subTextCls}`}>
            {locale === "zh" ? spec.summary_zh : spec.summary_en}
          </p>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <div className={`text-[13px] font-semibold uppercase tracking-wider ${subTextCls}`}>
                {t("Setup & Customization Steps", "修改与配置步骤")}
              </div>
              <ol className={`mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed ${subTextCls}`}>
                {steps.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ol>
            </div>

            <div className="space-y-3">
              <div>
                <div className={`text-[13px] font-semibold uppercase tracking-wider ${subTextCls}`}>
                  {t("Files to Edit", "核心源码路径")}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {spec.files.map((f) => (
                    <code
                      key={f}
                      className={`rounded border px-2 py-1 text-[13px] ${promptBoxCls}`}
                    >
                      {f}
                    </code>
                  ))}
                </div>
              </div>

              {spec.env_keys && spec.env_keys.length > 0 && (
                <div>
                  <div className={`text-[13px] font-semibold uppercase tracking-wider ${subTextCls}`}>
                    {t("Required .env Keys", "对应环境变量")}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {spec.env_keys.map((k) => (
                      <code key={k} className={`rounded border px-2 py-0.5 text-[13px] ${chipCls}`}>
                        {k}
                      </code>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className={`rounded-xl border p-3.5 ${promptBoxCls}`}>
            <div className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-amber-600">
              <Sparkles className="h-4 w-4" />
              <span>{t("Ready-to-Paste AI Coding Prompt", "可直接发给 Claude / Cursor / Antigravity 的 Prompt")}</span>
            </div>
            <p className="font-mono text-[13px] leading-relaxed">{spec.ai_prompt}</p>
          </div>
        </div>
      )}
    </div>
  );
}
