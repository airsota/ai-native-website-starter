"use client";

import type { Locale, WorkbenchModuleConfig } from "@/lib/siteConfig";

interface ModuleActionBarProps {
  modules: WorkbenchModuleConfig[];
  activeModule: string;
  onSelectModule: (key: string) => void;
  locale: Locale;
}

/** Mobile (<768px) horizontal module switcher keeping ChatComposer in the first viewport. */
export function ModuleActionBar({
  modules,
  activeModule,
  onSelectModule,
  locale,
}: ModuleActionBarProps) {
  return (
    <div className="flex gap-2 overflow-x-auto border-b border-stone-200 bg-white px-3 py-2 lg:hidden">
      {modules.map((m) => (
        <button
          key={m.key}
          type="button"
          onClick={() => onSelectModule(m.key)}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium ${
            m.key === activeModule ? "bg-amber-700 text-white" : "bg-stone-100 text-stone-700"
          }`}
        >
          {locale === "zh" ? m.label_zh : m.label_en}
        </button>
      ))}
    </div>
  );
}
