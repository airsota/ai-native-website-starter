export type AdminTabKey =
  | "overview"
  | "users"
  | "content"
  | "ai_memory"
  | "seo_adsense"
  | "system_audit";

export interface AdminTabConfig {
  key: AdminTabKey;
  label: string;
  group: "Growth" | "Operations" | "System";
}

export interface AdminOverviewStats {
  days: number;
  page_views: number;
  avg_dwell_seconds: number;
  tool_executions: number;
  registered_users: number;
}

export interface AdminUserItem {
  id: string;
  email: string;
  display_name: string;
  role: "user" | "editor" | "admin";
  is_banned: boolean;
  is_test_account: boolean;
  last_login_at: string;
}

export interface AdminUserJourney {
  user: { id: string; email: string; display_name: string; role: string };
  workspace_count: number;
  memory_fact_count: number;
  recent_page_views: Array<{ path: string; dwell_seconds: number; at: string }>;
  recent_tool_events: Array<{ tool_id: string; event_type: string; at: string }>;
}

export interface AdminEntityItem {
  slug: string;
  entity_type: string;
  pillar: string;
  status: string;
  title_en: string;
  title_zh: string;
  quick_answer_en: string;
  quick_answer_zh: string;
  backlinks?: string[];
  url: string;
}

export interface AdminMemoryCoverage {
  total_workspaces: number;
  domains: Array<{
    domain_key: string;
    label_en: string;
    label_zh: string;
    filled_workspaces: number;
    total_workspaces: number;
    fill_rate_pct: number;
  }>;
}

export interface AdminFeatureFlag {
  flag_key: string;
  enabled: boolean;
  description: string;
  updated_by: string;
  updated_at: string;
}

export interface AdminAuditLogItem {
  id: string;
  admin_email: string;
  action: string;
  target_type: string;
  target_id: string;
  diff: Record<string, unknown>;
  created_at: string;
}
