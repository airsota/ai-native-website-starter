"use client";

import { Send } from "lucide-react";
import { useState } from "react";
import type { Locale } from "@/lib/siteConfig";

interface ChatComposerProps {
  locale: Locale;
  loading: boolean;
  onSend: (text: string) => void;
  placeholderEn?: string;
  placeholderZh?: string;
}

/** Single unified ChatComposer across all workbench modules (16px input prevents iOS zoom, 44x44 send). */
export function ChatComposer({
  locale,
  loading,
  onSend,
  placeholderEn = "Ask or run a tool (try: Simulate 15 years at 8%, or /memory)...",
  placeholderZh = "输入问题或调用工具（例如：按 8% 年化测算 15 年复利，或 /memory）...",
}: ChatComposerProps) {
  const [text, setText] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const clean = text.trim();
    if (!clean || loading) return;
    setText("");
    onSend(clean);
  }

  return (
    <form
      onSubmit={submit}
      className="flex items-center gap-2 rounded-2xl border-2 border-amber-400/80 bg-white px-3 py-1.5 shadow-xs"
    >
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={locale === "zh" ? placeholderZh : placeholderEn}
        className="w-full bg-transparent text-base text-stone-900 placeholder:text-stone-400 focus:outline-none"
      />
      <button
        type="submit"
        disabled={loading}
        aria-label="Send message"
        className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl bg-amber-700 text-white hover:bg-amber-800 disabled:opacity-50"
      >
        <Send className="h-4 w-4" />
      </button>
    </form>
  );
}
