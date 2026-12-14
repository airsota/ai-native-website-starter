"use client";

import Link from "next/link";
import { BuilderGuideCard } from "@/features/starter-guide/BuilderGuideCard";
import type { StagePayload } from "@/lib/api/workbench";
import type { Locale } from "@/lib/siteConfig";
import { ChatComposer } from "./ChatComposer";

export interface WorkbenchMessageItem {
  id: string;
  role: string;
  content: string;
  widgets?: StagePayload[];
}

interface WorkbenchChatPanelProps {
  locale: Locale;
  messages: WorkbenchMessageItem[];
  starters: Array<{ label_en: string; label_zh: string; prompt: string }>;
  loading: boolean;
  onSend: (text: string) => void;
  onOpenStage: (stage: StagePayload) => void;
}

export function WorkbenchChatPanel({
  locale,
  messages,
  starters,
  loading,
  onSend,
  onOpenStage,
}: WorkbenchChatPanelProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        <BuilderGuideCard sectionKey="workbench_shell" theme="light" />
        {messages.length === 0 && (
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <h3 className="text-base font-semibold text-stone-900">
              {locale === "zh" ? "直接用一句话开始" : "Start With One Sentence"}
            </h3>
            <p className="mt-1.5 text-sm text-stone-600">
              {locale === "zh"
                ? "无需填写繁琐表单，对话将自动读取档案记忆并调用对应计算引擎。"
                : "Skip static forms—ask naturally to invoke deterministic tools and domain memory."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {starters.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSend(s.prompt)}
                  className="rounded-full border border-amber-300 bg-amber-50 px-3.5 py-2 text-sm font-medium text-amber-900 hover:bg-amber-100"
                >
                  {locale === "zh" ? s.label_zh : s.label_en}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-base leading-relaxed ${
                m.role === "user"
                  ? "bg-amber-700 text-white"
                  : "border border-stone-200 bg-white text-stone-800"
              }`}
            >
              {m.content}
            </div>
            {m.widgets?.map((w, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onOpenStage(w)}
                className="mt-2 inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-sm font-medium text-amber-900 hover:bg-amber-100"
              >
                <span>📊 {w.tool_slug}</span>
                <Link href={`/tools/${w.tool_slug}`} className="underline" onClick={(e) => e.stopPropagation()}>
                  {locale === "zh" ? "独立页" : "Full page"}
                </Link>
              </button>
            ))}
          </div>
        ))}
      </div>

      <div className="border-t border-stone-200 bg-stone-50/70 p-3">
        <ChatComposer locale={locale} loading={loading} onSend={onSend} />
      </div>
    </div>
  );
}
