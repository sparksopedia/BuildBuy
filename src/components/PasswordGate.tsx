"use client";

import { useState } from "react";
import Logo from "@/components/Logo";
import { Card, FieldLabel, TextInput } from "@/components/Primitives";

interface PasswordGateProps {
  kind: "rubric" | "framework";
  id: string;
  title: string;
  onUnlocked: () => void;
  onBack: () => void;
}

export default function PasswordGate({ kind, id, title, onUnlocked, onBack }: PasswordGateProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!password.trim()) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/${kind}s/verify-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(kind === "rubric" ? { rubric_id: id, password: password.trim() } : { id, password: password.trim() }),
      });
      if ((await res.json()).valid) return onUnlocked();
      setError("Incorrect password.");
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setBusy(false);
  }

  return (
    <div style={{ minHeight: "100vh", maxWidth: 420, margin: "0 auto", padding: "64px 16px" }}>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <Logo onClick={onBack} />
      </div>
      <Card>
        <h1 style={{ fontFamily: "var(--font-heading)", fontSize: 22, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 6px" }}>
          These results are protected
        </h1>
        <p style={{ fontSize: 14, color: "var(--text-muted)", margin: "0 0 20px", lineHeight: 1.6 }}>
          Enter the password for &ldquo;{title}&rdquo; to view them.
        </p>
        <form onSubmit={submit}>
          <FieldLabel>Password</FieldLabel>
          <TextInput type="password" aria-label="Password" autoFocus autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p role="alert" style={{ fontSize: 13, color: "var(--error-text)", margin: "-8px 0 14px" }}>{error}</p>}
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button type="button" className="btn-ghost" onClick={onBack} style={{ padding: "10px 18px", fontSize: 14 }}>Back</button>
            <button type="submit" className="btn-primary" disabled={busy} style={{ padding: "10px 22px", fontSize: 14 }}>
              {busy ? "Checking…" : "View results"}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}
