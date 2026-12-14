import { apiRequest } from "./client";

export interface CompoundGrowthResult {
  final_nominal_balance: number;
  final_real_balance: number;
  total_contributed: number;
  total_compound_gain: number;
  real_annual_rate_pct: number;
  currency: "USD" | "CNY";
  series: Array<{
    year: number;
    total_contributed: number;
    nominal_balance: number;
    real_balance: number;
  }>;
}

export interface ProposedMemoryWrite {
  domain_key: string;
  fact_key: string;
  value_json: Record<string, unknown>;
  summary_en: string;
  summary_zh: string;
  visibility: "private" | "shared";
}

export interface ToolExecuteResponse {
  tool_slug: string;
  inputs_used: Record<string, unknown>;
  result: CompoundGrowthResult;
  summary_en: string;
  summary_zh: string;
  recommended_atoms: Array<{ slug: string; title_en: string; title_zh: string; url: string }>;
  proposed_memory_writes: ProposedMemoryWrite[];
}

export async function executeToolApi(
  slug: string,
  inputs: Record<string, unknown>,
  workspaceId?: string
): Promise<ToolExecuteResponse> {
  return apiRequest<ToolExecuteResponse>(`/api/public/tools/${encodeURIComponent(slug)}/execute`, {
    method: "POST",
    body: JSON.stringify({
      inputs,
      workspace_id: workspaceId || null,
      use_memory: Boolean(workspaceId && workspaceId !== "guest"),
    }),
  });
}
