"use client";

import { useEffect, useState } from "react";
import { BuilderGuideCard } from "@/features/starter-guide/BuilderGuideCard";
import { adminApi } from "@/lib/api/admin";
import type { AdminOverviewStats } from "../../types";
import { StatCard } from "../common/AdminPrimitives";

export function OverviewGrowthTab() {
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [snap, setSnap] = useState<{ available: boolean; domain: string; generated_at?: string; snapshot: Record<string, unknown> | null } | null>(null);
  const [health, setHealth] = useState<{ db_size_kb: number; backup_count: number; latest_backup: string | null } | null>(null);

  useEffect(() => {
    adminApi.getOverview(28).then(setStats).catch(() => {});
    adminApi.getExternalSnapshot().then(setSnap).catch(() => {});
    adminApi.getSystemHealth().then(setHealth).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <BuilderGuideCard sectionKey="admin_overview" theme="dark" />
      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label="28d Page Views" value={stats?.page_views ?? "-"} hint="Excludes admin & @example.com" />
        <StatCard label="Avg Dwell" value={stats ? `${stats.avg_dwell_seconds}s` : "-"} />
        <StatCard label="Tool Executions" value={stats?.tool_executions ?? "-"} />
        <StatCard label="Registered Users" value={stats?.registered_users ?? "-"} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h3 className="text-base font-semibold text-slate-100">GSC / GA4 / AdSense Snapshot</h3>
          <p className="mt-2 text-sm text-slate-300">
            {snap?.available
              ? `Synced ${snap.generated_at || "latest"} for ${snap.domain}`
              : `No external snapshot registered yet for ${snap?.domain || "site"}.`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h3 className="text-base font-semibold text-slate-100">SQLite & Backup Health</h3>
          <div className="mt-2 space-y-1.5 text-sm text-slate-300">
            <div>DB Size: {health?.db_size_kb ?? 0} KB (WAL)</div>
            <div>Local Backups: {health?.backup_count ?? 0} ({health?.latest_backup || "none"})</div>
          </div>
        </div>
      </div>
    </div>
  );
}
