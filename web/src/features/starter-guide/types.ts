export type GuideSectionKey =
  | "home_hero"
  | "knowledge_atom"
  | "headless_tool"
  | "workbench_shell"
  | "admin_overview"
  | "admin_users"
  | "admin_content"
  | "admin_ai_memory"
  | "admin_seo_adsense"
  | "admin_system_audit";

export interface GuideSectionSpec {
  key: GuideSectionKey;
  badge_en: string;
  badge_zh: string;
  title_en: string;
  title_zh: string;
  summary_en: string;
  summary_zh: string;
  files: string[];
  env_keys?: string[];
  steps_en: string[];
  steps_zh: string[];
  ai_prompt: string;
}
