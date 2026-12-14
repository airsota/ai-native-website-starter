import Link from "next/link";
import { notFound } from "next/navigation";
import { SponsoredAdUnit } from "@/features/ads/SponsoredAdUnit";
import { JsonLdScript } from "@/features/content-hub/JsonLdScript";
import { BuilderGuideCard } from "@/features/starter-guide/BuilderGuideCard";
import { ToolForm } from "@/features/tools/compound-growth/ToolForm";
import { SITE_CONFIG } from "@/lib/siteConfig";

const KNOWN_TOOLS: Record<string, { name_en: string; name_zh: string; desc_en: string }> = {
  "compound-growth": {
    name_en: "Compound Growth & Real Return Simulator",
    name_zh: "复利增长与实际购买力模拟器",
    desc_en: "Project nominal and inflation-adjusted portfolio growth with monthly contributions.",
  },
};

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = KNOWN_TOOLS[slug];
  if (!tool) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name_en,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <JsonLdScript data={jsonLd} />
      <div className="mb-6 flex items-center justify-between">
        <Link href="/" className="text-[15px] text-stone-600 hover:underline">
          ← {SITE_CONFIG.brand.name_en}
        </Link>
        <Link
          href="/workbench"
          className="rounded-lg bg-amber-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-amber-800"
        >
          Open in Workbench
        </Link>
      </div>

      <h1 className="text-3xl font-bold text-stone-900 sm:text-4xl">{tool.name_en}</h1>
      <p className="mt-2 text-base text-stone-600">{tool.desc_en}</p>

      <div className="mt-5">
        <BuilderGuideCard sectionKey="headless_tool" theme="light" />
      </div>

      <div className="mt-6">
        <ToolForm />
      </div>

      <SponsoredAdUnit slotKey="contentBottom" />

      {SITE_CONFIG.compliance.ymyl_enabled && (
        <footer className="mt-8 rounded-xl border border-stone-200 bg-stone-100 p-4 text-sm text-stone-600">
          {SITE_CONFIG.compliance.disclaimer_en}
        </footer>
      )}
    </main>
  );
}
