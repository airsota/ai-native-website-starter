import type { AdminTabConfig } from "./types";

export const ADMIN_TAB_REGISTRY: AdminTabConfig[] = [
  { key: "overview", label: "Overview & Growth", group: "Growth" },
  { key: "users", label: "Users & 360° Journey", group: "Operations" },
  { key: "content", label: "Content & Taxonomy", group: "Operations" },
  { key: "ai_memory", label: "AI & Domain Memory", group: "Operations" },
  { key: "seo_adsense", label: "SEO, IndexNow & Ads", group: "Growth" },
  { key: "system_audit", label: "Flags & Audit Logs", group: "System" },
];
