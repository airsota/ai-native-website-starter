"use client";

import Link from "next/link";
import { MemoryOverviewPanel, type MemoryDomainSummary } from "@/features/domain-memory/MemoryOverviewPanel";
import type { Locale, WorkbenchModuleConfig } from "@/lib/siteConfig";

interface WorkbenchSidebarProps {
  modules: WorkbenchModuleConfig[];
  activeModule: string;
  onSelectModule: (key: string) => void;
  domains: MemoryDomainSummary[];
  locale: Locale;
  onPromptDomain: (prompt: string) => void;
}

export function WorkbenchSidebar({
  modules,
  activeModule,
  onSelectModule,
  domains,
  locale,
  onPromptDomain,
}: WorkbenchSidebarProps) {
  return (
    <aside className="hidden w-72 shrink-0 flex-col justify-between border-r border-stone-200 bg-stone-50/70 p-4 lg:flex">
      <div className="space-y-6">
        <div>
          <div className="mb-2.5 text-[13px] font-semibold uppercase tracking-wider text-stone-500">
            {locale === "zh" ? "业务模块" : "Modules"}
          </div>
          <nav className="space-y-1.5">
            {modules.map((mod) => {
              const active = mod.key === activeModule;
              return (
                <div key={mod.key} className="flex items-center justify-between gap-1">
                  <button
                    type="button"
                    onClick={() => onSelectModule(mod.key)}
                    className={`flex-1 rounded-xl px-3.5 py-2.5 text-left text-[15px] font-medium transition ${
                      active
                        ? "bg-amber-700 text-white"
                        : "text-stone-700 hover:bg-stone-200/70"
                    }`}
                  >
                    {locale === "zh" ? mod.label_zh : mod.label_en}
                  </button>
                  <Link
                    href={mod.detail_href}
                    className="rounded-lg px-2.5 py-1.5 text-sm text-stone-500 hover:bg-stone-200"
                    title={locale === "zh" ? "查看详情页" : "Open detail page"}
                  >
                    ↗
                  </Link>
                </div>
              );
            })}
          </nav>
        </div>

        <MemoryOverviewPanel
          domains={domains}
          locale={locale}
          onPromptDomain={onPromptDomain}
        />
      </div>

      <Link
        href="/"
        className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-center text-sm font-medium text-stone-700 hover:bg-stone-100"
      >
        {locale === "zh" ? "返回公开知识库" : "Back to Public Hub"}
      </Link>
    </aside>
  );
}
