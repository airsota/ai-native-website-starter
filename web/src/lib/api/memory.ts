import { apiRequest } from "./client";
import type { ProposedMemoryWrite } from "./tools";

export interface DomainOverviewItem {
  key: string;
  label_en: string;
  label_zh: string;
  default_visibility: "private" | "shared";
  stale_days: number;
  fact_count: number;
  last_updated_at: string | null;
  is_empty: boolean;
  is_stale: boolean;
}

export function fetchMemoryOverview(workspaceId: string) {
  return apiRequest<{ workspace_id: string; domains: DomainOverviewItem[] }>(
    `/api/memory/overview?workspace_id=${encodeURIComponent(workspaceId)}`
  );
}

export function batchSaveMemoryFacts(workspaceId: string, facts: ProposedMemoryWrite[]) {
  return apiRequest<{ saved_count: number }>("/api/memory/facts/batch", {
    method: "POST",
    body: JSON.stringify({
      workspace_id: workspaceId,
      facts: facts.map((f) => ({
        ...f,
        source_type: "tool_run",
        source_ref: "workbench_stage",
      })),
    }),
  });
}
