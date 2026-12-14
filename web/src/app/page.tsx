import fs from "node:fs";
import path from "node:path";
import { HomeLanding, type HomeEntityCard } from "@/features/home/HomeLanding";

function readCompiledEntities(): HomeEntityCard[] {
  try {
    const p = path.resolve(process.cwd(), "..", "memory", "cache", "retrieval_chunks.json");
    if (!fs.existsSync(p)) return [];
    return JSON.parse(fs.readFileSync(p, "utf-8"));
  } catch {
    return [];
  }
}

export default function HomePage() {
  const entities = readCompiledEntities();
  return <HomeLanding entities={entities} />;
}
