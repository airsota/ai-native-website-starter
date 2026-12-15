import type { MetadataRoute } from "next";
import { getPublishedEntities, getRegisteredTools } from "@/lib/seoDiscovery";
import { SITE_CONFIG } from "@/lib/siteConfig";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = `https://${SITE_CONFIG.domain}`;
  const urls: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: "weekly", priority: 1.0 },
  ];
  const seen = new Set<string>([base]);

  const addUrl = (url: string, changeFrequency: "weekly" | "monthly", priority: number) => {
    if (seen.has(url)) return;
    seen.add(url);
    urls.push({ url, changeFrequency, priority });
  };

  if (SITE_CONFIG.starter_guide_enabled) {
    addUrl(`${base}/guide`, "monthly", 0.7);
  }

  for (const tool of getRegisteredTools()) {
    addUrl(`${base}/tools/${tool.slug}`, "monthly", 0.9);
  }

  for (const entity of getPublishedEntities()) {
    addUrl(`${base}${entity.url}`, "monthly", 0.8);
  }

  addUrl(`${base}/privacy`, "monthly", 0.3);
  addUrl(`${base}/terms`, "monthly", 0.3);
  return urls;
}
