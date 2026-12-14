"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "@/lib/i18n";
import { SITE_CONFIG } from "@/lib/siteConfig";

export function SiteFooter() {
  const pathname = usePathname();
  const { locale, t } = useLocale();

  if (pathname?.startsWith("/workbench") || pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="mt-16 border-t border-stone-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <div className="text-base font-bold text-stone-900">
              {locale === "zh" ? SITE_CONFIG.brand.name_zh : SITE_CONFIG.brand.name_en}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              {locale === "zh" ? SITE_CONFIG.brand.tagline_zh : SITE_CONFIG.brand.tagline_en}
            </p>
          </div>
          <div>
            <div className="text-sm font-semibold uppercase tracking-wider text-stone-500">
              {t("Product Surfaces", "核心入口")}
            </div>
            <ul className="mt-2.5 space-y-2 text-[15px] text-stone-700">
              <li>
                <Link href="/#knowledge-hub" className="hover:underline">
                  {t("Knowledge Hub (L0–L2)", "双语原子知识库")}
                </Link>
              </li>
              <li>
                <Link href="/tools/compound-growth" className="hover:underline">
                  {t("Interactive Tools (L3)", "交互式计算工具")}
                </Link>
              </li>
              <li>
                <Link href="/workbench" className="hover:underline">
                  {t("Conversational Workbench", "AI 对话工作台")}
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-semibold uppercase tracking-wider text-stone-500">
              {t("Operations", "管理与合规")}
            </div>
            <ul className="mt-2.5 space-y-2 text-[15px] text-stone-700">
              <li>
                <Link href="/admin" className="hover:underline">
                  Admin Portal
                </Link>
              </li>
              <li>
                <Link href="/sitemap.xml" className="hover:underline">
                  XML Sitemap
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:underline">
                  {t("Privacy Policy", "隐私政策")}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:underline">
                  {t("Terms of Service", "服务条款")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {SITE_CONFIG.compliance.ymyl_enabled && (
          <div className="mt-8 rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm text-stone-600">
            {locale === "zh" ? SITE_CONFIG.compliance.disclaimer_zh : SITE_CONFIG.compliance.disclaimer_en}
          </div>
        )}
      </div>
    </footer>
  );
}
