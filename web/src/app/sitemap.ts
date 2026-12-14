import type { MetadataRoute } from "next";
import fs from "node:fs";
import path from "node:path";
import { SITE_CONFIG } from "@/lib/siteConfig";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = `https://${SITE_CONFIG.domain}`;
  const urls: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: "weekly", priority: 1.0 },
    { url: `${base}/tools/compound-growth`, changeFrequency: "monthly", priority: 0.9 },
  ];

  try {
    const p = path.resolve(process.cwd(), "..", "memory", "cache", "retrieval_chunks.json");
    if (fs.existsSync(p)) {
      const items = JSON.parse(fs.readFileSync(p, "utf-8")) as Array<{ url: string; status: string }>;
      for (const item of items) {
        if (item.status === "published") {
          urls.push({ url: `${base}${item.url}`, changeFrequency: "monthly", priority: 0.8 });
        }
      }
    }
  } catch {
    // fallback to base routes
  }
  return urls;
}
