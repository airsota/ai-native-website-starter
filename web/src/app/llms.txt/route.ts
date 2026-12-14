import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { SITE_CONFIG } from "@/lib/siteConfig";

export function GET() {
  const base = `https://${SITE_CONFIG.domain}`;
  const lines = [
    `# ${SITE_CONFIG.brand.name_en}`,
    ``,
    `> ${SITE_CONFIG.brand.tagline_en}`,
    ``,
    `## Key Surfaces`,
    `- Home & Public Assistant Router: ${base}/`,
    `- Builder Playbook & AI Prompts: ${base}/guide`,
    `- Interactive Headless Tool: ${base}/tools/compound-growth`,
    `- Conversational Workbench: ${base}/workbench`,
    `- Privacy Policy: ${base}/privacy`,
    `- Terms of Service: ${base}/terms`,
    `- Sitemap: ${base}/sitemap.xml`,
    ``,
    `## Published Knowledge Entities`,
  ];

  try {
    const p = path.resolve(process.cwd(), "..", "memory", "cache", "retrieval_chunks.json");
    if (fs.existsSync(p)) {
      const items = JSON.parse(fs.readFileSync(p, "utf-8")) as Array<{
        title_en: string;
        quick_answer_en: string;
        url: string;
        status: string;
      }>;
      for (const item of items) {
        if (item.status === "published") {
          lines.push(`- [${item.title_en}](${base}${item.url}): ${item.quick_answer_en}`);
        }
      }
    }
  } catch {
    // ignore missing cache
  }

  return new NextResponse(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
