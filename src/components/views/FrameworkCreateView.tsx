"use client";

import Logo from "@/components/Logo";
import { track } from "@/lib/track";
import { useState } from "react";
import { Card, FieldLabel, TextInput } from "@/components/Primitives";
import Footer from "@/components/Footer";
import { FRAMEWORK_TYPES, type FrameworkType } from "@/lib/framework-types";

interface FrameworkCreateViewProps {
  onNavigate: (view: string) => void;
  onFrameworkCreated: (framework: Record<string, unknown>) => void;
}

interface ItemDraft {
  name: string;
  description: string;
}

const typeKeys = Object.keys(FRAMEWORK_TYPES) as FrameworkType[];

const typeIcons: Record<FrameworkType, string> = {
  "value-effort": "\u2696",
  ice: "\u2744",
  rice: "\u{1F4CA}",
  moscow: "\u{1F3AF}",
  eisenhower: "\u23F0",
  kano: "\u2764",
  "cost-of-delay": "\u{1F4B0}",
};

export default function FrameworkCreateView({ onNavigate, onFrameworkCreated }: FrameworkCreateViewProps) {
  const [selectedType, setSelectedType] = useState<FrameworkType | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [org, setOrg] = useState("");
  const [password, setPassword] = useState("");
  const [items, setItems] = useState<ItemDraft[]>([{ name: "", description: "" }]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState<Record<string, unknown> | null>(null);
  const [copied, setCopied] = useState(false);

  function addItem() {
    setItems([...items, { name: "", description: "" }]);
  }

  function removeItem(idx: number) {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== idx));
  }

  function updateItem(idx: number, field: "name" | "description", val: string) {
    setItems(items.map((it, i) => (i === idx ? { ...it, [field]: val } : it)));
  }

  async function handleSubmit() {
    if (!selectedType) return;
    const validItems = items.filter((it) => it.name.trim());
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    if (validItems.length === 0) {
      setError("Add at least one item to prioritize");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/frameworks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          type: selectedType,
          title: title.trim(),
          description: description.trim() || undefined,
          org: org.trim() || undefined,
          password: password.trim() || undefined,
          items: validItems.map((it) => ({ name: it.name.trim(), description: it.description.trim() || undefined })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create framework");
        setLoading(false);
        return;
      }
      setCreated(data.framework);
      onFrameworkCreated(data.framework);
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setLoading(false);
  }

  const fwType = selectedType ? FRAMEWORK_TYPES[selectedType] : null;

  if (created) {
    const shareUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/#framework/${(created as Record<string, unknown>).id}`;
    return (
      <div style={{ minHeight: "100vh", fontFamily: "var(--font-body)" }}>
        <div style={{ maxWidth: 640, margin: "0 auto", padding: "40px 16px" }}>
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <Logo onClick={() => onNavigate("home")} />
          </div>
          <Card>
            <div style={{ textAlign: "center", padding: "16px 0" }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>{typeIcons[selectedType!]}</div>
              <h2 style={{ fontFamily: "var(--font-heading)", fontSize: 22, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 8px" }}>
                Framework Created
              </h2>
              <p style={{ fontSize: 14, color: "var(--text-muted)", margin: "0 0 20px" }}>
                Share the code or link below so others can contribute their scores.
              </p>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 32, fontWeight: 700, color: "var(--brand-navy)", letterSpacing: 4, margin: "0 0 16px" }}>
                {(created as Record<string, unknown>).id as string}
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
                <button
                  className="btn-primary"
                  onClick={() => {
                    navigator.clipboard.writeText(shareUrl); track("share_link_copied");
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  style={{ padding: "10px 20px", fontSize: 13 }}
                >
                  {copied ? "Copied!" : "Copy Share Link"}
                </button>
                <button
                  className="btn-outline"
                  onClick={() => onNavigate("dashboard")}
                  style={{ padding: "10px 20px", fontSize: 13 }}
                >
                  Go to Dashboard
                </button>
              </div>
            </div>
          </Card>
        </div>
        <Footer onContact={() => onNavigate("contact")} onNavigate={onNavigate} />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", fontFamily: "var(--font-body)" }}>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "32px 16px 40px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
          <Logo onClick={() => onNavigate("home")} />
          <button onClick={() => onNavigate(selectedType ? "framework-create" : "home")} className="nav-back" style={{ background: "none", border: "none", fontSize: 13, color: "var(--text-muted)", cursor: "pointer" }}>
            {selectedType ? "\u2190 Change type" : "\u2190 Home"}
          </button>
        </div>

        <h1 style={{ fontFamily: "var(--font-heading)", fontSize: 28, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 6px" }}>
          {selectedType ? `New ${fwType!.name} Framework` : "Create a Prioritization Framework"}
        </h1>
        <p style={{ fontSize: 14, color: "var(--text-muted)", margin: "0 0 28px" }}>
          {selectedType ? fwType!.description : "Choose a framework type to get started."}
        </p>

        {!selectedType && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 12 }}>
            {typeKeys.map((key) => {
              const fw = FRAMEWORK_TYPES[key];
              return (
                <Card key={key} style={{ cursor: "pointer", padding: 20, transition: "box-shadow 0.15s, transform 0.15s" }}>
                  <div
                    className="home-card"
                    onClick={() => { setSelectedType(key); setError(""); }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === "Enter") setSelectedType(key); }}
                    style={{ display: "flex", gap: 14, alignItems: "flex-start" }}
                  >
                    <span style={{ fontSize: 28, lineHeight: 1 }}>{typeIcons[key]}</span>
                    <div>
                      <p style={{ fontSize: 15, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 2px" }}>
                        {fw.name}
                      </p>
                      <p style={{ fontSize: 12, color: "var(--brand-accent)", fontWeight: 500, margin: "0 0 6px" }}>
                        {fw.shortName}
                      </p>
                      <p style={{ fontSize: 13, color: "var(--text-muted)", margin: 0, lineHeight: 1.5 }}>
                        {fw.description}
                      </p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {selectedType && (
          <>
            {error && (
              <div style={{ padding: "10px 14px", borderRadius: 8, background: "var(--bg-error)", border: "1px solid var(--bg-error-border)", color: "var(--error-text)", fontSize: 13, marginBottom: 16 }}>
                {error}
              </div>
            )}

            <Card style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 16px" }}>Details</h3>
              <FieldLabel>Title *</FieldLabel>
              <TextInput
                value={title}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)}
                placeholder={`e.g. Q1 2027 ${fwType!.name} Prioritization`}
                autoFocus
              />
              <FieldLabel>Description</FieldLabel>
              <TextInput
                value={description}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDescription(e.target.value)}
                placeholder="Brief description of this prioritization exercise"
              />
              <FieldLabel>Organization</FieldLabel>
              <TextInput
                value={org}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setOrg(e.target.value)}
                placeholder="Optional team or company name"
              />
              <FieldLabel>Results password (optional)</FieldLabel>
              <TextInput
                type="password"
                autoComplete="new-password"
                aria-label="Results password (optional)"
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                placeholder="Protect results from unauthorized access"
              />
              <p style={{ fontSize: 12, color: "var(--text-dim)", marginTop: -12, lineHeight: 1.5 }}>
                When set, others need it to view results. Anyone with the code can still submit scores, and you never need it for your own.
              </p>
            </Card>

            <Card style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600, color: "var(--text-primary)", margin: 0 }}>
                  Items to Prioritize
                </h3>
                <button className="btn-outline" onClick={addItem} style={{ padding: "6px 14px", fontSize: 12 }}>
                  + Add Item
                </button>
              </div>

              <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "0 0 16px" }}>
                Add the features, tasks, or initiatives you want to rank using {fwType!.name}.
              </p>

              {items.map((item, idx) => (
                <div key={idx} style={{ display: "flex", gap: 8, marginBottom: 12, alignItems: "flex-start" }}>
                  <div style={{ flex: 1 }}>
                    <TextInput
                      value={item.name}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateItem(idx, "name", e.target.value)}
                      placeholder={`Item ${idx + 1} name`}
                      style={{ marginBottom: 4 }}
                    />
                    <TextInput
                      value={item.description}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateItem(idx, "description", e.target.value)}
                      placeholder="Optional description"
                      style={{ fontSize: 13, padding: "7px 12px", marginBottom: 0 }}
                    />
                  </div>
                  {items.length > 1 && (
                    <button
                      onClick={() => removeItem(idx)}
                      style={{
                        background: "none",
                        border: "1px solid var(--border-default)",
                        borderRadius: 8,
                        padding: "8px 10px",
                        cursor: "pointer",
                        color: "var(--text-dim)",
                        fontSize: 14,
                        marginTop: 6,
                        transition: "color 0.15s, border-color 0.15s",
                      }}
                      title="Remove item"
                    >
                      \u2715
                    </button>
                  )}
                </div>
              ))}
            </Card>

            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button className="btn-ghost" onClick={() => setSelectedType(null)} style={{ padding: "10px 20px", fontSize: 14 }}>
                Back
              </button>
              <button className="btn-primary" onClick={handleSubmit} disabled={loading} style={{ padding: "10px 24px", fontSize: 14 }}>
                {loading ? "Creating\u2026" : "Create Framework"}
              </button>
            </div>
          </>
        )}
      </div>
      <Footer onContact={() => onNavigate("contact")} onNavigate={onNavigate} />
    </div>
  );
}
