import { apiRequest } from "./client";
import type {
  AdminAuditLogItem,
  AdminEntityItem,
  AdminFeatureFlag,
  AdminMemoryCoverage,
  AdminOverviewStats,
  AdminUserItem,
  AdminUserJourney,
} from "@/features/admin/types";

export const adminApi = {
  getOverview: (days = 28) => apiRequest<AdminOverviewStats>(`/api/admin/overview?days=${days}`),
  getExternalSnapshot: () =>
    apiRequest<{ available: boolean; domain: string; generated_at?: string; snapshot: Record<string, unknown> | null }>(
      "/api/admin/external-snapshot"
    ),
  getSystemHealth: () =>
    apiRequest<{ site_id: string; domain: string; db_size_kb: number; backup_count: number; latest_backup: string | null }>(
      "/api/admin/system-health"
    ),
  getUsers: (q = "", hideTest = true) =>
    apiRequest<{ users: AdminUserItem[] }>(
      `/api/admin/users?q=${encodeURIComponent(q)}&hide_test=${hideTest}`
    ),
  getUserJourney: (userId: string) =>
    apiRequest<AdminUserJourney>(`/api/admin/users/${encodeURIComponent(userId)}/journey`),
  updateUserRole: (userId: string, role: string) =>
    apiRequest(`/api/admin/users/${encodeURIComponent(userId)}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }),
  updateUserBan: (userId: string, is_banned: boolean) =>
    apiRequest(`/api/admin/users/${encodeURIComponent(userId)}/ban`, {
      method: "PATCH",
      body: JSON.stringify({ is_banned }),
    }),
  getEntities: () => apiRequest<{ entities: AdminEntityItem[] }>("/api/admin/entities"),
  validateEntity: (slug: string) =>
    apiRequest<{ slug: string; passed: boolean; errors: string[] }>(
      `/api/admin/entities/${encodeURIComponent(slug)}/validate`,
      { method: "POST" }
    ),
  publishEntity: (slug: string) =>
    apiRequest(`/api/admin/entities/${encodeURIComponent(slug)}/publish`, { method: "POST" }),
  rollbackEntity: (slug: string) =>
    apiRequest(`/api/admin/entities/${encodeURIComponent(slug)}/rollback`, { method: "POST" }),
  getGraphHealth: () =>
    apiRequest<{ published_count: number; orphan_l0_atoms: string[] }>("/api/admin/graph/health"),
  getAssistantFunnel: (days = 14) =>
    apiRequest<{ funnel: Record<string, number> }>(`/api/admin/ai/assistant-funnel?days=${days}`),
  getWorkbenchToolsStats: (days = 14) =>
    apiRequest<{ tools: Array<{ tool_id: string; runs: number; avg_duration_ms: number }> }>(
      `/api/admin/ai/workbench-tools?days=${days}`
    ),
  getMemoryCoverage: () => apiRequest<AdminMemoryCoverage>("/api/admin/ai/memory-coverage"),
  getSeoHealth: () =>
    apiRequest<{ published_entities: number; locales: string[]; estimated_sitemap_urls: number }>(
      "/api/admin/seo/health"
    ),
  pushIndexNow: (urls: string[]) =>
    apiRequest("/api/admin/seo/indexnow/push", { method: "POST", body: JSON.stringify({ urls }) }),
  getAdSenseStatus: () =>
    apiRequest<{ enabled_in_config: boolean; client_configured: boolean; slots: Record<string, boolean>; blocked_prefixes: string[] }>(
      "/api/admin/seo/adsense-status"
    ),
  getFeatureFlags: () => apiRequest<{ flags: AdminFeatureFlag[] }>("/api/admin/system/flags"),
  updateFeatureFlag: (flagKey: string, enabled: boolean) =>
    apiRequest(`/api/admin/system/flags/${encodeURIComponent(flagKey)}`, {
      method: "PUT",
      body: JSON.stringify({ enabled }),
    }),
  getAuditLogs: (limit = 50) =>
    apiRequest<{ logs: AdminAuditLogItem[] }>(`/api/admin/system/audit-logs?limit=${limit}`),
};
