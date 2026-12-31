"use client";

import { track } from "@/lib/track";
import { useState } from "react";
import { Card, FieldLabel, TextInput } from "@/components/Primitives";
import Footer from "@/components/Footer";
import { FRAMEWORK_TYPES, type FrameworkType } from "@/lib/framework-types";

interface FrameworkItem {
  id: string;
  name: string;
  description: string | null;
  sort_order: number;
}

interface Framework {
  id: string;
  type: FrameworkType;
  title: string;
  description: string | null;
  org: string | null;
  author_name: string;
  has_password?: boolean;
  is_owner?: boolean;
  items: FrameworkItem[];
}

interface FrameworkManageViewProps {
  framework: Framework;
  onNavigate: (view: string) => void;
  onFrameworkUpdated: (fw: Framework) => void;
}

interface ItemDraft {
  id?: string;
  name: string;
  description: string;
}

export default function FrameworkManageView({ framework, onNavigate, onFrameworkUpdated }: FrameworkManageViewProps) {
  const [title, setTitle] = useState(framework.title);
  const [description, setDescription] = useState(framework.description || "");
  const [org, setOrg] = useState(framework.org || "");
  const [items, setItems] = useState<ItemDraft[]>(
    framework.items.map((it) => ({ id: it.id, name: it.name, description: it.description || "" }))
  );
  const [password, setPassword] = useState("");
  const [removePassword, setRemovePassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);

  const fwType = FRAMEWORK_TYPES[framework.type];
  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/#framework-evaluate/${framework.id}` : "";
  const resultsUrl = typeof window !== "undefined" ? `${window.location.origin}/#framework-results/${framework.id}` : "";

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

  function moveItem(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[idx], next[target]] = [next[target], next[idx]];
    setItems(next);
  }

  async function handleSave() {
    const validItems = items.filter((it) => it.name.trim());
    if (!title.trim()) { setErr("Title is required"); return; }
    if (validItems.length === 0) { setErr("Add at least one item"); return; }

    setSaving(true);
    setErr("");
    setMsg("");
    try {
      const res = await fetch("/api/frameworks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          id: framework.id,
          title: title.trim(),
          description: description.trim() || undefined,
          org: org.trim() || undefined,
          password: removePassword ? null : password.trim() || undefined,
          items: validItems.map((it) => ({
            id: it.id,
            name: it.name.trim(),
            description: it.description.trim() || undefined,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Failed to save");
      } else {
        setMsg("Changes saved");
        setPassword("");
        setRemovePassword(false);
        onFrameworkUpdated(data.framework);
        setTimeout(() => setMsg(""), 3000);
      }
    } catch {
      setErr("Something went wrong");
    }
    setSaving(false);
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/frameworks?id=${framework.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        onNavigate("dashboard");
      } else {
        const data = await res.json();
        setErr(data.error || "Failed to delete");
      }
    } catch {
      setErr("Something went wrong");
    }
    setDeleting(false);
  }

  const hasChanges =
    password.trim() !== "" ||
    removePassword ||
    title !== framework.title ||
    description !== (framework.description || "") ||
    org !== (framework.org || "") ||
    JSON.stringify(items.map((it) => ({ id: it.id, name: it.name, description: it.description }))) !==
      JSON.stringify(framework.items.map((it) => ({ id: it.id, name: it.name, description: it.description || "" })));

  if (framework.is_owner === false) {
    return (
      <div style={{ minHeight: "100vh", maxWidth: 480, margin: "0 auto", padding: "64px 16px", textAlign: "center" }}>
        <p style={{ fontSize: 15, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 20 }}>
          Only the person who created this framework can manage it. Sign in with that account to make changes.
        </p>
        <button className="btn-primary" onClick={() => onNavigate("home")}>Go home</button>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", fontFamily: "var(--font-body)" }}>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "32px 16px 40px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
          <button
            onClick={() => onNavigate("dashboard")}
            style={{ fontSize: 13, color: "var(--text-muted)", background: "none", border: "none" }}
          >
            &larr; Dashboard
          </button>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontFamily: "var(--font-heading)", fontSize: 20, fontWeight: 600, color: "var(--text-primary)", margin: 0 }}>
              Manage Framework
            </h1>
            <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
              {fwType?.name} &middot; Code: <strong style={{ fontFamily: "var(--font-mono)", letterSpacing: 1 }}>{framework.id}</strong>
            </div>
          </div>
        </div>

        {/* Share & View Links */}
        <Card style={{ marginBottom: 20, background: "var(--bg-info)", border: "1px solid var(--bg-info-border)" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <button
              className="btn-primary"
              onClick={() => { navigator.clipboard.writeText(shareUrl); track("share_link_copied"); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
              style={{ padding: "8px 16px", fontSize: 12 }}
            >
              {copied ? "Copied!" : "Copy Evaluation Link"}
            </button>
            <button
              className="btn-outline"
              onClick={() => onNavigate(`framework-results/${framework.id}`)}
              style={{ padding: "8px 16px", fontSize: 12 }}
            >
              View Results
            </button>
            <button
              className="btn-outline"
              onClick={() => onNavigate(`framework-evaluate/${framework.id}`)}
              style={{ padding: "8px 16px", fontSize: 12 }}
            >
              Preview Evaluation
            </button>
          </div>
        </Card>

        {/* Metadata */}
        <Card style={{ marginBottom: 20 }}>
          <h2 style={{ fontFamily: "var(--font-heading)", fontSize: 16, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 16px" }}>
            Details
          </h2>
          <FieldLabel>Title</FieldLabel>
          <TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Framework title" />

          <FieldLabel>Description <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0, color: "var(--text-muted)", fontSize: 11 }}>(optional)</span></FieldLabel>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what this framework is evaluating"
            rows={3}
            style={{
              display: "block", width: "100%", padding: "10px 14px",
              border: "1.5px solid var(--border-default)", borderRadius: 9,
              fontSize: 14, color: "var(--text-primary)", background: "var(--bg-input)",
              lineHeight: 1.6, resize: "vertical", marginBottom: 16, fontFamily: "var(--font-body)",
            }}
          />

          <FieldLabel>Organization <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0, color: "var(--text-muted)", fontSize: 11 }}>(optional)</span></FieldLabel>
          <TextInput value={org} onChange={(e) => setOrg(e.target.value)} placeholder="e.g. Acme Corp" />
        </Card>

        <Card style={{ marginBottom: 20 }}>
          <h2 style={{ fontFamily: "var(--font-heading)", fontSize: 16, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 6px" }}>
            Results password
          </h2>
          <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "0 0 14px", lineHeight: 1.5 }}>
            {framework.has_password ? "Others need a password to view results." : "Anyone with the code can view results."} Anyone with the code can still submit scores.
          </p>
          <FieldLabel>{framework.has_password ? "New password" : "Set a password"}</FieldLabel>
          <TextInput
            type="password"
            autoComplete="new-password"
            aria-label={framework.has_password ? "New password" : "Set a password"}
            value={password}
            disabled={removePassword}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={framework.has_password ? "Leave blank to keep the current one" : "Leave blank for no password"}
          />
          {framework.has_password && (
            <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, color: "var(--text-secondary)" }}>
              <input type="checkbox" checked={removePassword} onChange={(e) => { setRemovePassword(e.target.checked); setPassword(""); }} />
              Remove the password
            </label>
          )}
        </Card>

        {/* Items */}
        <Card style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h2 style={{ fontFamily: "var(--font-heading)", fontSize: 16, fontWeight: 600, color: "var(--text-primary)", margin: 0 }}>
              Items to Prioritize
            </h2>
            <button className="btn-outline" onClick={addItem} style={{ padding: "6px 14px", fontSize: 12 }}>
              + Add Item
            </button>
          </div>
          <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: -12, marginBottom: 16, lineHeight: 1.5 }}>
            These are the items participants will score using the {fwType?.name} framework.
          </p>

          {items.map((item, idx) => (
            <div
              key={idx}
              style={{
                border: "1.5px solid var(--border-default)", borderRadius: 10,
                padding: 14, marginBottom: 10, background: "var(--bg-card)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)" }}>Item {idx + 1}</span>
                <div style={{ display: "flex", gap: 4 }}>
                  <button
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    style={{ background: "none", border: "1px solid var(--border-default)", borderRadius: 6, padding: "2px 8px", fontSize: 12, color: "var(--text-muted)" }}
                  >
                    &uarr;
                  </button>
                  <button
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === items.length - 1}
                    style={{ background: "none", border: "1px solid var(--border-default)", borderRadius: 6, padding: "2px 8px", fontSize: 12, color: "var(--text-muted)" }}
                  >
                    &darr;
                  </button>
                  {items.length > 1 && (
                    <button
                      onClick={() => removeItem(idx)}
                      style={{ background: "none", border: "1px solid var(--bg-error-border)", borderRadius: 6, padding: "2px 8px", fontSize: 12, color: "var(--error-text)" }}
                    >
                      &times;
                    </button>
                  )}
                </div>
              </div>
              <input
                type="text"
                value={item.name}
                onChange={(e) => updateItem(idx, "name", e.target.value)}
                placeholder="Item name"
                style={{
                  display: "block", width: "100%", padding: "8px 12px",
                  border: "1.5px solid var(--border-default)", borderRadius: 7,
                  fontSize: 14, color: "var(--text-primary)", background: "var(--bg-input)",
                  marginBottom: 6, fontFamily: "var(--font-body)",
                }}
              />
              <input
                type="text"
                value={item.description}
                onChange={(e) => updateItem(idx, "description", e.target.value)}
                placeholder="Description (optional)"
                style={{
                  display: "block", width: "100%", padding: "8px 12px",
                  border: "1.5px solid var(--border-default)", borderRadius: 7,
                  fontSize: 13, color: "var(--text-secondary)", background: "var(--bg-input)",
                  fontFamily: "var(--font-body)",
                }}
              />
            </div>
          ))}
        </Card>

        {/* Actions */}
        {err && (
          <div style={{ background: "var(--bg-error)", border: "1px solid var(--bg-error-border)", borderRadius: 9, padding: "10px 14px", fontSize: 13, color: "var(--error-text)", marginBottom: 16 }}>
            {err}
          </div>
        )}
        {msg && (
          <div style={{ background: "var(--bg-info)", border: "1px solid var(--bg-info-border)", borderRadius: 9, padding: "10px 14px", fontSize: 13, color: "var(--brand-blue)", marginBottom: 16 }}>
            {msg}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
          <button
            className="btn-primary"
            onClick={handleSave}
            disabled={saving || !hasChanges}
            style={{ padding: "10px 24px", fontSize: 14 }}
          >
            {saving ? "Saving\u2026" : "Save Changes"}
          </button>

          {!confirmDelete ? (
            <button
              onClick={() => setConfirmDelete(true)}
              style={{
                background: "none", border: "1px solid var(--bg-error-border)",
                borderRadius: 9, padding: "10px 20px", fontSize: 13,
                color: "var(--error-text)", fontWeight: 600,
              }}
            >
              Delete Framework
            </button>
          ) : (
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span style={{ fontSize: 13, color: "var(--error-text)", fontWeight: 600 }}>Are you sure?</span>
              <button
                onClick={handleDelete}
                disabled={deleting}
                style={{
                  background: "var(--error-text)", border: "none",
                  borderRadius: 7, padding: "8px 16px", fontSize: 12,
                  color: "#fff", fontWeight: 600,
                }}
              >
                {deleting ? "Deleting\u2026" : "Yes, Delete"}
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="btn-outline"
                style={{ padding: "8px 16px", fontSize: 12 }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
      <Footer onContact={() => onNavigate("contact")} onNavigate={onNavigate} />
    </div>
  );
}
