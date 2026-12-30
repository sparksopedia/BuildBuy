"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, FieldLabel } from "@/components/Primitives";
import Footer from "@/components/Footer";
import { FRAMEWORK_TYPES, type FrameworkType, computeScore } from "@/lib/framework-types";

interface FrameworkItem {
  id: string;
  name: string;
  description?: string;
  sort_order: number;
}

interface RawResponse {
  id: string;
  item_id: string;
  item_name: string;
  respondent_name: string;
  scores: Record<string, number | string>;
}

interface FrameworkResultsViewProps {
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

interface AggregatedItem {
  id: string;
  name: string;
  avgScores: Record<string, number>;
  compositeScore: number | null;
  responseCount: number;
  rawResponses: RawResponse[];
  category?: string;
}

interface RespondentSummary {
  name: string;
  responseCount: number;
  responses: RawResponse[];
}

const s = {
  page: { maxWidth: 900, margin: "0 auto", padding: "0 16px 40px", fontFamily: "var(--font-body)" },
  header: { display: "flex" as const, justifyContent: "space-between" as const, alignItems: "flex-start" as const, padding: "24px 0 20px", flexWrap: "wrap" as const, gap: 12 },
  backBtn: { background: "none", border: "none", color: "var(--text-muted)", fontSize: 13, fontWeight: 500 as const, cursor: "pointer", padding: "4px 0", fontFamily: "var(--font-body)" },
  title: { fontFamily: "var(--font-heading)", fontSize: 26, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 4px" },
  subtitle: { fontSize: 14, color: "var(--text-muted)", margin: 0 },
  badge: { display: "inline-block", padding: "3px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600 },
  statRow: { display: "flex" as const, gap: 16, flexWrap: "wrap" as const, marginBottom: 24 },
  stat: { background: "var(--bg-card)", borderRadius: 12, padding: "14px 20px", boxShadow: "var(--shadow-card)", minWidth: 120 },
  statVal: { fontSize: 24, fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font-mono)" },
  statLbl: { fontSize: 11, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase" as const, letterSpacing: 0.5, marginTop: 2 },
  table: { width: "100%", borderCollapse: "collapse" as const, fontSize: 13 },
  th: { padding: "10px 12px", borderBottom: "2px solid var(--border-default)", color: "var(--text-muted)", fontWeight: 600, textAlign: "left" as const, fontSize: 11, textTransform: "uppercase" as const, letterSpacing: 0.5 },
  thRight: { padding: "10px 12px", borderBottom: "2px solid var(--border-default)", color: "var(--text-muted)", fontWeight: 600, textAlign: "right" as const, fontSize: 11, textTransform: "uppercase" as const, letterSpacing: 0.5 },
  td: { padding: "10px 12px", borderBottom: "1px solid var(--border-light)", color: "var(--text-primary)" },
  tdRight: { padding: "10px 12px", borderBottom: "1px solid var(--border-light)", color: "var(--text-primary)", textAlign: "right" as const, fontFamily: "var(--font-mono)", fontSize: 13 },
  tdBold: { padding: "10px 12px", borderBottom: "1px solid var(--border-light)", color: "var(--text-primary)", textAlign: "right" as const, fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: 700 },
  copied: { fontSize: 12, color: "var(--success-text)", marginLeft: 8 },
  tabRow: { display: "flex" as const, gap: 0, borderBottom: "2px solid var(--border-light)", marginBottom: 24 },
  tab: { padding: "10px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer", border: "none", background: "none", color: "var(--text-dim)", borderBottom: "2px solid transparent", marginBottom: -2, fontFamily: "var(--font-body)", transition: "color 0.15s, border-color 0.15s" },
  tabActive: { color: "var(--brand-blue)", borderBottomColor: "var(--brand-blue)" },
  respondentCard: { padding: "16px 20px", borderRadius: 10, border: "1px solid var(--border-light)", background: "var(--bg-card)", cursor: "pointer", transition: "box-shadow 0.15s, border-color 0.15s" },
  respondentCardHover: { borderColor: "var(--brand-blue)", boxShadow: "0 2px 8px rgba(37,99,235,0.1)" },
  sectionTitle: { fontSize: 16, fontWeight: 700, color: "var(--text-primary)", margin: "0 0 16px", fontFamily: "var(--font-heading)" },
};

const QUADRANT_COLORS = {
  "Quick Wins": "#16A34A",
  "Major Projects": "#2563EB",
  "Fill-ins": "#D97706",
  "Time Sinks": "#DC2626",
  Do: "#16A34A",
  Schedule: "#2563EB",
  Delegate: "#D97706",
  Delete: "#DC2626",
};

const MOSCOW_COLORS: Record<string, { bg: string; text: string }> = {
  Must: { bg: "#FEE2E2", text: "#991B1B" },
  Should: { bg: "#FEF3C7", text: "#92400E" },
  Could: { bg: "#D1FAE5", text: "#065F46" },
  "Won't": { bg: "#E5E7EB", text: "#374151" },
};

const KANO_COLORS: Record<string, { bg: string; text: string }> = {
  "Must-be": { bg: "#FEE2E2", text: "#991B1B" },
  "One-dimensional": { bg: "#DBEAFE", text: "#1E40AF" },
  Attractive: { bg: "#D1FAE5", text: "#065F46" },
  Indifferent: { bg: "#E5E7EB", text: "#374151" },
  Reverse: { bg: "#FEF3C7", text: "#92400E" },
  Questionable: { bg: "#F3E8FF", text: "#6B21A8" },
};

function avg(nums: number[]): number {
  if (!nums.length) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function stdDev(nums: number[]): number {
  if (nums.length < 2) return 0;
  const mean = avg(nums);
  const variance = nums.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (nums.length - 1);
  return Math.sqrt(variance);
}

function aggregateItems(
  items: FrameworkItem[],
  responses: RawResponse[],
  type: FrameworkType
): AggregatedItem[] {
  return items.map((item) => {
    const itemResponses = responses.filter((r) => r.item_id === item.id);
    const dimKeys = FRAMEWORK_TYPES[type].dimensions.map((d) => d.id);

    const avgScores: Record<string, number> = {};
    for (const key of dimKeys) {
      const vals = itemResponses
        .map((r) => {
          const v = r.scores[key];
          return typeof v === "number" ? v : parseFloat(v as string);
        })
        .filter((v) => !isNaN(v));
      avgScores[key] = vals.length ? +avg(vals).toFixed(2) : 0;
    }

    let compositeScore: number | null = null;
    const result = computeScore(type, avgScores);
    if (typeof result === "number") compositeScore = result;

    let category: string | undefined;
    if (type === "moscow") {
      const votes: Record<string, number> = {};
      for (const r of itemResponses) {
        const p = r.scores.priority as string;
        if (p) votes[p] = (votes[p] || 0) + 1;
      }
      category = Object.entries(votes).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Could";
    } else if (type === "kano") {
      const classifications: Record<string, number> = {};
      for (const r of itemResponses) {
        const c = computeScore("kano", r.scores);
        if (typeof c === "string") classifications[c] = (classifications[c] || 0) + 1;
      }
      category = Object.entries(classifications).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Indifferent";
    }

    return { id: item.id, name: item.name, avgScores, compositeScore, responseCount: itemResponses.length, rawResponses: itemResponses, category };
  });
}

function getRespondents(responses: RawResponse[]): RespondentSummary[] {
  const map = new Map<string, RawResponse[]>();
  for (const r of responses) {
    const existing = map.get(r.respondent_name) || [];
    existing.push(r);
    map.set(r.respondent_name, existing);
  }
  return Array.from(map.entries()).map(([name, resps]) => ({
    name,
    responseCount: resps.length,
    responses: resps,
  }));
}

type TabId = "summary" | "respondents" | "detail";

export default function FrameworkResultsView({ framework, onNavigate }: FrameworkResultsViewProps) {
  const [responses, setResponses] = useState<RawResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("summary");
  const [expandedRespondent, setExpandedRespondent] = useState<string | null>(null);

  const fwType = FRAMEWORK_TYPES[framework.type];
  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/#framework-evaluate/${framework.id}` : "";

  const loadResponses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/frameworks/respond?frameworkId=${framework.id}`);
      if (res.ok) {
        const data = await res.json();
        setResponses(data.responses || []);
      }
    } catch { /* ignore */ }
    setLoading(false);
  }, [framework.id]);

  useEffect(() => { loadResponses(); }, [loadResponses]);

  const items = aggregateItems(framework.items, responses, framework.type);
  const respondents = getRespondents(responses);
  const respondentNames = new Set(responses.map((r) => r.respondent_name));

  function copyShareLink() {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const tabs: { id: TabId; label: string }[] = [
    { id: "summary", label: "Cumulative Report" },
    { id: "respondents", label: `Respondents (${respondentNames.size})` },
    { id: "detail", label: "Response Detail" },
  ];

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <button style={s.backBtn} className="nav-back" onClick={() => onNavigate("dashboard")}>
            &larr; Back to Dashboard
          </button>
          <h1 style={s.title}>{framework.title}</h1>
          <p style={s.subtitle}>
            {fwType.name} {framework.org && <span> &middot; {framework.org}</span>}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <button className="btn-primary" onClick={() => onNavigate(`framework-evaluate/${framework.id}`)} style={{ padding: "8px 16px", fontSize: 12 }}>
            Evaluate
          </button>
          <button className="btn-outline" onClick={() => onNavigate(`framework-manage/${framework.id}`)} style={{ padding: "8px 16px", fontSize: 12 }}>
            Manage
          </button>
          <button className="btn-outline" onClick={copyShareLink} style={{ padding: "8px 16px", fontSize: 12 }}>
            {copied ? "Copied!" : "Copy Share Link"}
          </button>
        </div>
      </div>

      <div style={s.statRow}>
        <div style={s.stat}>
          <div style={s.statVal}>{framework.items.length}</div>
          <div style={s.statLbl}>Items</div>
        </div>
        <div style={s.stat}>
          <div style={s.statVal}>{respondentNames.size}</div>
          <div style={s.statLbl}>Respondents</div>
        </div>
        <div style={s.stat}>
          <div style={s.statVal}>{responses.length}</div>
          <div style={s.statLbl}>Ratings</div>
        </div>
      </div>

      {loading ? (
        <p style={{ color: "var(--text-muted)", textAlign: "center", padding: 40 }}>Loading&hellip;</p>
      ) : responses.length === 0 ? (
        <Card>
          <div style={{ textAlign: "center", padding: "40px 20px" }}>
            <p style={{ fontSize: 20, fontWeight: 600, color: "var(--text-primary)", margin: "0 0 8px" }}>No responses yet</p>
            <p style={{ fontSize: 14, color: "var(--text-muted)", margin: "0 0 24px", lineHeight: 1.6, maxWidth: 400, marginLeft: "auto", marginRight: "auto" }}>
              Share the evaluation link with your team to start collecting scores, or try it yourself first.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginBottom: 24 }}>
              <button className="btn-primary" onClick={() => onNavigate(`framework-evaluate/${framework.id}`)}>
                Try the Evaluation
              </button>
              <button className="btn-outline" onClick={copyShareLink}>
                {copied ? "Copied!" : "Copy Share Link"}
              </button>
            </div>
            <div style={{ borderTop: "1px solid var(--border-light)", paddingTop: 16 }}>
              <FieldLabel>Share Code</FieldLabel>
              <p style={{ fontFamily: "var(--font-mono)", fontSize: 20, fontWeight: 700, color: "var(--text-primary)", margin: "4px 0 0" }}>{framework.id}</p>
            </div>
          </div>
        </Card>
      ) : (
        <>
          <div style={s.tabRow}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                style={{ ...s.tab, ...(activeTab === tab.id ? s.tabActive : {}) }}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "summary" && (
            <CumulativeReport items={items} framework={framework} responses={responses} respondents={respondents} />
          )}
          {activeTab === "respondents" && (
            <RespondentsView
              respondents={respondents}
              framework={framework}
              items={items}
              expandedRespondent={expandedRespondent}
              onToggle={(name) => setExpandedRespondent(expandedRespondent === name ? null : name)}
            />
          )}
          {activeTab === "detail" && (
            <ResponseDetailView items={items} framework={framework} respondents={respondents} />
          )}
        </>
      )}

      <Footer onContact={() => onNavigate("contact")} onNavigate={onNavigate} />
    </div>
  );
}

function CumulativeReport({
  items,
  framework,
  responses,
  respondents,
}: {
  items: AggregatedItem[];
  framework: FrameworkResultsViewProps["framework"];
  responses: RawResponse[];
  respondents: RespondentSummary[];
}) {
  const fwType = FRAMEWORK_TYPES[framework.type];
  const dimKeys = fwType.dimensions.map((d) => d.id);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Consensus Overview */}
      <Card>
        <h3 style={s.sectionTitle}>Consensus Overview</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16, marginBottom: 20 }}>
          <div style={{ padding: "12px 16px", borderRadius: 8, background: "var(--bg-card-alt)", border: "1px solid var(--border-light)" }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.5 }}>Avg Agreement</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font-mono)", marginTop: 4 }}>
              {computeAgreement(items, framework.type, dimKeys)}
            </div>
          </div>
          <div style={{ padding: "12px 16px", borderRadius: 8, background: "var(--bg-card-alt)", border: "1px solid var(--border-light)" }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.5 }}>Respondents</div>
            <div style={{ fontSize: 14, color: "var(--text-primary)", marginTop: 6 }}>
              {respondents.map((r) => r.name).join(", ")}
            </div>
          </div>
        </div>
      </Card>

      {/* Type-specific visualization */}
      {(framework.type === "value-effort" || framework.type === "eisenhower") && (
        <QuadrantView items={items} type={framework.type} />
      )}
      {framework.type === "ice" && <ICETable items={items} responses={responses} />}
      {framework.type === "rice" && <RICETable items={items} responses={responses} />}
      {framework.type === "moscow" && <MoSCoWView items={items} responses={responses} />}
      {framework.type === "kano" && <KanoView items={items} responses={responses} />}
      {framework.type === "cost-of-delay" && <CostOfDelayTable items={items} responses={responses} />}

      {/* Variance Analysis for numeric frameworks */}
      {framework.type !== "moscow" && framework.type !== "kano" && items.length > 0 && (
        <Card>
          <h3 style={s.sectionTitle}>Score Variance by Item</h3>
          <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "0 0 16px" }}>
            Higher standard deviation indicates less consensus among respondents.
          </p>
          <div style={{ overflowX: "auto" }}>
            <table style={s.table}>
              <thead>
                <tr>
                  <th style={s.th}>Item</th>
                  {dimKeys.map((dk) => {
                    const dim = fwType.dimensions.find((d) => d.id === dk);
                    return (
                      <th key={dk} style={s.thRight}>
                        {dim?.name?.replace(/\s*\(.*\)/, "").slice(0, 12)} SD
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td style={{ ...s.td, fontWeight: 600 }}>{item.name}</td>
                    {dimKeys.map((dk) => {
                      const vals = item.rawResponses
                        .map((r) => {
                          const v = r.scores[dk];
                          return typeof v === "number" ? v : parseFloat(v as string);
                        })
                        .filter((v) => !isNaN(v));
                      const sd = stdDev(vals);
                      const isHigh = sd > 2;
                      return (
                        <td key={dk} style={{ ...s.tdRight, color: isHigh ? "#DC2626" : "var(--text-primary)" }}>
                          {sd.toFixed(2)}{isHigh ? " !" : ""}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

function computeAgreement(items: AggregatedItem[], type: FrameworkType, dimKeys: string[]): string {
  if (type === "moscow" || type === "kano") {
    const totalItems = items.length;
    if (totalItems === 0) return "N/A";
    let agreed = 0;
    for (const item of items) {
      const votes: Record<string, number> = {};
      for (const r of item.rawResponses) {
        const key = type === "moscow" ? (r.scores.priority as string) : String(computeScore("kano", r.scores));
        if (key) votes[key] = (votes[key] || 0) + 1;
      }
      const total = Object.values(votes).reduce((a, b) => a + b, 0);
      const max = Math.max(...Object.values(votes), 0);
      if (total > 0 && max / total >= 0.5) agreed++;
    }
    return `${Math.round((agreed / totalItems) * 100)}%`;
  }

  const allSDs: number[] = [];
  for (const item of items) {
    for (const dk of dimKeys) {
      const vals = item.rawResponses
        .map((r) => {
          const v = r.scores[dk];
          return typeof v === "number" ? v : parseFloat(v as string);
        })
        .filter((v) => !isNaN(v));
      if (vals.length >= 2) allSDs.push(stdDev(vals));
    }
  }
  if (allSDs.length === 0) return "N/A";
  const avgSD = avg(allSDs);
  if (avgSD < 1) return "High";
  if (avgSD < 2) return "Moderate";
  return "Low";
}

function RespondentsView({
  respondents,
  framework,
  items,
  expandedRespondent,
  onToggle,
}: {
  respondents: RespondentSummary[];
  framework: FrameworkResultsViewProps["framework"];
  items: AggregatedItem[];
  expandedRespondent: string | null;
  onToggle: (name: string) => void;
}) {
  const fwType = FRAMEWORK_TYPES[framework.type];
  const dimKeys = fwType.dimensions.map((d) => d.id);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {respondents.map((resp) => {
        const isExpanded = expandedRespondent === resp.name;
        return (
          <div key={resp.name}>
            <div
              style={{
                ...s.respondentCard,
                ...(isExpanded ? s.respondentCardHover : {}),
              }}
              onClick={() => onToggle(resp.name)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle(resp.name); } }}
              role="button"
              tabIndex={0}
              aria-expanded={isExpanded}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: "50%", background: "var(--brand-blue)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "#fff", fontWeight: 700, fontSize: 14, fontFamily: "var(--font-heading)",
                  }}>
                    {resp.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15, color: "var(--text-primary)" }}>{resp.name}</div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      {resp.responseCount} item{resp.responseCount !== 1 ? "s" : ""} scored
                    </div>
                  </div>
                </div>
                <span style={{ fontSize: 18, color: "var(--text-dim)", transition: "transform 0.2s", transform: isExpanded ? "rotate(180deg)" : "none" }}>
                  &#9662;
                </span>
              </div>
            </div>

            {isExpanded && (
              <div style={{ padding: "12px 20px 20px", background: "var(--bg-card-alt)", borderRadius: "0 0 10px 10px", border: "1px solid var(--border-light)", borderTop: "none", marginTop: -1 }}>
                <div style={{ overflowX: "auto" }}>
                  <table style={s.table}>
                    <thead>
                      <tr>
                        <th style={s.th}>Item</th>
                        {dimKeys.map((dk) => {
                          const dim = fwType.dimensions.find((d) => d.id === dk);
                          return <th key={dk} style={s.thRight}>{dim?.name?.replace(/\s*\(.*\)/, "").slice(0, 15) ?? dk}</th>;
                        })}
                        {framework.type !== "moscow" && framework.type !== "kano" && (
                          <th style={s.thRight}>Score</th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {framework.items.map((fwItem) => {
                        const respForItem = resp.responses.find((r) => r.item_id === fwItem.id);
                        if (!respForItem) return (
                          <tr key={fwItem.id}>
                            <td style={{ ...s.td, fontWeight: 600 }}>{fwItem.name}</td>
                            <td colSpan={dimKeys.length + 1} style={{ ...s.td, color: "var(--text-dim)", fontStyle: "italic" }}>Not scored</td>
                          </tr>
                        );
                        const indScore = computeScore(framework.type, respForItem.scores);
                        return (
                          <tr key={fwItem.id}>
                            <td style={{ ...s.td, fontWeight: 600 }}>{fwItem.name}</td>
                            {dimKeys.map((dk) => {
                              const val = respForItem.scores[dk];
                              return <td key={dk} style={s.tdRight}>{val != null ? String(val) : "-"}</td>;
                            })}
                            {framework.type !== "moscow" && framework.type !== "kano" && (
                              <td style={s.tdBold}>
                                {typeof indScore === "number" ? indScore.toFixed(framework.type === "cost-of-delay" ? 2 : 0) : "-"}
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Compare to average */}
                {framework.type !== "moscow" && framework.type !== "kano" && (
                  <div style={{ marginTop: 16, padding: "12px 16px", background: "var(--bg-page)", borderRadius: 8, border: "1px solid var(--border-light)" }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>
                      vs. Group Average
                    </div>
                    <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                      {framework.items.map((fwItem) => {
                        const agg = items.find((it) => it.id === fwItem.id);
                        const respForItem = resp.responses.find((r) => r.item_id === fwItem.id);
                        if (!agg || !respForItem) return null;
                        const indScore = computeScore(framework.type, respForItem.scores);
                        if (typeof indScore !== "number" || agg.compositeScore === null) return null;
                        const diff = indScore - agg.compositeScore;
                        const pct = agg.compositeScore !== 0 ? (diff / agg.compositeScore) * 100 : 0;
                        const isAbove = diff > 0;
                        return (
                          <div key={fwItem.id} style={{ fontSize: 13, color: "var(--text-primary)" }}>
                            <span style={{ fontWeight: 600 }}>{fwItem.name}:</span>{" "}
                            <span style={{ color: isAbove ? "#16A34A" : diff < 0 ? "#DC2626" : "var(--text-muted)", fontFamily: "var(--font-mono)", fontWeight: 600 }}>
                              {isAbove ? "+" : ""}{pct.toFixed(0)}%
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ResponseDetailView({
  items,
  framework,
  respondents,
}: {
  items: AggregatedItem[];
  framework: FrameworkResultsViewProps["framework"];
  respondents: RespondentSummary[];
}) {
  const fwType = FRAMEWORK_TYPES[framework.type];
  const dimKeys = fwType.dimensions.map((d) => d.id);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {framework.items.map((fwItem) => {
        const agg = items.find((it) => it.id === fwItem.id);
        if (!agg) return null;

        return (
          <Card key={fwItem.id}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ ...s.sectionTitle, margin: 0 }}>{fwItem.name}</h3>
              {agg.compositeScore !== null && (
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 18, fontWeight: 700, color: "var(--brand-blue)" }}>
                  {agg.compositeScore.toFixed(framework.type === "cost-of-delay" ? 2 : 0)}
                </span>
              )}
              {agg.category && (
                <span style={{
                  ...s.badge,
                  fontSize: 13,
                  padding: "4px 14px",
                  background: (framework.type === "moscow" ? MOSCOW_COLORS[agg.category]?.bg : KANO_COLORS[agg.category]?.bg) || "var(--bg-card-alt)",
                  color: (framework.type === "moscow" ? MOSCOW_COLORS[agg.category]?.text : KANO_COLORS[agg.category]?.text) || "var(--text-primary)",
                }}>
                  {agg.category}
                </span>
              )}
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={s.table}>
                <thead>
                  <tr>
                    <th style={s.th}>Respondent</th>
                    {dimKeys.map((dk) => {
                      const dim = fwType.dimensions.find((d) => d.id === dk);
                      return <th key={dk} style={s.thRight}>{dim?.name?.replace(/\s*\(.*\)/, "").slice(0, 15) ?? dk}</th>;
                    })}
                    {framework.type !== "moscow" && framework.type !== "kano" && (
                      <th style={s.thRight}>Score</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {respondents.map((resp) => {
                    const r = resp.responses.find((rr) => rr.item_id === fwItem.id);
                    if (!r) return null;
                    const indScore = computeScore(framework.type, r.scores);
                    return (
                      <tr key={resp.name}>
                        <td style={s.td}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div style={{
                              width: 24, height: 24, borderRadius: "50%", background: "var(--brand-blue)",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              color: "#fff", fontWeight: 700, fontSize: 10, flexShrink: 0,
                            }}>
                              {resp.name.charAt(0).toUpperCase()}
                            </div>
                            <span style={{ fontWeight: 500 }}>{resp.name}</span>
                          </div>
                        </td>
                        {dimKeys.map((dk) => {
                          const val = r.scores[dk];
                          return <td key={dk} style={s.tdRight}>{val != null ? String(val) : "-"}</td>;
                        })}
                        {framework.type !== "moscow" && framework.type !== "kano" && (
                          <td style={s.tdBold}>
                            {typeof indScore === "number" ? indScore.toFixed(framework.type === "cost-of-delay" ? 2 : 0) : "-"}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                  {/* Average row */}
                  <tr style={{ background: "var(--bg-card-alt)" }}>
                    <td style={{ ...s.td, fontWeight: 700, fontSize: 12, textTransform: "uppercase" as const, letterSpacing: 0.5, color: "var(--text-muted)" }}>
                      Average
                    </td>
                    {dimKeys.map((dk) => (
                      <td key={dk} style={{ ...s.tdRight, fontWeight: 700 }}>{agg.avgScores[dk]?.toFixed(1)}</td>
                    ))}
                    {framework.type !== "moscow" && framework.type !== "kano" && (
                      <td style={{ ...s.tdBold, color: "var(--brand-blue)" }}>
                        {agg.compositeScore?.toFixed(framework.type === "cost-of-delay" ? 2 : 0)}
                      </td>
                    )}
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function QuadrantView({ items, type }: { items: AggregatedItem[]; type: "value-effort" | "eisenhower" }) {
  const isVE = type === "value-effort";
  const xKey = isVE ? "effort" : "urgent";
  const yKey = isVE ? "value" : "important";
  const xLabel = isVE ? "Effort" : "Urgency";
  const yLabel = isVE ? "Value" : "Importance";

  const labels = isVE
    ? { tl: "Quick Wins", tr: "Major Projects", bl: "Fill-ins", br: "Time Sinks" }
    : { tl: "Schedule", tr: "Do", bl: "Delete", br: "Delegate" };

  const colors = isVE
    ? { tl: QUADRANT_COLORS["Quick Wins"], tr: QUADRANT_COLORS["Major Projects"], bl: QUADRANT_COLORS["Fill-ins"], br: QUADRANT_COLORS["Time Sinks"] }
    : { tl: QUADRANT_COLORS.Schedule, tr: QUADRANT_COLORS.Do, bl: QUADRANT_COLORS.Delete, br: QUADRANT_COLORS.Delegate };

  const gridSize = 300;
  const pad = 40;

  function toX(val: number) { return pad + ((val - 1) / 4) * (gridSize - 2 * pad); }
  function toY(val: number) { return gridSize - pad - ((val - 1) / 4) * (gridSize - 2 * pad); }

  function getQuadrant(x: number, y: number): string {
    if (y >= 3 && x < 3) return labels.tl;
    if (y >= 3 && x >= 3) return labels.tr;
    if (y < 3 && x < 3) return labels.bl;
    return labels.br;
  }

  return (
    <Card>
      <FieldLabel>{yLabel} vs. {xLabel}</FieldLabel>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
        <svg viewBox={`0 0 ${gridSize} ${gridSize}`} style={{ width: "100%", maxWidth: 400, height: "auto", background: "var(--bg-card-alt)", borderRadius: 12, border: "1px solid var(--border-light)" }}>
          <line x1={gridSize / 2} y1={pad - 10} x2={gridSize / 2} y2={gridSize - pad + 10} stroke="var(--border-default)" strokeWidth={1} strokeDasharray="4,4" />
          <line x1={pad - 10} y1={gridSize / 2} x2={gridSize - pad + 10} y2={gridSize / 2} stroke="var(--border-default)" strokeWidth={1} strokeDasharray="4,4" />

          <text x={gridSize / 4} y={18} textAnchor="middle" fontSize={9} fill={colors.tl} fontWeight={600}>{labels.tl}</text>
          <text x={(3 * gridSize) / 4} y={18} textAnchor="middle" fontSize={9} fill={colors.tr} fontWeight={600}>{labels.tr}</text>
          <text x={gridSize / 4} y={gridSize - 6} textAnchor="middle" fontSize={9} fill={colors.bl} fontWeight={600}>{labels.bl}</text>
          <text x={(3 * gridSize) / 4} y={gridSize - 6} textAnchor="middle" fontSize={9} fill={colors.br} fontWeight={600}>{labels.br}</text>

          <text x={gridSize / 2} y={gridSize - pad + 30} textAnchor="middle" fontSize={10} fill="var(--text-dim)">{xLabel} &rarr;</text>
          <text x={12} y={gridSize / 2} textAnchor="middle" fontSize={10} fill="var(--text-dim)" transform={`rotate(-90, 12, ${gridSize / 2})`}>{yLabel} &rarr;</text>

          {items.map((item, i) => {
            const cx = toX(item.avgScores[xKey] || 1);
            const cy = toY(item.avgScores[yKey] || 1);
            const q = getQuadrant(item.avgScores[xKey] || 1, item.avgScores[yKey] || 1);
            const color = Object.entries(labels).find(([, v]) => v === q)?.[0];
            const fill = color ? colors[color as keyof typeof colors] : "var(--brand-accent)";
            return (
              <g key={item.id}>
                <circle cx={cx} cy={cy} r={10} fill={fill} opacity={0.85} />
                <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="middle" fontSize={8} fill="#fff" fontWeight={700}>{i + 1}</text>
              </g>
            );
          })}
        </svg>

        <div style={{ flex: 1, minWidth: 200 }}>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>#</th>
                <th style={s.th}>Item</th>
                <th style={s.thRight}>{yLabel}</th>
                <th style={s.thRight}>{xLabel}</th>
                <th style={s.th}>Quadrant</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => {
                const q = getQuadrant(item.avgScores[xKey] || 1, item.avgScores[yKey] || 1);
                const qColor = QUADRANT_COLORS[q as keyof typeof QUADRANT_COLORS] || "var(--text-muted)";
                return (
                  <tr key={item.id}>
                    <td style={s.td}>{i + 1}</td>
                    <td style={{ ...s.td, fontWeight: 600 }}>{item.name}</td>
                    <td style={s.tdRight}>{item.avgScores[yKey]?.toFixed(1)}</td>
                    <td style={s.tdRight}>{item.avgScores[xKey]?.toFixed(1)}</td>
                    <td style={s.td}><span style={{ ...s.badge, background: qColor + "20", color: qColor }}>{q}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  );
}

function ICETable({ items, responses }: { items: AggregatedItem[]; responses: RawResponse[] }) {
  const sorted = [...items].sort((a, b) => (b.compositeScore ?? 0) - (a.compositeScore ?? 0));

  return (
    <Card>
      <FieldLabel>ICE Scores (Impact &times; Confidence &times; Ease)</FieldLabel>
      <div style={{ overflowX: "auto" }}>
        <table style={s.table}>
          <thead>
            <tr>
              <th style={s.th}>Rank</th>
              <th style={s.th}>Item</th>
              <th style={s.thRight}>Impact</th>
              <th style={s.thRight}>Confidence</th>
              <th style={s.thRight}>Ease</th>
              <th style={s.thRight}>ICE Score</th>
              <th style={s.thRight}>Responses</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((item, i) => (
              <tr key={item.id}>
                <td style={s.td}>{i + 1}</td>
                <td style={{ ...s.td, fontWeight: 600 }}>{item.name}</td>
                <td style={s.tdRight}>{item.avgScores.impact?.toFixed(1)}</td>
                <td style={s.tdRight}>{item.avgScores.confidence?.toFixed(1)}</td>
                <td style={s.tdRight}>{item.avgScores.ease?.toFixed(1)}</td>
                <td style={s.tdBold}>{item.compositeScore?.toFixed(0)}</td>
                <td style={s.tdRight}>{item.responseCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function RICETable({ items, responses }: { items: AggregatedItem[]; responses: RawResponse[] }) {
  const sorted = [...items].sort((a, b) => (b.compositeScore ?? 0) - (a.compositeScore ?? 0));

  return (
    <Card>
      <FieldLabel>RICE Scores (Reach &times; Impact &times; Confidence / Effort)</FieldLabel>
      <div style={{ overflowX: "auto" }}>
        <table style={s.table}>
          <thead>
            <tr>
              <th style={s.th}>Rank</th>
              <th style={s.th}>Item</th>
              <th style={s.thRight}>Reach</th>
              <th style={s.thRight}>Impact</th>
              <th style={s.thRight}>Conf %</th>
              <th style={s.thRight}>Effort</th>
              <th style={s.thRight}>RICE</th>
              <th style={s.thRight}>Responses</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((item, i) => (
              <tr key={item.id}>
                <td style={s.td}>{i + 1}</td>
                <td style={{ ...s.td, fontWeight: 600 }}>{item.name}</td>
                <td style={s.tdRight}>{item.avgScores.reach?.toFixed(0)}</td>
                <td style={s.tdRight}>{item.avgScores.impact?.toFixed(2)}</td>
                <td style={s.tdRight}>{item.avgScores.confidence?.toFixed(0)}%</td>
                <td style={s.tdRight}>{item.avgScores.effort?.toFixed(1)}</td>
                <td style={s.tdBold}>{item.compositeScore?.toFixed(1)}</td>
                <td style={s.tdRight}>{item.responseCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function MoSCoWView({ items, responses }: { items: AggregatedItem[]; responses: RawResponse[] }) {
  const buckets: Record<string, AggregatedItem[]> = { Must: [], Should: [], Could: [], "Won't": [] };
  for (const item of items) {
    const cat = item.category || "Could";
    if (!buckets[cat]) buckets[cat] = [];
    buckets[cat].push(item);
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
      {Object.entries(buckets).map(([bucket, bItems]) => {
        const c = MOSCOW_COLORS[bucket] || MOSCOW_COLORS.Could;
        return (
          <Card key={bucket} style={{ background: c.bg, border: `1px solid ${c.text}22` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: c.text }}>{bucket}</span>
              <span style={{ ...s.badge, background: c.text + "20", color: c.text }}>{bItems.length}</span>
            </div>
            {bItems.length === 0 ? (
              <p style={{ fontSize: 13, color: c.text, opacity: 0.6 }}>No items</p>
            ) : (
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {bItems.map((item) => (
                  <li key={item.id} style={{ padding: "6px 0", borderBottom: `1px solid ${c.text}15`, fontSize: 14, color: c.text, fontWeight: 500 }}>
                    {item.name}
                    <span style={{ fontSize: 11, color: c.text, opacity: 0.6, marginLeft: 8 }}>
                      ({item.responseCount} vote{item.responseCount !== 1 ? "s" : ""})
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        );
      })}
    </div>
  );
}

function KanoView({ items, responses }: { items: AggregatedItem[]; responses: RawResponse[] }) {
  const categories = ["Must-be", "One-dimensional", "Attractive", "Indifferent", "Reverse", "Questionable"];
  const grouped: Record<string, AggregatedItem[]> = {};
  for (const cat of categories) grouped[cat] = [];
  for (const item of items) {
    const cat = item.category || "Indifferent";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(item);
  }

  return (
    <div>
      {categories.map((cat) => {
        const catItems = grouped[cat];
        if (catItems.length === 0) return null;
        const c = KANO_COLORS[cat] || KANO_COLORS.Indifferent;
        return (
          <Card key={cat} style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <span style={{ ...s.badge, background: c.bg, color: c.text, fontSize: 13, padding: "4px 12px" }}>{cat}</span>
              <span style={{ fontSize: 12, color: "var(--text-dim)" }}>{catItems.length} item{catItems.length !== 1 ? "s" : ""}</span>
            </div>
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {catItems.map((item) => (
                <li key={item.id} style={{ padding: "8px 0", borderBottom: "1px solid var(--border-light)", fontSize: 14, color: "var(--text-primary)" }}>
                  <strong>{item.name}</strong>
                  <span style={{ fontSize: 12, color: "var(--text-dim)", marginLeft: 10 }}>
                    {item.responseCount} response{item.responseCount !== 1 ? "s" : ""}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        );
      })}
    </div>
  );
}

function CostOfDelayTable({ items, responses }: { items: AggregatedItem[]; responses: RawResponse[] }) {
  const sorted = [...items].sort((a, b) => (b.compositeScore ?? 0) - (a.compositeScore ?? 0));

  return (
    <Card>
      <FieldLabel>WSJF (Weighted Shortest Job First) = Cost of Delay / Duration</FieldLabel>
      <div style={{ overflowX: "auto" }}>
        <table style={s.table}>
          <thead>
            <tr>
              <th style={s.th}>Rank</th>
              <th style={s.th}>Item</th>
              <th style={s.thRight}>User Value</th>
              <th style={s.thRight}>Time Crit.</th>
              <th style={s.thRight}>Risk Red.</th>
              <th style={s.thRight}>CoD</th>
              <th style={s.thRight}>Duration</th>
              <th style={s.thRight}>WSJF</th>
              <th style={s.thRight}>Responses</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((item, i) => {
              const cod = (item.avgScores.user_value || 0) + (item.avgScores.time_criticality || 0) + (item.avgScores.risk_reduction || 0);
              return (
                <tr key={item.id}>
                  <td style={s.td}>{i + 1}</td>
                  <td style={{ ...s.td, fontWeight: 600 }}>{item.name}</td>
                  <td style={s.tdRight}>{item.avgScores.user_value?.toFixed(1)}</td>
                  <td style={s.tdRight}>{item.avgScores.time_criticality?.toFixed(1)}</td>
                  <td style={s.tdRight}>{item.avgScores.risk_reduction?.toFixed(1)}</td>
                  <td style={s.tdRight}>{cod.toFixed(1)}</td>
                  <td style={s.tdRight}>{item.avgScores.duration?.toFixed(1)}w</td>
                  <td style={s.tdBold}>{item.compositeScore?.toFixed(2)}</td>
                  <td style={s.tdRight}>{item.responseCount}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
