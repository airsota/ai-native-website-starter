"use client";

import { useCallback, useEffect, useState } from "react";
import { BuilderGuideCard } from "@/features/starter-guide/BuilderGuideCard";
import { adminApi } from "@/lib/api/admin";
import type { AdminEntityItem } from "../../types";
import { EntityReviewDrawer } from "../drawers/EntityReviewDrawer";

export function ContentEngineTab() {
  const [entities, setEntities] = useState<AdminEntityItem[]>([]);
  const [orphans, setOrphans] = useState<string[]>([]);
  const [selected, setSelected] = useState<AdminEntityItem | null>(null);

  const loadAll = useCallback(() => {
    adminApi.getEntities().then((r) => setEntities(r.entities)).catch(() => {});
    adminApi.getGraphHealth().then((r) => setOrphans(r.orphan_l0_atoms)).catch(() => {});
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  return (
    <div className="space-y-4">
      <BuilderGuideCard sectionKey="admin_content" theme="dark" />
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-sm">
        <span className="font-semibold text-slate-200">Graph Health:</span>{" "}
        <span className="text-slate-300">
          {orphans.length ? `Orphan L0 atoms: ${orphans.join(", ")}` : "0 orphan L0 atoms"}
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
        <table className="w-full text-left text-[15px] text-slate-200">
          <thead className="border-b border-slate-800 text-[13px] uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3.5">Slug</th>
              <th className="px-4 py-3.5">Type</th>
              <th className="px-4 py-3.5">Pillar</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Action</th>
            </tr>
          </thead>
          <tbody>
            {entities.map((ent) => (
              <tr key={ent.slug} className="border-b border-slate-800/60">
                <td className="px-4 py-3 font-medium text-slate-100">{ent.slug}</td>
                <td className="px-4 py-3">{ent.entity_type}</td>
                <td className="px-4 py-3">{ent.pillar}</td>
                <td className="px-4 py-3">{ent.status}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setSelected(ent)}
                    className="rounded-lg bg-amber-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-600"
                  >
                    Review & Gates
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <EntityReviewDrawer
        entity={selected}
        onClose={() => setSelected(null)}
        onMutated={loadAll}
      />
    </div>
  );
}
