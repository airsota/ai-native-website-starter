"use client";

import { ADMIN_TAB_REGISTRY } from "../config";
import type { AdminTabKey } from "../types";

export function AdminSidebar({
  activeTab,
  onSelect,
}: {
  activeTab: AdminTabKey;
  onSelect: (tab: AdminTabKey) => void;
}) {
  return (
    <aside className="w-68 shrink-0 border-r border-slate-800 bg-slate-900/95 p-4 text-slate-200">
      <div className="space-y-1.5">
        {ADMIN_TAB_REGISTRY.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => onSelect(tab.key)}
            className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-[15px] font-medium transition ${
              activeTab === tab.key
                ? "bg-amber-600 text-white"
                : "text-slate-200 hover:bg-slate-800"
            }`}
          >
            <span>{tab.label}</span>
            <span className="text-[13px] opacity-70">{tab.group}</span>
          </button>
        ))}
      </div>
    </aside>
  );
}
