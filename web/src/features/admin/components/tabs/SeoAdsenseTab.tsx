"use client";

import { useEffect, useState } from "react";
import { BuilderGuideCard } from "@/features/starter-guide/BuilderGuideCard";
import { adminApi } from "@/lib/api/admin";
import { StatCard } from "../common/AdminPrimitives";

export function SeoAdsenseTab() {
  const [seo, setSeo] = useState<{ published_entities: number; locales: string[]; estimated_sitemap_urls: number } | null>(null);
  const [ads, setAds] = useState<{ enabled_in_config: boolean; client_configured: boolean; blocked_prefixes: string[] } | null>(null);
  const [pushUrl, setPushUrl] = useState("");
  const [pushStatus, setPushStatus] = useState("");

  useEffect(() => {
    adminApi.getSeoHealth().then(setSeo).catch(() => {});
    adminApi.getAdSenseStatus().then(setAds).catch(() => {});
  }, []);

  async function handlePush(e: React.FormEvent) {
    e.preventDefault();
    if (!pushUrl.trim()) return;
    await adminApi.pushIndexNow([pushUrl.trim()]);
    setPushStatus("Dispatched to IndexNow audit log.");
    setPushUrl("");
  }

  return (
    <div className="space-y-6">
      <BuilderGuideCard sectionKey="admin_seo_adsense" theme="dark" />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Published Entities" value={seo?.published_entities ?? "-"} />
        <StatCard label="Estimated Sitemap URLs" value={seo?.estimated_sitemap_urls ?? "-"} />
        <StatCard
          label="AdSense Client"
          value={ads?.client_configured ? "Bound" : "Unset"}
          hint={`Config enabled: ${String(ads?.enabled_in_config ?? false)}`}
        />
      </div>

      <form
        onSubmit={handlePush}
        className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 p-5"
      >
        <input
          value={pushUrl}
          onChange={(e) => setPushUrl(e.target.value)}
          placeholder="https://starter.airsota.com/atoms/compound-interest"
          className="min-w-[280px] flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-slate-100"
        />
        <button
          type="submit"
          className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-500"
        >
          Push IndexNow
        </button>
        {pushStatus && <span className="text-sm text-emerald-400">{pushStatus}</span>}
      </form>
    </div>
  );
}
