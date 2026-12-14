"use client";

import Link from "next/link";
import { X } from "lucide-react";
import type { Locale } from "@/lib/siteConfig";

interface ToolLauncherModalProps {
  open: boolean;
  onClose: () => void;
  tools: Array<{ slug: string; name_en: string; name_zh: string }>;
  locale: Locale;
}

export function ToolLauncherModal({ open, onClose, tools, locale }: ToolLauncherModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-stone-900/40 pt-20 px-4">
      <div className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h3 className="text-base font-semibold text-stone-900">
            {locale === "zh" ? "工具快速启动器 (⌘K)" : "Tool Launcher (⌘K)"}
          </h3>
          <button type="button" onClick={onClose} className="rounded p-1.5 hover:bg-stone-100">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-3 space-y-2">
          {tools.map((t) => (
            <Link
              key={t.slug}
              href={`/tools/${t.slug}`}
              onClick={onClose}
              className="flex items-center justify-between rounded-xl border border-stone-200 px-4 py-3 text-[15px] font-medium text-stone-800 hover:border-amber-500 hover:bg-amber-50/40"
            >
              <span>{locale === "zh" ? t.name_zh : t.name_en}</span>
              <span className="text-sm text-stone-500">/{t.slug} →</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
