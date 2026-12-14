export function trackEvent(payload: {
  event_type: string;
  path?: string;
  locale?: "en" | "zh";
  pillar?: string;
  tool_id?: string;
  target_id?: string;
  dwell_seconds?: number;
}) {
  if (typeof window === "undefined") return;
  fetch("/api/public/telemetry/event", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...payload,
      path: payload.path || window.location.pathname,
      device_type: window.innerWidth < 768 ? "mobile" : "desktop",
    }),
  }).catch(() => {});
}
