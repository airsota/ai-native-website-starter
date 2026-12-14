"use client";

import type { AdminUserJourney } from "../../types";
import { SlideOverDrawer } from "../common/AdminPrimitives";

export function UserJourneyDrawer({
  journey,
  onClose,
}: {
  journey: AdminUserJourney | null;
  onClose: () => void;
}) {
  return (
    <SlideOverDrawer
      open={Boolean(journey)}
      title={journey ? `360° Journey — ${journey.user.email}` : ""}
      onClose={onClose}
    >
      {journey && (
        <div className="space-y-5 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-slate-800 p-4">
              <div className="text-[13px] text-slate-400">Workspaces</div>
              <div className="mt-1 text-2xl font-bold">{journey.workspace_count}</div>
            </div>
            <div className="rounded-lg bg-slate-800 p-4">
              <div className="text-[13px] text-slate-400">Domain Memory Facts</div>
              <div className="mt-1 text-2xl font-bold">{journey.memory_fact_count}</div>
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-base font-semibold text-slate-200">Recent Page Views</h4>
            <div className="space-y-1.5">
              {journey.recent_page_views.map((pv, idx) => (
                <div key={idx} className="flex justify-between rounded bg-slate-800/60 px-3.5 py-2 text-sm">
                  <span className="truncate">{pv.path}</span>
                  <span className="text-slate-400">{pv.dwell_seconds}s</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-base font-semibold text-slate-200">Recent Tool Events</h4>
            <div className="space-y-1.5">
              {journey.recent_tool_events.map((ev, idx) => (
                <div key={idx} className="flex justify-between rounded bg-slate-800/60 px-3.5 py-2 text-sm">
                  <span>{ev.tool_id}</span>
                  <span className="text-amber-400">{ev.event_type}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </SlideOverDrawer>
  );
}
