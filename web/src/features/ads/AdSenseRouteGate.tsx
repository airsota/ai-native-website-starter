"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { getAdSenseClient, isAdSenseAllowedPath } from "./adsPolicy";

export function AdSenseRouteGate() {
  const pathname = usePathname();
  const client = getAdSenseClient();
  if (!client || !isAdSenseAllowedPath(pathname)) {
    return null;
  }

  return (
    <Script
      id="airsota-adsense-loader"
      async
      strategy="afterInteractive"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`}
      crossOrigin="anonymous"
    />
  );
}
