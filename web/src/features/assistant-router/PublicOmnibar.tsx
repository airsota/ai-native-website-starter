"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Search, Send } from "lucide-react";
import { postPublicAssistantTurn, type PublicAssistantResponse } from "@/lib/api/workbench";
import { trackEvent } from "@/lib/api/telemetry";
import { useLocale } from "@/lib/i18n";
import { WidgetRegistry } from "./WidgetRegistry";

interface SlimIndexItem {
  slug: string;
  entity_type: string;
  pillar: string;
  title_en: string;
  title_zh: string;
  quick_answer_en: string;
  quick_answer_zh: string;
  url: string;
}

export function PublicOmnibar() {
  const { locale, t } = useLocale();
  const [query, setQuery] = useState("");
  const [indexItems, setIndexItems] = useState<SlimIndexItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [assistantResp, setAssistantResp] = useState<PublicAssistantResponse | null>(null);

  useEffect(() => {
    // Load lightweight slim search index on demand (never bundled via static JSON import)
    fetch("/data/search-index-slim.json")
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => setIndexItems(Array.isArray(rows) ? rows : []))
      .catch(() => {});
  }, []);

  const localMatches = query.trim()
    ? indexItems
        .filter((item) =>
          `${item.slug} ${item.title_en} ${item.title_zh}`.toLowerCase().includes(query.trim().toLowerCase())
        )
        .slice(0, 4)
    : [];

  async function handleAsk(promptText?: string) {
    const q = (promptText ?? query).trim();
    if (!q) return;
    setLoading(true);
    trackEvent({ event_type: "route_turn", locale, target_id: q.slice(0, 40) });
    try {
      const resp = await postPublicAssistantTurn([{ role: "user", content: q }], locale);
      setAssistantResp(resp);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAsk();
        }}
        className="flex items-center gap-2"
      >
        <Search className="h-5 w-5 shrink-0 text-stone-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t(
            "Ask a question or search atoms (e.g. compound interest, emergency fund)...",
            "输入问题或搜索原子知识（如：复利效应、应急备用金、定投）..."
          )}
          className="w-full bg-transparent text-base text-stone-900 placeholder:text-stone-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-amber-700 px-4 text-sm font-medium text-white hover:bg-amber-800 disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>

      {localMatches.length > 0 && !assistantResp && (
        <div className="mt-3 flex flex-wrap gap-2 border-t border-stone-100 pt-3">
          {localMatches.map((m) => (
            <Link
              key={m.slug}
              href={m.url}
              className="rounded-full bg-stone-100 px-3.5 py-1.5 text-sm font-medium text-stone-700 hover:bg-amber-100"
            >
              {locale === "zh" ? m.title_zh : m.title_en}
            </Link>
          ))}
        </div>
      )}

      {assistantResp && (
        <div className="mt-4 border-t border-stone-100 pt-4">
          <p className="text-base leading-relaxed text-stone-800">
            {locale === "zh" ? assistantResp.answer_zh : assistantResp.answer_en}
          </p>
          <WidgetRegistry widgets={assistantResp.widgets} locale={locale} />
          <div className="mt-3 flex flex-wrap gap-2">
            {assistantResp.follow_ups.map((fu, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleAsk(locale === "zh" ? fu.prompt_zh : fu.prompt_en)}
                className="rounded-full border border-stone-300 px-3.5 py-1.5 text-sm text-stone-700 hover:bg-stone-100"
              >
                {locale === "zh" ? fu.label_zh : fu.label_en}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
