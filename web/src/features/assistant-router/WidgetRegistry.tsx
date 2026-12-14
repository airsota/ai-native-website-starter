"use client";

import Link from "next/link";
import type { UniversalWidgetSpec } from "@/lib/api/workbench";
import { trackEvent } from "@/lib/api/telemetry";
import type { Locale } from "@/lib/siteConfig";

export function WidgetRegistry({
  widgets,
  locale,
}: {
  widgets: UniversalWidgetSpec[];
  locale: Locale;
}) {
  if (!widgets.length) return null;

  return (
    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {widgets.map((w) => (
        <div
          key={w.id}
          className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-4 shadow-xs"
        >
          <div>
            <span className="inline-block rounded bg-amber-100 px-2.5 py-0.5 text-[13px] font-semibold text-amber-900">
              {locale === "zh" ? w.badge_zh : w.badge_en}
            </span>
            <h3 className="mt-2.5 text-base font-semibold text-stone-900">
              {locale === "zh" ? w.title_zh : w.title_en}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
              {locale === "zh" ? w.reason_zh : w.reason_en}
            </p>
          </div>
          <Link
            href={w.click_through_url}
            onClick={() =>
              trackEvent({
                event_type: "widget_cta_click",
                target_id: w.id,
                locale,
              })
            }
            className="mt-3 inline-flex items-center justify-center rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-stone-700"
          >
            {locale === "zh" ? w.cta_label_zh : w.cta_label_en}
          </Link>
        </div>
      ))}
    </div>
  );
}
