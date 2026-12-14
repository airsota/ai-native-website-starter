import { apiRequest, serverApiBase } from "./client";

export interface KeyMetric {
  label_en: string;
  label_zh: string;
  value: string;
}

export interface AtomicEntity {
  slug: string;
  entity_type: "l0_atom" | "l1_framework" | "l2_scenario";
  pillar: string;
  status: string;
  title_en: string;
  title_zh: string;
  meta_description_en: string;
  meta_description_zh: string;
  quick_answer_en: string;
  quick_answer_zh: string;
  body_md_en: string;
  body_md_zh: string;
  key_metrics: KeyMetric[];
  relations: {
    requires: string[];
    compares_with: string[];
    linked_tools: string[];
    scenarios: string[];
  };
  backlinks: string[];
  source_citations: Array<{ title: string; url: string; publisher?: string }>;
  last_verified_at: string;
  url: string;
}

export async function fetchPublicEntities(): Promise<AtomicEntity[]> {
  try {
    const res = await fetch(`${serverApiBase()}/api/public/content/atoms`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.items || [];
  } catch {
    return [];
  }
}

export async function fetchPublicEntity(slug: string): Promise<AtomicEntity | null> {
  try {
    const res = await fetch(`${serverApiBase()}/api/public/content/entity/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function searchContent(q: string): Promise<AtomicEntity[]> {
  const data = await apiRequest<{ items: AtomicEntity[] }>(
    `/api/public/content/search?q=${encodeURIComponent(q)}`
  );
  return data.items || [];
}
