"use client";

import { usePathname } from "next/navigation";
import { getAdSenseClient, getAdSenseSlot, isAdSenseAllowedPath } from "./adsPolicy";

interface SponsoredAdUnitProps {
  slotKey: "inArticle" | "contentBottom" | "sidebar";
}

/** Auto-hides when unconfigured or on blocked routes; never applies CSS filters to ad iframes. */
export function SponsoredAdUnit({ slotKey }: SponsoredAdUnitProps) {
  const pathname = usePathname();
  const client = getAdSenseClient();
  const slotId = getAdSenseSlot(slotKey);

  if (!client || !slotId || !isAdSenseAllowedPath(pathname)) {
    return null;
  }

  return (
    <aside
      aria-label="Sponsored"
      className="my-6 rounded-xl border border-stone-200 bg-white p-3 text-center"
    >
      <ins
        className="adsbygoogle block"
        data-ad-client={client}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
