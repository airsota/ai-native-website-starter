import type { Metadata } from "next";
import { notFound } from "next/navigation";
import fs from "node:fs";
import path from "node:path";
import { AtomDetailView } from "@/features/content-hub/AtomDetailView";
import { JsonLdScript } from "@/features/content-hub/JsonLdScript";
import { fetchPublicEntity, type AtomicEntity } from "@/lib/api/content";
import { SITE_CONFIG } from "@/lib/siteConfig";

export const dynamic = "force-dynamic";

function readFallbackEntity(slug: string): AtomicEntity | null {
  try {
    const p = path.resolve(process.cwd(), "..", "memory", "cache", "graph_compiled.json");
    if (!fs.existsSync(p)) return null;
    const graph = JSON.parse(fs.readFileSync(p, "utf-8"));
    const ent = graph.entities?.[slug];
    return ent ? { ...ent, url: `/atoms/${slug}` } : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const ent = (await fetchPublicEntity(slug)) || readFallbackEntity(slug);
  if (!ent) return { title: "Not Found" };
  return {
    title: ent.title_en,
    description: ent.meta_description_en,
    alternates: {
      canonical: `https://${SITE_CONFIG.domain}${ent.url}`,
    },
  };
}

export default async function AtomPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const ent = (await fetchPublicEntity(slug)) || readFallbackEntity(slug);
  if (!ent) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: ent.title_en,
    description: ent.meta_description_en,
    dateModified: ent.last_verified_at || "2026-12-13",
  };

  return (
    <>
      <JsonLdScript data={jsonLd} />
      <AtomDetailView entity={ent} />
    </>
  );
}
