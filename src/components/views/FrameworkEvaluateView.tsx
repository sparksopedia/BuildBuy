"use client";

import { useState } from "react";
import { Card, FieldLabel, TextInput } from "@/components/Primitives";
import Footer from "@/components/Footer";
import { FRAMEWORK_TYPES, type FrameworkType, computeScore } from "@/lib/framework-types";
import { STAKEHOLDER_ROLES } from "@/lib/constants";

interface FrameworkItem {
  id: string;
  name: string;
  description?: string;
}

interface FrameworkEvaluateViewProps {
  framework: {
    id: string;
    type: FrameworkType;
    title: string;
    description?: string;
    org?: string;
    items: FrameworkItem[];
  };
  onNavigate: (view: string) => void;
}

type Scores = Record<string, Record<string, number | string>>;

export default function FrameworkEvaluateView({ framework, onNavigate }: FrameworkEvaluateViewProps) {
  const typeDef = FRAMEWORK_TYPES[framework.type];
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [scores, setScores] = useState<Scores>(() => {
    const init: Scores = {};
    for (const item of framework.items) {
      init[item.id] = {};
    }
    return init;
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  function setItemScore(itemId: string, dimId: string, value: number | string) {
    setScores((prev) => ({
      ...prev,
      [itemId]: { ...prev[itemId], [dimId]: value },
    }));
  }

  function isComplete(): boolean {
    if (!name.trim()) return false;
    for (const item of framework.items) {
      const itemScores = scores[item.id] || {};
      for (const dim of typeDef.dimensions) {
        if (itemScores[dim.id] === undefined || itemScores[dim.id] === "") return false;
      }
    }
    return true;
  }

  async function handleSubmit() {
    if (!isComplete()) return;
    setSubmitting(true);
    setError("");
    try {
      const itemScores = framework.items.map((item) => ({
        itemId: item.id,
        scores: scores[item.id],
      }));
      const res = await fetch("/api/frameworks/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          frameworkId: framework.id,
          respondentName: name.trim(),
          respondentRole: role,
          itemScores,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Submission failed");
        setSubmitting(false);
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setSubmitting(false);
  }

  if (submitted) {
    return (
      <div style={{ minHeight: "100vh", fontFamily: "var(--font-body)" }}>
        <div style={{ maxWidth: 640, margin: "0 auto", padding: "60px 16px 40px" }}>
          <Card style={{ textAlign: "center", padding: "48px 28px" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>&#10003;</div>
            <h2 style={{ fontFamily: "var(--font-heading)", fontSize: 24, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 8px" }}>
              Response Submitted
            </h2>
            <p style={{ fontSize: 15, color: "var(--text-muted)", margin: "0 0 24px" }}>
              Your scores for <strong>{framework.title}</strong> have been recorded. Thank you, {name}!
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <button className="btn-primary" onClick={() => onNavigate(`framework-results/${framework.id}`)}>
                View Results
              </button>
              <button className="btn-ghost" onClick={() => onNavigate("home")}>
                Back to Home
              </button>
            </div>
          </Card>
        </div>
        <Footer onContact={() => onNavigate("contact")} onNavigate={onNavigate} />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", fontFamily: "var(--font-body)" }}>
      <div style={{ maxWidth: 740, margin: "0 auto", padding: "32px 16px 40px" }}>
        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <button
            className="nav-back"
            onClick={() => onNavigate("home")}
            style={{ background: "none", border: "none", fontSize: 13, color: "var(--text-dim)", cursor: "pointer", padding: 0, marginBottom: 12 }}
          >
            &larr; Back
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <span style={{
              fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700,
              background: "var(--badge-bg)", color: "var(--badge-text)",
              padding: "3px 8px", borderRadius: 4, letterSpacing: 0.5,
            }}>
              {typeDef.name}
            </span>
            {framework.org && (
              <span style={{ fontSize: 12, color: "var(--text-dim)" }}>{framework.org}</span>
            )}
          </div>
          <h1 style={{ fontFamily: "var(--font-heading)", fontSize: 28, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 6px" }}>
            {framework.title}
          </h1>
          {framework.description && (
            <p style={{ fontSize: 14, color: "var(--text-muted)", margin: 0, lineHeight: 1.6 }}>
              {framework.description}
            </p>
          )}
        </div>

        {/* Name and Role */}
        <Card>
          <FieldLabel>Your Name</FieldLabel>
          <TextInput
            value={name}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
            placeholder="Enter your name"
            autoComplete="name"
            style={{ marginBottom: 16 }}
          />
          <FieldLabel>
            Your Role / Department{" "}
            <span style={{ fontWeight: 400, color: "var(--text-dim)", fontSize: 11 }}>(optional)</span>
          </FieldLabel>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            style={{
              width: "100%", padding: "10px 12px", borderRadius: 8, fontSize: 14,
              border: "1px solid var(--border-default)", background: "var(--bg-input)",
              color: role ? "var(--text-primary)" : "var(--text-muted)",
              fontFamily: "var(--font-body)", cursor: "pointer",
            }}
          >
            <option value="">Select your department…</option>
            {STAKEHOLDER_ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </Card>

        {/* Instructions */}
        <div style={{
          padding: "10px 14px", borderRadius: 9, fontSize: 13,
          background: "var(--bg-info)", border: "1px solid var(--bg-info-border)",
          color: "var(--badge-text)", marginBottom: 20,
        }}>
          Score each item below on the <strong>{typeDef.name}</strong> dimensions. {typeDef.description}
        </div>

        {error && (
          <div style={{
            padding: "10px 14px", borderRadius: 8,
            background: "var(--bg-error)", border: "1px solid var(--bg-error-border)",
            color: "var(--error-text)", fontSize: 13, marginBottom: 16,
          }}>
            {error}
          </div>
        )}

        {/* Items */}
        {framework.items.map((item, idx) => (
          <Card key={item.id} style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 12 }}>
              <span style={{
                fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700,
                color: "var(--text-dim)", minWidth: 24,
              }}>
                {idx + 1}.
              </span>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 600, color: "var(--text-primary)", margin: 0 }}>
                  {item.name}
                </h3>
                {item.description && (
                  <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "4px 0 0", lineHeight: 1.5 }}>
                    {item.description}
                  </p>
                )}
              </div>
            </div>

            <DimensionInputs
              type={framework.type}
              itemId={item.id}
              itemScores={scores[item.id] || {}}
              onScore={setItemScore}
            />

            <ScorePreview type={framework.type} itemScores={scores[item.id] || {}} />
          </Card>
        ))}

        {/* Submit */}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button className="btn-ghost" onClick={() => onNavigate("home")}>Cancel</button>
          <button className="btn-primary" onClick={handleSubmit} disabled={!isComplete() || submitting}>
            {submitting ? "Submitting\u2026" : "Submit Scores"}
          </button>
        </div>
      </div>
      <Footer onContact={() => onNavigate("contact")} onNavigate={onNavigate} />
    </div>
  );
}

function DimensionInputs({
  type,
  itemId,
  itemScores,
  onScore,
}: {
  type: FrameworkType;
  itemId: string;
  itemScores: Record<string, number | string>;
  onScore: (itemId: string, dimId: string, value: number | string) => void;
}) {
  const typeDef = FRAMEWORK_TYPES[type];

  if (type === "moscow") {
    const dim = typeDef.dimensions[0];
    const options = "options" in dim ? dim.options : [];
    const colors: Record<string, string> = {
      Must: "#DC2626",
      Should: "#4F46E5",
      Could: "#2563EB",
      "Won't": "#64748B",
    };
    return (
      <div>
        <FieldLabel>{dim.name}</FieldLabel>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => onScore(itemId, dim.id, opt)}
              style={{
                padding: "8px 18px",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "var(--font-body)",
                border: itemScores[dim.id] === opt
                  ? `2px solid ${colors[opt] || "var(--brand-navy)"}`
                  : "2px solid var(--border-default)",
                background: itemScores[dim.id] === opt
                  ? `${colors[opt] || "var(--brand-navy)"}15`
                  : "var(--bg-card)",
                color: itemScores[dim.id] === opt
                  ? opt === "Should" ? "var(--brand-accent)" : colors[opt] || "var(--brand-navy)"
                  : "var(--text-secondary)",
                transition: "all 0.15s",
              }}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (type === "kano") {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {typeDef.dimensions.map((dim) => {
          const options = "options" in dim ? dim.options : [];
          return (
            <div key={dim.id}>
              <FieldLabel>{dim.name}</FieldLabel>
              <select
                value={(itemScores[dim.id] as string) || ""}
                onChange={(e) => onScore(itemId, dim.id, e.target.value)}
                style={{
                  display: "block", width: "100%", padding: "10px 14px",
                  border: "1.5px solid var(--border-default)", borderRadius: 9,
                  fontSize: 14, color: "var(--text-primary)", background: "var(--bg-input)",
                  fontFamily: "var(--font-body)", cursor: "pointer",
                }}
              >
                <option value="">Select&hellip;</option>
                {options.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          );
        })}
      </div>
    );
  }

  if (type === "rice") {
    const impactLabels: Record<number, string> = { 0.25: "Minimal", 0.5: "Low", 1: "Medium", 2: "High", 3: "Massive" };
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {/* Reach */}
        <div>
          <FieldLabel>Reach (users/quarter)</FieldLabel>
          <TextInput
            type="number"
            min={1}
            max={10000}
            step={100}
            value={itemScores.reach ?? ""}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onScore(itemId, "reach", Number(e.target.value))}
            placeholder="e.g. 1000"
            style={{ marginBottom: 0 }}
          />
        </div>
        {/* Impact */}
        <div>
          <FieldLabel>Impact</FieldLabel>
          <select
            value={itemScores.impact ?? ""}
            onChange={(e) => onScore(itemId, "impact", Number(e.target.value))}
            style={{
              display: "block", width: "100%", padding: "10px 14px",
              border: "1.5px solid var(--border-default)", borderRadius: 9,
              fontSize: 14, color: "var(--text-primary)", background: "var(--bg-input)",
              fontFamily: "var(--font-body)", cursor: "pointer",
            }}
          >
            <option value="">Select&hellip;</option>
            {[0.25, 0.5, 1, 2, 3].map((v) => (
              <option key={v} value={v}>{impactLabels[v]} ({v}x)</option>
            ))}
          </select>
        </div>
        {/* Confidence */}
        <div>
          <FieldLabel>Confidence %</FieldLabel>
          <select
            value={itemScores.confidence ?? ""}
            onChange={(e) => onScore(itemId, "confidence", Number(e.target.value))}
            style={{
              display: "block", width: "100%", padding: "10px 14px",
              border: "1.5px solid var(--border-default)", borderRadius: 9,
              fontSize: 14, color: "var(--text-primary)", background: "var(--bg-input)",
              fontFamily: "var(--font-body)", cursor: "pointer",
            }}
          >
            <option value="">Select&hellip;</option>
            {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((v) => (
              <option key={v} value={v}>{v}%</option>
            ))}
          </select>
        </div>
        {/* Effort */}
        <div>
          <FieldLabel>Effort (person-months)</FieldLabel>
          <TextInput
            type="number"
            min={0.5}
            max={24}
            step={0.5}
            value={itemScores.effort ?? ""}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onScore(itemId, "effort", Number(e.target.value))}
            placeholder="e.g. 3"
            style={{ marginBottom: 0 }}
          />
        </div>
      </div>
    );
  }

  // Numeric button-row dimensions: value-effort, eisenhower, ice, cost-of-delay
  return (
    <div style={{ display: "grid", gridTemplateColumns: typeDef.dimensions.length <= 2 ? "1fr 1fr" : "1fr", gap: 14 }}>
      {typeDef.dimensions.map((dim) => {
        if ("options" in dim) return null;
        const min = dim.min;
        const max = dim.max;
        const step = ("step" in dim ? dim.step : 1) as number;

        if (max - min > 10) {
          return (
            <div key={dim.id}>
              <FieldLabel>{dim.name}</FieldLabel>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <TextInput
                  type="number"
                  min={min}
                  max={max}
                  step={step}
                  value={itemScores[dim.id] ?? ""}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => onScore(itemId, dim.id, Number(e.target.value))}
                  placeholder={`${min}-${max}`}
                  style={{ marginBottom: 0, maxWidth: 120 }}
                />
                <span style={{ fontSize: 12, color: "var(--text-dim)" }}>
                  {min} &ndash; {max}
                </span>
              </div>
            </div>
          );
        }

        const buttons: number[] = [];
        for (let v = min; v <= max; v += step) buttons.push(v);

        return (
          <div key={dim.id}>
            <FieldLabel>{dim.name}</FieldLabel>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              {buttons.map((v) => (
                <button
                  key={v}
                  onClick={() => onScore(itemId, dim.id, v)}
                  style={{
                    width: 36, height: 36,
                    borderRadius: 8,
                    fontSize: 13, fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: "var(--font-mono)",
                    border: itemScores[dim.id] === v
                      ? "2px solid var(--brand-navy)"
                      : "1.5px solid var(--border-default)",
                    background: itemScores[dim.id] === v
                      ? "var(--brand-navy)"
                      : "var(--bg-card)",
                    color: itemScores[dim.id] === v
                      ? "var(--bg-card)"
                      : "var(--text-secondary)",
                    transition: "all 0.12s",
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ScorePreview({ type, itemScores }: { type: FrameworkType; itemScores: Record<string, number | string> }) {
  const typeDef = FRAMEWORK_TYPES[type];
  const allFilled = typeDef.dimensions.every((d) => itemScores[d.id] !== undefined && itemScores[d.id] !== "");
  if (!allFilled) return null;

  const score = computeScore(type, itemScores);
  if (score === null) {
    if (type === "value-effort") {
      const v = itemScores.value as number;
      const e = itemScores.effort as number;
      const quadrant = v >= 3 && e <= 3 ? "Quick Win" : v >= 3 && e > 3 ? "Major Project" : v < 3 && e <= 3 ? "Fill-In" : "Avoid";
      return (
        <div style={{ marginTop: 10, padding: "6px 12px", borderRadius: 6, background: "var(--bg-card-alt)", fontSize: 12, color: "var(--text-muted)" }}>
          Quadrant: <strong style={{ color: "var(--text-primary)" }}>{quadrant}</strong>
        </div>
      );
    }
    if (type === "eisenhower") {
      const u = itemScores.urgent as number;
      const i = itemScores.important as number;
      const quadrant = u >= 3 && i >= 3 ? "Do First" : u < 3 && i >= 3 ? "Schedule" : u >= 3 && i < 3 ? "Delegate" : "Eliminate";
      return (
        <div style={{ marginTop: 10, padding: "6px 12px", borderRadius: 6, background: "var(--bg-card-alt)", fontSize: 12, color: "var(--text-muted)" }}>
          Quadrant: <strong style={{ color: "var(--text-primary)" }}>{quadrant}</strong>
        </div>
      );
    }
    return null;
  }

  const labels: Record<string, string> = {
    ice: "ICE Score",
    rice: "RICE Score",
    moscow: "Priority",
    kano: "Category",
    "cost-of-delay": "WSJF Score",
  };

  return (
    <div style={{ marginTop: 10, padding: "6px 12px", borderRadius: 6, background: "var(--bg-card-alt)", fontSize: 12, color: "var(--text-muted)" }}>
      {labels[type] || "Score"}: <strong style={{ color: "var(--text-primary)", fontFamily: typeof score === "number" ? "var(--font-mono)" : undefined }}>{score}</strong>
    </div>
  );
}
