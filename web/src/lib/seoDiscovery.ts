import fs from "node:fs";
import path from "node:path";

export interface PublishedEntitySummary {
  title_en: string;
  quick_answer_en: string;
  url: string;
}

export interface RegisteredToolSummary {
  slug: string;
  name_en: string;
  summary_en: string;
}

function readJsonFile<T>(relativeSegments: string[]): T | null {
  try {
    const filePath = path.resolve(process.cwd(), "..", ...relativeSegments);
    if (!fs.existsSync(filePath)) {
      return null;
    }
    return JSON.parse(fs.readFileSync(filePath, "utf-8")) as T;
  } catch {
    return null;
  }
}

export function getRegisteredTools(): RegisteredToolSummary[] {
  const data = readJsonFile<{ tools?: RegisteredToolSummary[] }>(["content", "tools_registry.json"]);
  if (!data || !Array.isArray(data.tools)) {
    return [];
  }
  return data.tools.filter((tool) => Boolean(tool.slug));
}

export function getPublishedEntities(): PublishedEntitySummary[] {
  const items = readJsonFile<Array<PublishedEntitySummary & { status?: string }>>([
    "memory",
    "cache",
    "retrieval_chunks.json",
  ]);
  if (!Array.isArray(items)) {
    return [];
  }
  return items.filter((item) => item.status === "published" && Boolean(item.url));
}
