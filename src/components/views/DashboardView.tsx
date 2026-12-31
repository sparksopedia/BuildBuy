"use client";

import { track } from "@/lib/track";
import { useState, useEffect, useCallback } from "react";
import { Card, FieldLabel, TextInput } from "@/components/Primitives";
import Footer from "@/components/Footer";

interface User {
  id: string;
  email: string;
  name: string;
}

interface DimStats {
  mean: number;
  stdDev: number;
  count: number;
}

interface RubricStat {
  id: string;
  title: string;
  description: string;
  org: string;
  createdAt: string;
  responseCount: number;
  hasPassword: boolean;
  stats: {
    overall: DimStats;
    fleissKappa: number | null;
    dimensions: Record<string, DimStats>;
  };
}

interface ClaimableRubric {
  id: string;
  title: string;
  author_name: string;
  created_at: string;
  response_count: number;
}

interface DashboardViewProps {
  user: User;
  onNavigate: (view: string) => void;
  onLogout: () => void;
  onUserUpdate: (user: User) => void;
}

interface FrameworkStat {
  id: string;
  type: string;
  title: string;
  description: string;
  org: string;
  created_at: string;
  response_count: number;
  item_count: number;
  respondent_count: number;
}

type DashTab = "rubrics" | "frameworks" | "settings";

const s = {
  page: {
    maxWidth: 900,
    margin: "0 auto",
    padding: "0 16px 40px",
    fontFamily: "var(--font-body)",
  },
  header: {
    display: "flex" as const,
    justifyContent: "space-between" as const,
    alignItems: "center" as const,
    padding: "20px 0",
    flexWrap: "wrap" as const,
    gap: 12,
  },
  headerLeft: { display: "flex" as const, alignItems: "center" as const, gap: 12 },
  logoBadge: {
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    background: "var(--brand-navy)",
    color: "var(--bg-card)",
    padding: "3px 8px",
    borderRadius: 4,
    letterSpacing: 1,
    cursor: "pointer",
  },
  greeting: {
    fontFamily: "var(--font-heading)",
    fontSize: 22,
    fontWeight: 600,
    color: "var(--text-primary)",
    margin: 0,
  },
  tabBar: {
    display: "flex" as const,
    gap: 0,
    borderBottom: "2px solid var(--border-light)",
    marginBottom: 24,
  },
  statGrid: {
    display: "grid" as const,
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    background: "var(--bg-card)",
    borderRadius: 12,
    padding: "16px 20px",
    boxShadow: "var(--shadow-card)",
  },
  statValue: {
    fontSize: 28,
    fontWeight: 700,
    color: "var(--text-primary)",
    fontFamily: "var(--font-mono)",
  },
  statLabel: {
    fontSize: 11,
    fontWeight: 600,
    color: "var(--text-muted)",
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
    marginTop: 4,
  },
  rubricRow: {
    display: "flex" as const,
    justifyContent: "space-between" as const,
    alignItems: "center" as const,
    padding: "14px 16px",
    borderBottom: "1px solid var(--border-light)",
    cursor: "pointer",
    borderRadius: 8,
    transition: "background 0.15s",
    flexWrap: "wrap" as const,
    gap: 8,
  },
  rubricTitle: {
    fontSize: 15,
    fontWeight: 600,
    color: "var(--text-primary)",
    margin: 0,
  },
  rubricMeta: {
    fontSize: 12,
    color: "var(--text-muted)",
    display: "flex" as const,
    gap: 12,
    flexWrap: "wrap" as const,
  },
  badge: {
    display: "inline-block",
    padding: "2px 8px",
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 600,
    background: "var(--badge-bg)",
    color: "var(--badge-text)",
  },
  kappaLabel: (val: number | null) => {
    if (val === null) return { background: "var(--bg-card-alt)", color: "var(--text-dim)" };
    if (val >= 0.6) return { background: "#D1FAE5", color: "#065F46" };
    if (val >= 0.4) return { background: "#FEF3C7", color: "#92400E" };
    return { background: "#FEE2E2", color: "#991B1B" };
  },
  error: {
    padding: "10px 14px",
    borderRadius: 8,
    background: "var(--bg-error)",
    border: "1px solid var(--bg-error-border)",
    color: "var(--error-text)",
    fontSize: 13,
    marginBottom: 16,
  },
  success: {
    padding: "10px 14px",
    borderRadius: 8,
    background: "var(--bg-info)",
    border: "1px solid var(--bg-info-border)",
    color: "var(--badge-text)",
    fontSize: 13,
    marginBottom: 16,
  },
};

function formatKappa(val: number | null): string {
  if (val === null) return "N/A";
  if (val >= 0.8) return `${val.toFixed(2)} (excellent)`;
  if (val >= 0.6) return `${val.toFixed(2)} (good)`;
  if (val >= 0.4) return `${val.toFixed(2)} (fair)`;
  if (val >= 0.2) return `${val.toFixed(2)} (slight)`;
  return `${val.toFixed(2)} (poor)`;
}

const FRAMEWORK_TYPE_LABELS: Record<string, string> = {
  "value-effort": "Value vs. Effort",
  ice: "ICE",
  rice: "RICE",
  moscow: "MoSCoW",
  eisenhower: "Eisenhower",
  kano: "Kano",
  "cost-of-delay": "Cost of Delay",
};

export default function DashboardView({ user, onNavigate, onLogout, onUserUpdate }: DashboardViewProps) {
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    fetch("/api/auth/session", { credentials: "include", cache: "no-store" })
      .then((r) => r.json())
      .then((data) => setIsAdmin(data.isSuperAdmin === true))
      .catch(() => {});
  }, []);

  const [tab, setTab] = useState<DashTab>("rubrics");
  const [rubrics, setRubrics] = useState<RubricStat[]>([]);
  const [frameworks, setFrameworks] = useState<FrameworkStat[]>([]);
  const [claimable, setClaimable] = useState<ClaimableRubric[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, claimRes, fwRes] = await Promise.all([
        fetch("/api/dashboard", { credentials: "include", cache: "no-store" }),
        fetch("/api/auth/claim-rubrics", { credentials: "include", cache: "no-store" }),
        fetch("/api/frameworks/dashboard", { credentials: "include", cache: "no-store" }),
      ]);
      if (dashRes.ok) {
        const d = await dashRes.json();
        setRubrics(d.rubrics);
      }
      if (claimRes.ok) {
        const c = await claimRes.json();
        setClaimable(c.rubrics);
      }
      if (fwRes.ok) {
        const f = await fwRes.json();
        setFrameworks(f.frameworks);
      }
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const totalResponses = rubrics.reduce((n, r) => n + r.responseCount, 0);

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={s.headerLeft}>
          <span style={s.logoBadge} onClick={() => onNavigate("home")}>B/B</span>
          <h1 style={s.greeting}>My Build or Buy</h1>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button className="btn-primary" onClick={() => onNavigate("create")} style={{ padding: "8px 18px", fontSize: 13 }}>
            New Rubric
          </button>
          <button className="btn-outline" onClick={() => onNavigate("framework-create")} style={{ padding: "8px 18px", fontSize: 13 }}>
            New Framework
          </button>
          {isAdmin && (
            <button className="btn-outline" onClick={() => onNavigate("superadmin")} style={{ padding: "8px 18px", fontSize: 13 }}>
              Super Admin
            </button>
          )}
          <button className="btn-ghost" onClick={onLogout} style={{ padding: "8px 14px", fontSize: 13 }}>
            Sign Out
          </button>
        </div>
      </div>

      <div style={s.statGrid}>
        <div style={s.statCard}>
          <div style={s.statValue}>{rubrics.length}</div>
          <div style={s.statLabel}>Rubrics</div>
        </div>
        <div style={s.statCard}>
          <div style={s.statValue}>{frameworks.length}</div>
          <div style={s.statLabel}>Frameworks</div>
        </div>
        <div style={s.statCard}>
          <div style={s.statValue}>{totalResponses + frameworks.reduce((n, f) => n + f.response_count, 0)}</div>
          <div style={s.statLabel}>Total Responses</div>
        </div>
        <div style={s.statCard}>
          <div style={s.statValue}>
            {rubrics.filter((r) => r.responseCount > 0).length + frameworks.filter((f) => f.response_count > 0).length}
          </div>
          <div style={s.statLabel}>Active</div>
        </div>
      </div>

      <div style={s.tabBar}>
        <button
          className={`tab-btn ${tab === "rubrics" ? "tab-on" : ""}`}
          onClick={() => setTab("rubrics")}
        >
          Rubrics
        </button>
        <button
          className={`tab-btn ${tab === "frameworks" ? "tab-on" : ""}`}
          onClick={() => setTab("frameworks")}
        >
          Frameworks
        </button>
        <button
          className={`tab-btn ${tab === "settings" ? "tab-on" : ""}`}
          onClick={() => setTab("settings")}
        >
          Settings
        </button>
      </div>

      {tab === "rubrics" && (
        <RubricsPanel
          rubrics={rubrics}
          claimable={claimable}
          loading={loading}
          expanded={expanded}
          onToggle={(id) => setExpanded(expanded === id ? null : id)}
          onNavigate={onNavigate}
          onClaimed={loadData}
        />
      )}

      {tab === "frameworks" && (
        <FrameworksPanel frameworks={frameworks} loading={loading} onNavigate={onNavigate} />
      )}

      {tab === "settings" && (
        <SettingsPanel user={user} onUserUpdate={onUserUpdate} />
      )}

      <Footer onContact={() => onNavigate("contact")} onNavigate={onNavigate} />
    </div>
  );
}

function RubricsPanel({
  rubrics,
  claimable,
  loading,
  expanded,
  onToggle,
  onNavigate,
  onClaimed,
}: {
  rubrics: RubricStat[];
  claimable: ClaimableRubric[];
  loading: boolean;
  expanded: string | null;
  onToggle: (id: string) => void;
  onNavigate: (view: string) => void;
  onClaimed: () => void;
}) {
  const [claiming, setClaiming] = useState(false);

  async function claimAll() {
    setClaiming(true);
    await fetch("/api/auth/claim-rubrics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ rubricIds: claimable.map((r) => r.id) }),
    });
    await onClaimed();
    setClaiming(false);
  }

  if (loading) {
    return <p style={{ color: "var(--text-muted)", textAlign: "center", padding: 40 }}>Loading\u2026</p>;
  }

  return (
    <>
      {claimable.length > 0 && (
        <Card style={{ marginBottom: 20, background: "var(--bg-info)", border: "1px solid var(--bg-info-border)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <div>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>
                {claimable.length} rubric{claimable.length > 1 ? "s" : ""} match your name
              </p>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--text-muted)" }}>
                Claim them to manage from your dashboard
              </p>
            </div>
            <button className="btn-primary" onClick={claimAll} disabled={claiming} style={{ padding: "8px 18px", fontSize: 13 }}>
              {claiming ? "Claiming\u2026" : "Claim All"}
            </button>
          </div>
        </Card>
      )}

      {rubrics.length === 0 && claimable.length === 0 && (
        <Card>
          <div style={{ textAlign: "center", padding: "32px 0" }}>
            <p style={{ fontSize: 18, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 8px" }}>No rubrics yet</p>
            <p style={{ fontSize: 14, color: "var(--text-muted)", margin: "0 0 20px" }}>
              Create your first build-or-buy rubric to get started
            </p>
            <button className="btn-primary" onClick={() => onNavigate("create")}>
              Create a Rubric
            </button>
          </div>
        </Card>
      )}

      {rubrics.map((r) => (
        <Card key={r.id} style={{ padding: 0, marginBottom: 12, overflow: "hidden" }}>
          <div
            style={s.rubricRow}
            className="rubric-row"
            onClick={() => onToggle(r.id)}
            role="button"
            tabIndex={0}
            aria-expanded={expanded === r.id}
          >
            <div style={{ flex: 1, minWidth: 200 }}>
              <p style={s.rubricTitle}>{r.title}</p>
              <div style={s.rubricMeta}>
                <span>Code: <strong>{r.id}</strong></span>
                <span>{r.responseCount} response{r.responseCount !== 1 ? "s" : ""}</span>
                <span>{new Date(r.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              {r.responseCount >= 2 && (
                <span style={{ ...s.badge, ...s.kappaLabel(r.stats.fleissKappa) }}>
                  \u03BA {formatKappa(r.stats.fleissKappa)}
                </span>
              )}
              <span style={s.badge}>
                \u03BC {r.stats.overall.mean || "\u2014"} &middot; \u03C3 {r.stats.overall.stdDev || "\u2014"}
              </span>
              <span style={{ color: "var(--text-dim)", fontSize: 16 }}>
                {expanded === r.id ? "\u25B2" : "\u25BC"}
              </span>
            </div>
          </div>

          {expanded === r.id && (
            <div style={{ padding: "0 16px 16px", borderTop: "1px solid var(--border-light)" }}>
              <div style={{ display: "flex", gap: 8, margin: "12px 0", flexWrap: "wrap" }}>
                <button className="btn-outline" onClick={() => onNavigate(`results/${r.id}`)} style={{ padding: "6px 14px", fontSize: 12 }}>
                  View Results
                </button>
                <button className="btn-outline" onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/#evaluate/${r.id}`); track("share_link_copied"); }} style={{ padding: "6px 14px", fontSize: 12 }}>
                  Copy Share Link
                </button>
              </div>
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                <p style={{ margin: "8px 0 4px", fontWeight: 600, color: "var(--text-secondary)" }}>Score Overview</p>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                  <thead>
                    <tr style={{ textAlign: "left" }}>
                      <th style={{ padding: "6px 8px", borderBottom: "1px solid var(--border-default)", color: "var(--text-muted)", fontWeight: 600 }}>Dimension</th>
                      <th style={{ padding: "6px 8px", borderBottom: "1px solid var(--border-default)", color: "var(--text-muted)", fontWeight: 600, textAlign: "right" }}>Mean</th>
                      <th style={{ padding: "6px 8px", borderBottom: "1px solid var(--border-default)", color: "var(--text-muted)", fontWeight: 600, textAlign: "right" }}>Std Dev</th>
                      <th style={{ padding: "6px 8px", borderBottom: "1px solid var(--border-default)", color: "var(--text-muted)", fontWeight: 600, textAlign: "right" }}>Ratings</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(r.stats.dimensions).map(([dimId, ds]) => (
                      <tr key={dimId}>
                        <td style={{ padding: "5px 8px", borderBottom: "1px solid var(--border-light)" }}>{dimId}</td>
                        <td style={{ padding: "5px 8px", borderBottom: "1px solid var(--border-light)", textAlign: "right", fontFamily: "var(--font-mono)" }}>{ds.mean || "\u2014"}</td>
                        <td style={{ padding: "5px 8px", borderBottom: "1px solid var(--border-light)", textAlign: "right", fontFamily: "var(--font-mono)" }}>{ds.stdDev || "\u2014"}</td>
                        <td style={{ padding: "5px 8px", borderBottom: "1px solid var(--border-light)", textAlign: "right" }}>{ds.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div style={{ marginTop: 12, display: "flex", gap: 20, flexWrap: "wrap" }}>
                  <span>Overall: <strong>\u03BC {r.stats.overall.mean}</strong> &middot; <strong>\u03C3 {r.stats.overall.stdDev}</strong></span>
                  {r.stats.fleissKappa !== null && (
                    <span>Fleiss&apos; \u03BA: <strong>{formatKappa(r.stats.fleissKappa)}</strong></span>
                  )}
                </div>
              </div>
            </div>
          )}
        </Card>
      ))}
    </>
  );
}

function FrameworksPanel({
  frameworks,
  loading,
  onNavigate,
}: {
  frameworks: FrameworkStat[];
  loading: boolean;
  onNavigate: (view: string) => void;
}) {
  if (loading) {
    return <p style={{ color: "var(--text-muted)", textAlign: "center", padding: 40 }}>Loading&hellip;</p>;
  }

  if (frameworks.length === 0) {
    return (
      <Card>
        <div style={{ textAlign: "center", padding: "32px 0" }}>
          <p style={{ fontSize: 18, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 8px" }}>No frameworks yet</p>
          <p style={{ fontSize: 14, color: "var(--text-muted)", margin: "0 0 20px" }}>
            Create your first prioritization framework to get started
          </p>
          <button className="btn-primary" onClick={() => onNavigate("framework-create")}>
            Create a Framework
          </button>
        </div>
      </Card>
    );
  }

  return (
    <>
      {frameworks.map((fw) => (
        <Card key={fw.id} style={{ padding: 0, marginBottom: 12, overflow: "hidden" }}>
          <div
            style={{ ...s.rubricRow, cursor: "pointer" }}
            className="rubric-row"
            onClick={() => onNavigate(`framework-results/${fw.id}`)}
            role="button"
            tabIndex={0}
          >
            <div style={{ flex: 1, minWidth: 200 }}>
              <p style={s.rubricTitle}>{fw.title}</p>
              <div style={s.rubricMeta}>
                <span style={s.badge}>{FRAMEWORK_TYPE_LABELS[fw.type] || fw.type}</span>
                <span>Code: <strong>{fw.id}</strong></span>
                <span>{fw.item_count} item{fw.item_count !== 1 ? "s" : ""}</span>
                <span>{fw.respondent_count} respondent{fw.respondent_count !== 1 ? "s" : ""}</span>
                <span>{fw.response_count} rating{fw.response_count !== 1 ? "s" : ""}</span>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <button
                className="btn-outline"
                onClick={(e) => { e.stopPropagation(); onNavigate(`framework-manage/${fw.id}`); }}
                style={{ padding: "6px 14px", fontSize: 12 }}
              >
                Manage
              </button>
              <button
                className="btn-outline"
                onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(`${window.location.origin}/#framework-evaluate/${fw.id}`); track("share_link_copied"); }}
                style={{ padding: "6px 14px", fontSize: 12 }}
              >
                Copy Share Link
              </button>
            </div>
          </div>
        </Card>
      ))}
    </>
  );
}

function SettingsPanel({ user, onUserUpdate }: { user: User; onUserUpdate: (u: User) => void }) {
  const [name, setName] = useState(user.name);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [nameMsg, setNameMsg] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [nameErr, setNameErr] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [marketingLoaded, setMarketingLoaded] = useState(false);
  const [marketingMsg, setMarketingMsg] = useState("");

  useEffect(() => {
    fetch("/api/auth/profile", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => { setMarketingOptIn(d.marketingOptIn); setMarketingLoaded(true); })
      .catch(() => setMarketingLoaded(true));
  }, []);

  async function toggleMarketing(val: boolean) {
    setMarketingOptIn(val);
    setMarketingMsg("");
    await fetch("/api/auth/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ marketingOptIn: val }),
    });
    setMarketingMsg(val ? "Subscribed to updates" : "Unsubscribed from marketing emails");
  }

  async function saveName() {
    setSaving(true);
    setNameErr("");
    setNameMsg("");
    const res = await fetch("/api/auth/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNameErr(data.error);
    } else {
      setNameMsg("Name updated");
      onUserUpdate(data.user);
    }
    setSaving(false);
  }

  async function changePassword() {
    if (newPassword !== confirmPassword) {
      setPwErr("Passwords do not match");
      return;
    }
    setSaving(true);
    setPwErr("");
    setPwMsg("");
    const res = await fetch("/api/auth/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPwErr(data.error);
    } else {
      setPwMsg("Password updated");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
    setSaving(false);
  }

  const pwChecks = [
    { label: "12+ characters", ok: newPassword.length >= 12 },
    { label: "Uppercase", ok: /[A-Z]/.test(newPassword) },
    { label: "Lowercase", ok: /[a-z]/.test(newPassword) },
    { label: "Number", ok: /[0-9]/.test(newPassword) },
    { label: "Special character", ok: /[^a-zA-Z0-9]/.test(newPassword) },
  ];

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <Card>
        <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 600, color: "var(--text-primary)" }}>Profile</h3>
        {nameErr && <div style={s.error}>{nameErr}</div>}
        {nameMsg && <div style={s.success}>{nameMsg}</div>}
        <FieldLabel>Email</FieldLabel>
        <TextInput value={user.email} disabled style={{ opacity: 0.6 }} />
        <FieldLabel>Name</FieldLabel>
        <TextInput
          value={name}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
        />
        <button className="btn-primary" onClick={saveName} disabled={saving || name === user.name} style={{ padding: "8px 20px", fontSize: 13 }}>
          {saving ? "Saving\u2026" : "Update Name"}
        </button>
      </Card>

      <Card>
        <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 600, color: "var(--text-primary)" }}>Change Password</h3>
        {pwErr && <div style={s.error}>{pwErr}</div>}
        {pwMsg && <div style={s.success}>{pwMsg}</div>}
        <FieldLabel>Current Password</FieldLabel>
        <TextInput
          type="password"
          value={currentPassword}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCurrentPassword(e.target.value)}
          autoComplete="current-password"
        />
        <FieldLabel>New Password</FieldLabel>
        <TextInput
          type="password"
          value={newPassword}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewPassword(e.target.value)}
          autoComplete="new-password"
        />
        {newPassword && (
          <ul style={{ fontSize: 12, color: "var(--text-dim)", margin: "-8px 0 16px", paddingLeft: 16, lineHeight: 1.8 }}>
            {pwChecks.map((c) => (
              <li key={c.label} style={{ color: c.ok ? "var(--success-text)" : "var(--text-dim)" }}>
                {c.ok ? "\u2713" : "\u2022"} {c.label}
              </li>
            ))}
          </ul>
        )}
        <FieldLabel>Confirm New Password</FieldLabel>
        <TextInput
          type="password"
          value={confirmPassword}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirmPassword(e.target.value)}
          autoComplete="new-password"
        />
        <button
          className="btn-primary"
          onClick={changePassword}
          disabled={saving || !currentPassword || !newPassword}
          style={{ padding: "8px 20px", fontSize: 13 }}
        >
          {saving ? "Updating\u2026" : "Change Password"}
        </button>
      </Card>

      <Card>
        <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 600, color: "var(--text-primary)" }}>Communications</h3>
        {marketingMsg && <div style={s.success}>{marketingMsg}</div>}
        <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "0 0 16px", lineHeight: 1.6 }}>
          Transactional emails (password resets, security alerts) are always sent.
          Marketing communications are optional.
        </p>
        {marketingLoaded && (
          <label
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              fontSize: 14,
              color: "var(--text-primary)",
              cursor: "pointer",
              lineHeight: 1.5,
            }}
          >
            <input
              type="checkbox"
              checked={marketingOptIn}
              onChange={(e) => toggleMarketing(e.target.checked)}
              style={{ marginTop: 3, accentColor: "var(--brand-accent)" }}
            />
            <span>
              Receive product updates, tips, and news from Build or Buy
            </span>
          </label>
        )}
      </Card>
    </div>
  );
}
