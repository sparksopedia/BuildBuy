import { sql } from "@/lib/db";

function locationFrom(headers: Headers): string | null {
  const read = (key: string) => {
    const value = headers.get(key);
    if (!value) return "";
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  };
  const parts = ["x-vercel-ip-city", "x-vercel-ip-country-region", "x-vercel-ip-country"]
    .map(read)
    .filter(Boolean);
  return parts.length ? parts.join(", ") : null;
}

function deviceFrom(headers: Headers): string | null {
  const ua = headers.get("user-agent");
  if (!ua) return null;
  const kind = /iPad|Tablet/i.test(ua) ? "Tablet" : /Mobi|iPhone|Android/i.test(ua) ? "Mobile" : "Desktop";
  const browser = /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Other";
  return `${kind} · ${browser}`;
}

// A visit is counted at most once an hour. Failures never block sign-in.
export async function recordVisit(userId: string, headers: Headers, isSignup = false) {
  try {
    const location = locationFrom(headers);
    await sql`
      UPDATE users SET
        signup_location = CASE WHEN ${isSignup} THEN ${location}::text ELSE signup_location END,
        last_location = COALESCE(${location}::text, last_location),
        last_device = COALESCE(${deviceFrom(headers)}::text, last_device),
        last_seen_at = now(),
        visit_count = visit_count + 1
      WHERE id = ${userId}
        AND (last_seen_at IS NULL OR last_seen_at < now() - interval '1 hour')
    `;
  } catch (err) {
    console.error("recordVisit failed", err);
  }
}
