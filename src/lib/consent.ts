export type Consent = "all" | "essential";

export const CONSENT_CHANGED = "bb-consent-changed";
export const CONSENT_OPEN = "bb-consent-open";

const KEY = "bb_cookie_consent";
// Written by an earlier second banner; still honoured so visitors are not asked again.
const LEGACY_KEY = "bb-cookie-consent";

export function readConsent(): Consent | null {
  try {
    const current = localStorage.getItem(KEY);
    const legacy = localStorage.getItem(LEGACY_KEY);
    // If the two ever disagreed, the refusal wins.
    if (current === "essential" || legacy === "denied") return "essential";
    if (current === "all" || legacy === "granted") return "all";
  } catch {}
  return null;
}

export function saveConsent(level: Consent) {
  try {
    localStorage.setItem(KEY, level);
    localStorage.removeItem(LEGACY_KEY);
  } catch {}
  window.dispatchEvent(new CustomEvent<Consent>(CONSENT_CHANGED, { detail: level }));
}
