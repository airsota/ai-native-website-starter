"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n";
import { SITE_CONFIG } from "@/lib/siteConfig";

export function LegalPageView({ kind }: { kind: "privacy" | "terms" }) {
  const { locale, t } = useLocale();
  const brand = locale === "zh" ? SITE_CONFIG.brand.name_zh : SITE_CONFIG.brand.name_en;
  const domain = SITE_CONFIG.domain;

  const isPrivacy = kind === "privacy";
  const title = isPrivacy ? t("Privacy Policy", "隐私政策") : t("Terms of Service", "服务条款");

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6 text-sm text-stone-600">
        <Link href="/" className="hover:underline">
          {t("Home", "首页")}
        </Link>{" "}
        / <span>{title}</span>
      </div>

      <h1 className="text-3xl font-bold text-stone-900 sm:text-4xl">{title}</h1>
      <p className="mt-2 text-sm text-stone-500">
        {t("Effective for", "适用站点:")} {brand} ({domain})
      </p>

      <div className="mt-8 space-y-6 rounded-2xl border border-stone-200 bg-white p-6 text-[16px] leading-7 text-stone-800 sm:p-8">
        {isPrivacy ? (
          <>
            <section>
              <h2 className="text-xl font-bold text-stone-900">
                {t("1. Data We Collect", "1. 我们收集的信息")}
              </h2>
              <p className="mt-2">
                {t(
                  "When you sign in via Google OAuth, we store your email, display name, and avatar to provision your workspace. Anonymous telemetry hashes client IP addresses and excludes raw PII.",
                  "当您通过 Google OAuth 登录时，我们仅存储您的邮箱、显示名称与头像以创建工作台档案。匿名浏览埋点会对 IP 进行单向哈希脱敏处理，不存储明文个人隐私。"
                )}
              </p>
            </section>
            <section>
              <h2 className="text-xl font-bold text-stone-900">
                {t("2. Cookies & Advertising", "2. Cookie 与广告声明")}
              </h2>
              <p className="mt-2">
                {t(
                  "Authentication uses secure HttpOnly session cookies. Where Google AdSense is enabled on educational routes, third-party vendors may use cookies to serve relevant ads.",
                  "登录态采用 HttpOnly 安全 Cookie 维护；若在合规科普页面启用 Google AdSense，第三方广告服务商可能使用 Cookie 提供广告展示。"
                )}
              </p>
            </section>
          </>
        ) : (
          <>
            <section>
              <h2 className="text-xl font-bold text-stone-900">
                {t("1. Educational Use & Disclaimer", "1. 教育参考与免责声明")}
              </h2>
              <p className="mt-2">
                {locale === "zh"
                  ? SITE_CONFIG.compliance.disclaimer_zh
                  : SITE_CONFIG.compliance.disclaimer_en}
              </p>
            </section>
            <section>
              <h2 className="text-xl font-bold text-stone-900">
                {t("2. Acceptable Use", "2. 合理使用规范")}
              </h2>
              <p className="mt-2">
                {t(
                  "You agree not to abuse public calculator APIs, bypass rate limits, or attempt unauthorized access to another user's workspace or domain memory.",
                  "您同意不恶意高频刷取公开计算接口、不绕过限流规则，且不尝试越权访问其他用户的工作台或结构化记忆数据。"
                )}
              </p>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
