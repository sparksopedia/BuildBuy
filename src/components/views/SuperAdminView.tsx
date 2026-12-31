"use client";

import { Fragment, useEffect, useState } from "react";
import { Card, TextInput } from "@/components/Primitives";
import { FRAMEWORK_TYPES, type FrameworkType } from "@/lib/framework-types";
import type { Report, Tally } from "@/lib/superadmin-report";

const EVENT_LABELS: Record<string, string> = {
  export_csv: "CSV exports",
  export_pdf: "PDF exports",
  share_link_copied: "Share links copied",
};

const cell: React.CSSProperties = { padding: "10px 12px", borderBottom: "1px solid var(--border-light)", textAlign: "left", fontSize: 13, color: "var(--text-body)", verticalAlign: "top" };
const label: React.CSSProperties = { fontSize: 11, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.5 };

const date = (value: string | null) => (value ? new Date(value).toLocaleDateString() : "—");

const list = (tally: Tally, name: (key: string) => string = (k) => k) =>
  Object.entries(tally)
    .sort((a, b) => b[1] - a[1])
    .map(([key, n]) => `${name(key)} (${n})`)
    .join(", ") || "—";

export default function SuperAdminView({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/superadmin", { credentials: "include", cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error(res.status === 404 ? "Page not found." : "Could not load the report.");
        setReport(await res.json());
      })
      .catch((err) => setError(err.message));
  }, []);

  const q = query.trim().toLowerCase();
  const users = (report?.users || []).filter((u) =>
    [u.name, u.email, u.last_location, ...u.companies].some((v) => v?.toLowerCase().includes(q))
  );

  const unclaimed = report?.unclaimed || [];
  const unclaimedMatches = unclaimed.filter((i) => [i.author, i.title, i.company, "unclaimed user"].some((x) => x?.toLowerCase().includes(q)));

  return (
    <main style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 16px 40px", fontFamily: "var(--font-body)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, color: "var(--text-primary)", margin: 0, fontFamily: "var(--font-heading)" }}>Super Admin</h1>
        <button className="btn-outline" onClick={() => onNavigate("dashboard")} style={{ padding: "8px 16px", fontSize: 13 }}>Back to Dashboard</button>
      </div>

      {error && <p role="alert" style={{ color: "var(--text-body)" }}>{error}</p>}
      {!report && !error && <p style={{ color: "var(--text-muted)" }}>Loading&hellip;</p>}

      {report && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 12 }}>
            {([["Accounts", report.totals.users], ["Email opt-ins", report.totals.marketingOptIns], ["Rubrics", report.totals.rubrics], ["Frameworks", report.totals.frameworks], ["Responses", report.totals.responses]] as const).map(([name, value]) => (
              <Card key={name}>
                <div style={{ fontSize: 26, fontWeight: 700, color: "var(--text-primary)" }}>{value}</div>
                <div style={label}>{name}</div>
              </Card>
            ))}
          </div>
          <TextInput value={query} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)} placeholder="Search name, email, company or location" aria-label="Search users" />

          <div style={{ overflowX: "auto", marginTop: 12, background: "var(--bg-card)", borderRadius: 12 }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {["User", "Company", "Location", "Rubrics", "Frameworks", "Evaluators", "Responses", "Joined"].map((h) => (
                    <th key={h} scope="col" style={{ ...cell, ...label }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <Fragment key={u.id}>
                    <tr>
                      <td style={cell}>
                        <button aria-expanded={open === u.id} onClick={() => setOpen(open === u.id ? null : u.id)} style={{ background: "none", border: "none", padding: 0, cursor: "pointer", color: "var(--text-primary)", fontWeight: 600, fontSize: 13, textDecoration: "underline" }}>{u.name}</button>
                        <div style={{ color: "var(--text-muted)" }}>{u.email}</div>
                      </td>
                      <td style={cell}>{u.companies.join(", ") || u.workDomain || "—"}</td>
                      <td style={cell}>{u.last_location || "—"}</td>
                      <td style={cell}>{u.rubricCount}</td>
                      <td style={cell}>{u.frameworkCount}</td>
                      <td style={cell}>{u.evaluatorCount}</td>
                      <td style={cell}>{u.rubricResponseCount + u.frameworkResponseCount}</td>
                      <td style={cell}>{date(u.created_at)}</td>
                    </tr>
                    {open === u.id && (
                      <tr>
                        <td colSpan={8} style={{ ...cell, background: "var(--bg-card-alt)" }}>
                          <dl style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14, margin: 0 }}>
                            {([
                              ["Signed up from", u.signup_location || "Not recorded"],
                              ["Last seen", date(u.last_seen_at)],
                              ["Device", u.last_device || "—"],
                              ["Visits", String(u.visit_count)],
                              ["Work email domain", u.workDomain || "—"],
                              ["Marketing emails", u.marketing_opt_in ? "Opted in" : "Not opted in"],
                              ["Rubric responses", String(u.rubricResponseCount)],
                              ["Framework responses", String(u.frameworkResponseCount)],
                              ["Rating scales used", list(u.scales)],
                              ["Built-in dimensions used", list(u.dimensions)],
                              ["Custom dimensions", String(u.customDimensions)],
                              ["Password-protected rubrics", String(u.passwordProtected)],
                              ["Framework types", list(u.frameworkTypes, (k) => FRAMEWORK_TYPES[k as FrameworkType]?.name || k)],
                              ["Evaluator departments", list(u.evaluatorRoles)],
                              ["Features used", list(u.features, (k) => EVENT_LABELS[k] || k)],
                            ] as const).map(([term, value]) => (
                              <div key={term}>
                                <dt style={label}>{term}</dt>
                                <dd style={{ margin: "4px 0 0" }}>{value}</dd>
                              </div>
                            ))}
                          </dl>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
                {unclaimedMatches.length > 0 && (
                  <>
                    <tr>
                      <td style={cell}>
                        <button aria-expanded={open === "unclaimed"} onClick={() => setOpen(open === "unclaimed" ? null : "unclaimed")} style={{ background: "none", border: "none", padding: 0, cursor: "pointer", color: "var(--text-primary)", fontWeight: 600, fontSize: 13, textDecoration: "underline" }}>Unclaimed User</button>
                        <div style={{ color: "var(--text-muted)" }}>Created without an account</div>
                      </td>
                      <td style={cell}>—</td>
                      <td style={cell}>—</td>
                      <td style={cell}>{unclaimed.filter((i) => i.kind === "Rubric").length}</td>
                      <td style={cell}>{unclaimed.filter((i) => i.kind === "Framework").length}</td>
                      <td style={cell}>—</td>
                      <td style={cell}>{unclaimed.reduce((n, i) => n + i.responseCount, 0)}</td>
                      <td style={cell}>—</td>
                    </tr>
                    {open === "unclaimed" && (
                      <tr>
                        <td colSpan={8} style={{ ...cell, background: "var(--bg-card-alt)" }}>
                          <table style={{ width: "100%", borderCollapse: "collapse" }}>
                            <thead>
                              <tr>
                                {["Author", "Title", "Type", "Company", "Responses", "Created"].map((h) => (
                                  <th key={h} scope="col" style={{ ...cell, ...label }}>{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {unclaimedMatches.map((i) => (
                                <tr key={i.kind + i.id}>
                                  <td style={cell}>{i.author}</td>
                                  <td style={cell}>{i.title}</td>
                                  <td style={cell}>{i.kind}</td>
                                  <td style={cell}>{i.company || "—"}</td>
                                  <td style={cell}>{i.responseCount}</td>
                                  <td style={cell}>{date(i.createdAt)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </td>
                      </tr>
                    )}
                  </>
                )}
              </tbody>
            </table>
            {users.length === 0 && unclaimedMatches.length === 0 && <p style={{ ...cell, margin: 0 }}>No matching users.</p>}
          </div>
          <p style={{ fontSize: 12, color: "var(--text-muted)" }}>
            Evaluators are distinct names that responded to the user&apos;s rubrics and frameworks; invitations themselves are not recorded. Location, device, visits and feature use are recorded from the date this page launched.
          </p>
        </>
      )}
    </main>
  );
}
