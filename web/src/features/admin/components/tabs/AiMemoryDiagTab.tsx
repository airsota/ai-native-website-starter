"use client";

import { useEffect, useState } from "react";
import { BuilderGuideCard } from "@/features/starter-guide/BuilderGuideCard";
import { adminApi } from "@/lib/api/admin";
import type { AdminMemoryCoverage } from "../../types";
import { StatCard } from "../common/AdminPrimitives";

export function AiMemoryDiagTab() {
  const [funnel, setFunnel] = useState<Record<string, number>>({});
  const [tools, setTools] = useState<Array<{ tool_id: string; runs: number; avg_duration_ms: number }>>([]);
  const [coverage, setCoverage] = useState<AdminMemoryCoverage | null>(null);

  useEffect(() => {
    adminApi.getAssistantFunnel(14).then((r) => setFunnel(r.funnel)).catch(() => {});
    adminApi.getWorkbenchToolsStats(14).then((r) => setTools(r.tools)).catch(() => {});
    adminApi.getMemoryCoverage().then(setCoverage).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <BuilderGuideCard sectionKey="admin_ai_memory" theme="dark" />
      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-300">
          Public Assistant Router Funnel (14d)
        </h3>
        <div className="grid gap-3 sm:grid-cols-5">
          {Object.entries(funnel).map(([stage, count]) => (
            <StatCard key={stage} label={stage} value={count} />
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 text-[15px]">
          <h3 className="mb-3 text-base font-semibold text-slate-100">Workbench Headless Tool Usage</h3>
          <div className="space-y-2">
            {tools.map((t) => (
              <div key={t.tool_id} className="flex justify-between rounded bg-slate-800/70 px-3.5 py-2.5">
                <span>{t.tool_id}</span>
                <span>{t.runs} runs ({t.avg_duration_ms}ms)</span>
              </div>
            ))}
            {tools.length === 0 && <div className="text-sm text-slate-400">No tool executions recorded yet.</div>}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 text-[15px]">
          <h3 className="mb-3 text-base font-semibold text-slate-100">
            Domain Memory Coverage ({coverage?.total_workspaces ?? 0} Workspaces)
          </h3>
          <div className="space-y-2">
            {coverage?.domains.map((d) => (
              <div key={d.domain_key} className="flex justify-between rounded bg-slate-800/70 px-3.5 py-2.5">
                <span>{d.label_en}</span>
                <span className="font-semibold text-amber-400">{d.fill_rate_pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
