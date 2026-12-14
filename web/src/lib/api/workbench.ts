import { apiRequest } from "./client";
import type { ProposedMemoryWrite } from "./tools";

export interface UniversalWidgetSpec {
  id: string;
  widget_type: string;
  badge_en: string;
  badge_zh: string;
  title_en: string;
  title_zh: string;
  reason_en: string;
  reason_zh: string;
  cta_label_en: string;
  cta_label_zh: string;
  click_through_url: string;
  payload: Record<string, unknown>;
}

export interface PublicAssistantResponse {
  answer_en: string;
  answer_zh: string;
  widgets: UniversalWidgetSpec[];
  follow_ups: Array<{ label_en: string; label_zh: string; prompt_en: string; prompt_zh: string }>;
  citations: Array<{ id: string; title_en: string; title_zh: string; path: string }>;
}

export interface StagePayload {
  tool_slug: string;
  mode: "inline_widget" | "stage_panel";
  inputs_used: Record<string, unknown>;
  result: Record<string, unknown>;
  summary_en: string;
  summary_zh: string;
  recommended_atoms: Array<{ slug: string; title_en: string; title_zh: string; url: string }>;
  proposed_memory_writes: ProposedMemoryWrite[];
}

export interface WorkbenchBootstrapResponse {
  workspace_id: string;
  module: string;
  messages: Array<{ id: string; role: string; content: string; widgets: StagePayload[]; created_at: string }>;
  tools: Array<{ slug: string; name_en: string; name_zh: string }>;
  memory_overview: Array<{
    key: string;
    label_en: string;
    label_zh: string;
    fact_count: number;
    is_empty: boolean;
    is_stale: boolean;
  }>;
  starters: Array<{ label_en: string; label_zh: string; prompt: string }>;
}

export interface WorkbenchTurnResponse {
  thread_id: string;
  message_id: string;
  answer_en: string;
  answer_zh: string;
  stage_payload: StagePayload | null;
  citations: Array<{ id: string; title_en: string; title_zh: string; path: string }>;
  memory_domains_used: string[];
}

export function postPublicAssistantTurn(
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  locale: "en" | "zh"
) {
  return apiRequest<PublicAssistantResponse>("/api/public/assistant/turn", {
    method: "POST",
    body: JSON.stringify({ messages, locale }),
  });
}

export function fetchWorkbenchBootstrap(workspaceId: string, moduleKey: string) {
  return apiRequest<WorkbenchBootstrapResponse>(
    `/api/workbench/chat/bootstrap?workspace_id=${encodeURIComponent(workspaceId)}&module=${encodeURIComponent(moduleKey)}`
  );
}

export function postWorkbenchTurn(payload: {
  workspace_id: string;
  module: string;
  message: string;
  locale: "en" | "zh";
  tool_inputs_override?: Record<string, unknown>;
}) {
  return apiRequest<WorkbenchTurnResponse>("/api/workbench/chat/turn", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
