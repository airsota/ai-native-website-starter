"use client";

import { useCallback, useEffect, useState } from "react";
import { BuilderGuideCard } from "@/features/starter-guide/BuilderGuideCard";
import { adminApi } from "@/lib/api/admin";
import type { AdminAuditLogItem, AdminFeatureFlag } from "../../types";

export function SystemAuditTab() {
  const [flags, setFlags] = useState<AdminFeatureFlag[]>([]);
  const [logs, setLogs] = useState<AdminAuditLogItem[]>([]);

  const load = useCallback(() => {
    adminApi.getFeatureFlags().then((r) => setFlags(r.flags)).catch(() => {});
    adminApi.getAuditLogs(30).then((r) => setLogs(r.logs)).catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <BuilderGuideCard sectionKey="admin_system_audit" theme="dark" />
      <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <h3 className="mb-3 text-base font-semibold text-slate-100">Runtime Feature Flags</h3>
        <div className="space-y-2.5 text-sm">
          {flags.map((f) => (
            <div key={f.flag_key} className="flex items-center justify-between rounded bg-slate-800/70 px-3.5 py-2.5">
              <div>
                <div className="font-semibold text-slate-100">{f.flag_key}</div>
                <div className="text-[13px] text-slate-400">{f.description}</div>
              </div>
              <button
                type="button"
                onClick={() => adminApi.updateFeatureFlag(f.flag_key, !f.enabled).then(load)}
                className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold ${
                  f.enabled ? "bg-emerald-600 text-white" : "bg-slate-700 text-slate-300"
                }`}
              >
                {f.enabled ? "ON" : "OFF"}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <h3 className="mb-3 text-base font-semibold text-slate-100">Immutable Admin Audit Logs</h3>
        <div className="space-y-2 text-sm">
          {logs.map((l) => (
            <div key={l.id} className="rounded bg-slate-800/70 px-3.5 py-2.5">
              <div className="flex justify-between font-medium text-slate-200">
                <span>{l.action} → {l.target_id}</span>
                <span className="text-[13px] text-slate-400">{l.admin_email}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
    </div>
  );
}
