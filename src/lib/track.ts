export const USAGE_EVENTS = ["export_csv", "export_pdf", "share_link_copied"] as const;

export function track(event: (typeof USAGE_EVENTS)[number]) {
  fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event }),
    keepalive: true,
  }).catch(() => {});
}
