"use client";

import { useState, useEffect } from "react";
import { CONSENT_OPEN, readConsent, saveConsent, type Consent } from "@/lib/consent";

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!readConsent()) setVisible(true);
    const open = () => setVisible(true);
    window.addEventListener(CONSENT_OPEN, open);
    return () => window.removeEventListener(CONSENT_OPEN, open);
  }, []);

  function accept(level: Consent) {
    saveConsent(level);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        animation: "slideUp 0.35s ease-out",
      }}
    >
      <style>{`@keyframes slideUp{from{transform:translateY(100%);opacity:0}to{transform:translateY(0);opacity:1}}`}</style>
      <div
        style={{
          maxWidth: 720,
          margin: "0 auto 16px",
          padding: "16px 20px",
          background: "var(--consent-bg)",
          border: "1px solid var(--consent-border)",
          borderRadius: 12,
          display: "flex",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
          boxShadow: "0 -4px 24px rgba(0,0,0,0.15)",
        }}
      >
        <p
          style={{
            flex: 1,
            minWidth: 220,
            margin: 0,
            fontSize: 13,
            lineHeight: 1.5,
            color: "var(--consent-text)",
          }}
        >
          We use cookies for essential site functionality and, with your consent, analytics to improve the experience.{" "}
          <a
            href="/#privacy"
            style={{ color: "var(--consent-text)", textDecoration: "underline" }}
          >
            Privacy Policy
          </a>
        </p>
        <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
          <button
            onClick={() => accept("essential")}
            style={{
              padding: "8px 16px",
              borderRadius: 8,
              border: "1px solid var(--consent-border)",
              background: "transparent",
              color: "var(--consent-text-muted)",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "var(--font-body)",
            }}
          >
            Essential Only
          </button>
          <button
            onClick={() => accept("all")}
            style={{
              padding: "8px 16px",
              borderRadius: 8,
              border: "none",
              background: "var(--brand-accent)",
              color: "var(--bg-card)",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "var(--font-body)",
            }}
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
