import type { Metadata } from "next";
import { AdSenseRouteGate } from "@/features/ads/AdSenseRouteGate";
import { SiteFooter } from "@/features/layout/SiteFooter";
import { SiteHeader } from "@/features/layout/SiteHeader";
import { LocaleProvider } from "@/lib/i18n";
import { SITE_CONFIG } from "@/lib/siteConfig";
import "./globals.css";

export const metadata: Metadata = {
  title: `${SITE_CONFIG.brand.name_en} — ${SITE_CONFIG.brand.tagline_en}`,
  description: SITE_CONFIG.brand.tagline_en,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LocaleProvider>
          <AdSenseRouteGate />
          <SiteHeader />
          {children}
          <SiteFooter />
        </LocaleProvider>
      </body>
    </html>
  );
}
