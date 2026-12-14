"use client";

import Link from "next/link";
import { SITE_CONFIG } from "@/lib/siteConfig";

export function AdminHeader({ adminEmail }: { adminEmail: string }) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-800 bg-slate-900 px-6 text-slate-100">
      <div className="flex items-center gap-3">
        <span className="text-base font-bold tracking-wide text-amber-400">
          {SITE_CONFIG.brand.name_en} ADMIN
        </span>
        <span className="rounded bg-slate-800 px-2.5 py-0.5 text-[13px] text-slate-300">
          {SITE_CONFIG.domain}
        </span>
      </div>
      <div className="flex items-center gap-3 text-sm">
        <span className="text-slate-300">{adminEmail}</span>
        <Link
          href="/workbench"
          className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-200 hover:bg-slate-800"
        >
          Workbench ↗
        </Link>
      </div>
    </header>
  );
}
