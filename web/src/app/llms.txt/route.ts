import { NextResponse } from "next/server";
import { getPublishedEntities, getRegisteredTools } from "@/lib/seoDiscovery";
import { SITE_CONFIG } from "@/lib/siteConfig";

export const dynamic = "force-dynamic";

export function GET() {
  const base = `https://${SITE_CONFIG.domain}`;
  const lines = [
    `# ${SITE_CONFIG.brand.name_en}`,
    ``,
    `> ${SITE_CONFIG.brand.tagline_en}`,
    ``,
    `## Key Surfaces`,
    `- Home & Public Assistant Router: ${base}/`,
    ...(SITE_CONFIG.starter_guide_enabled
      ? [`- Builder Playbook & AI Prompts: ${base}/guide`]
      : []),
    ...getRegisteredTools().map(
      (tool) => `- ${tool.name_en}: ${base}/tools/${tool.slug} — ${tool.summary_en}`,
    ),
    `- Conversational Workbench: ${base}/workbench`,
    `- Privacy Policy: ${base}/privacy`,
    `- Terms of Service: ${base}/terms`,
    `- Sitemap: ${base}/sitemap.xml`,
    ``,
    `## Published Knowledge Entities`,
  ];

  for (const item of getPublishedEntities()) {
    lines.push(`- [${item.title_en}](${base}${item.url}): ${item.quick_answer_en}`);
  }

  return new NextResponse(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
