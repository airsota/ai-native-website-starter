import { SITE_CONFIG } from "@/lib/siteConfig";

const ADSENSE_SLOTS: Record<string, string> = {
  inArticle: process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE || "",
  contentBottom: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CONTENT_BOTTOM || "",
  sidebar: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || "",
};

export function getAdSenseClient(): string {
  return process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "";
}

export function getAdSenseSlot(slotKey: "inArticle" | "contentBottom" | "sidebar"): string {
  return ADSENSE_SLOTS[slotKey] || "";
}

/** Normalize /zh prefix and enforce zero-ad protection on home, workbench, admin & checkout. */
export function isAdSenseAllowedPath(pathname: string | null | undefined): boolean {
  if (!pathname || !SITE_CONFIG.adsense.enabled) return false;
  const normalized = pathname.startsWith("/zh/")
    ? pathname.slice(3)
    : pathname === "/zh"
      ? "/"
      : pathname;

  if (normalized === "/") return false;
  if (
    SITE_CONFIG.adsense.blocked_prefixes.some(
      (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
    )
  ) {
    return false;
  }
  return SITE_CONFIG.adsense.allowed_prefixes.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
}
