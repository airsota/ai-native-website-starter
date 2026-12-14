"use client";

import { useCallback, useEffect, useState } from "react";
import { BuilderGuideCard } from "@/features/starter-guide/BuilderGuideCard";
import { adminApi } from "@/lib/api/admin";
import type { AdminUserItem, AdminUserJourney } from "../../types";
import { UserJourneyDrawer } from "../drawers/UserJourneyDrawer";

export function UsersGovernanceTab() {
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [query, setQuery] = useState("");
  const [hideTest, setHideTest] = useState(true);
  const [journey, setJourney] = useState<AdminUserJourney | null>(null);

  const loadUsers = useCallback(() => {
    adminApi.getUsers(query, hideTest).then((res) => setUsers(res.users)).catch(() => {});
  }, [query, hideTest]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  return (
    <div className="space-y-4">
      <BuilderGuideCard sectionKey="admin_users" theme="dark" />
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search email or display name..."
          className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-slate-100"
        />
        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={hideTest}
            onChange={(e) => setHideTest(e.target.checked)}
          />
          Hide @example.com test accounts
        </label>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
        <table className="w-full text-left text-[15px] text-slate-200">
          <thead className="border-b border-slate-800 text-[13px] uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3.5">Email</th>
              <th className="px-4 py-3.5">Role</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-slate-800/60">
                <td className="px-4 py-3 font-medium text-slate-100">{u.email}</td>
                <td className="px-4 py-3">{u.role}</td>
                <td className="px-4 py-3">{u.is_banned ? "Banned" : "Active"}</td>
                <td className="flex gap-2 px-4 py-3 text-sm">
                  <button
                    type="button"
                    onClick={() => adminApi.getUserJourney(u.id).then(setJourney)}
                    className="rounded-lg bg-slate-800 px-3 py-1.5 hover:bg-slate-700"
                  >
                    360° Journey
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      adminApi.updateUserBan(u.id, !u.is_banned).then(loadUsers)
                    }
                    className="rounded-lg bg-rose-900/70 px-3 py-1.5 text-rose-100 hover:bg-rose-800"
                  >
                    {u.is_banned ? "Unban" : "Ban"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <UserJourneyDrawer journey={journey} onClose={() => setJourney(null)} />
    </div>
  );
}
