import siteConfigJson from "./site.config.json";

export type Locale = "en" | "zh";

export interface WorkbenchModuleConfig {
  key: string;
  label_en: string;
  label_zh: string;
  stage_mode: "side" | "overlay";
  detail_href: string;
}

export interface MemoryDomainConfig {
  key: string;
  label_en: string;
  label_zh: string;
  default_visibility: "private" | "shared";
  stale_days: number;
}

export interface SiteConfig {
  site_id: string;
  starter_guide_enabled?: boolean;
  brand: {
    name_en: string;
    name_zh: string;
    tagline_en: string;
    tagline_zh: string;
  };
  domain: string;
  ports: {
    frontend: number;
    backend: number;
  };
  i18n: {
    locales: Locale[];
    default_locale: Locale;
    url_strategy: string;
  };
  compliance: {
    ymyl_enabled: boolean;
    disclaimer_en: string;
    disclaimer_zh: string;
  };
  adsense: {
    enabled: boolean;
    client_env_key: string;
    allowed_prefixes: string[];
    blocked_prefixes: string[];
  };
  workbench: {
    guest_demo_enabled: boolean;
    auto_provision_on_signup: boolean;
    modules: WorkbenchModuleConfig[];
  };
  memory_domains: MemoryDomainConfig[];
}

export const SITE_CONFIG = siteConfigJson as SiteConfig;
