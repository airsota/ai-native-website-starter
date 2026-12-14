import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/siteConfig";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/", "/workbench"],
      },
    ],
    sitemap: `https://${SITE_CONFIG.domain}/sitemap.xml`,
  };
}
