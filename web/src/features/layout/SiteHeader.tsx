"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { SITE_CONFIG } from "@/lib/siteConfig";

export function SiteHeader() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname?.startsWith("/workbench") || pathname?.startsWith("/admin")) {
    return null;
  }

  const navItems = [
    { href: "/", label: t("Home", "首页") },
    { href: "/#knowledge-hub", label: t("Knowledge Hub", "知识原子库") },
    { href: "/tools/compound-growth", label: t("Tools", "交互工具") },
    { href: "/workbench", label: t("Workbench", "对话工作台") },
    ...(SITE_CONFIG.starter_guide_enabled
      ? [{ href: "/guide", label: t("Builder Guide", "开发指南") }]
      : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-700 text-sm font-bold text-white">
            A
          </span>
          <span className="text-lg font-bold tracking-tight text-stone-900">
            {locale === "zh" ? SITE_CONFIG.brand.name_zh : SITE_CONFIG.brand.name_en}
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[15px] font-medium transition ${
                  active ? "text-amber-800" : "text-stone-700 hover:text-stone-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "zh" : "en")}
            className="rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
          >
            {locale === "en" ? "中文" : "EN"}
          </button>
          <Link
            href="/workbench"
            className="rounded-lg bg-amber-700 px-4 py-1.5 text-sm font-semibold text-white hover:bg-amber-800"
          >
            {t("Launch Workbench", "打开工作台")}
          </Link>
          <Link
            href="/admin"
            className="rounded-lg border border-stone-300 px-3.5 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
          >
            Admin
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="rounded-lg p-2 text-stone-700 hover:bg-stone-100 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-stone-800 hover:bg-stone-100"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex items-center gap-2 border-t border-stone-100 pt-2">
              <button
                type="button"
                onClick={() => setLocale(locale === "en" ? "zh" : "en")}
                className="rounded-lg border border-stone-300 px-3.5 py-2 text-sm font-medium"
              >
                {locale === "en" ? "中文" : "EN"}
              </button>
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-stone-300 px-3.5 py-2 text-sm font-medium"
              >
                Admin
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
