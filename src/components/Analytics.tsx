"use client";

import { useState, useEffect } from "react";
import Script from "next/script";
import { CONSENT_CHANGED, readConsent, type Consent } from "@/lib/consent";

const GA_ID = "G-HR1QMG7FG6";

function removeAnalyticsCookies() {
  const domain = location.hostname.replace(/^www\./, "");
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (!name.startsWith("_ga")) continue;
    const expired = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    document.cookie = expired;
    document.cookie = `${expired}; domain=.${domain}`;
  }
}

export default function Analytics() {
  const [consent, setConsent] = useState<Consent | null>(null);

  useEffect(() => {
    setConsent(readConsent());
    const onChange = (e: Event) => {
      const level = (e as CustomEvent<Consent>).detail;
      // Stops an already loaded Google tag from sending or setting anything.
      (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = level !== "all";
      if (level !== "all") removeAnalyticsCookies();
      setConsent(level);
    };
    window.addEventListener(CONSENT_CHANGED, onChange);
    return () => window.removeEventListener(CONSENT_CHANGED, onChange);
  }, []);

  if (consent !== "all") return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="gtag-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
        `}
      </Script>
    </>
  );
}
