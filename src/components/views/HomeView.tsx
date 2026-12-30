"use client";

import { useState } from "react";
import { TextInput } from "@/components/Primitives";
import Footer from "@/components/Footer";
import { getRubric, getResponses, verifyRubricPassword } from "@/lib/data";
import type { Rubric, EvalResponse } from "@/lib/constants";

interface User {
  id: string;
  email: string;
  name: string;
}

interface HomeViewProps {
  onNavigate: (view: string) => void;
  onRubricLoaded: (rubric: Rubric, responses?: EvalResponse[]) => void;
  initialTab?: "join" | "mine";
  user?: User | null;
}

export default function HomeView({ onNavigate, onRubricLoaded, user }: HomeViewProps) {
  const [joinCode, setJoinCode] = useState("");
  const [joinError, setJoinError] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordPrompt, setPasswordPrompt] = useState<Rubric | null>(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  async function handleJoin(mode: "eval" | "results") {
    const code = joinCode.trim().toUpperCase();
    if (!code) return;
    setLoading(true);
    setJoinError("");
    const r = await getRubric(code);
    if (!r) {
      setJoinError("No rubric found with that code.");
      setLoading(false);
      return;
    }
    if (mode === "results" && r.hasPassword) {
      setPasswordPrompt(r);
      setPasswordInput("");
      setPasswordError("");
      setLoading(false);
      return;
    }
    if (mode === "results") {
      const resp = await getResponses(code);
      onRubricLoaded(r, resp);
      onNavigate("results");
    } else {
      onRubricLoaded(r);
      onNavigate("evaluate");
    }
    setLoading(false);
  }

  async function handlePasswordSubmit() {
    if (!passwordPrompt || !passwordInput.trim()) return;
    setPasswordLoading(true);
    setPasswordError("");
    const valid = await verifyRubricPassword(passwordPrompt.id, passwordInput.trim());
    if (!valid) {
      setPasswordError("Incorrect password.");
      setPasswordLoading(false);
      return;
    }
    const resp = await getResponses(passwordPrompt.id);
    onRubricLoaded(passwordPrompt, resp);
    setPasswordPrompt(null);
    setPasswordInput("");
    onNavigate("results");
    setPasswordLoading(false);
  }

  return (
    <div style={{ minHeight: "100vh", fontFamily: "var(--font-body)" }}>
      {/* ── Hero Section ── */}
      <div
        style={{
          background: "var(--hero-bg)",
          padding: "52px 20px 60px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute", top: -80, right: -60,
            width: 280, height: 280, borderRadius: "50%",
            background: "var(--hero-circle-1)", pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute", bottom: -40, left: -40,
            width: 180, height: 180, borderRadius: "50%",
            background: "var(--hero-circle-2)", pointerEvents: "none",
          }}
        />

        <div style={{ maxWidth: 720, margin: "0 auto", position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 36 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span
                style={{
                  fontFamily: "var(--font-mono)", fontWeight: 600, fontSize: 12,
                  background: "var(--hero-badge-bg)", color: "var(--hero-text)",
                  padding: "4px 9px", borderRadius: 5, letterSpacing: 1,
                  border: "1px solid var(--hero-badge-border)",
                }}
              >
                B/B
              </span>
              <span style={{ fontSize: 13, color: "var(--hero-text-faint)", fontWeight: 500 }}>
                Build vs. Buy Decision Tool
              </span>
            </div>
            {user ? (
              <button
                onClick={() => onNavigate("dashboard")}
                style={{
                  background: "rgba(255,255,255,0.12)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  borderRadius: 8, padding: "7px 16px", fontSize: 13,
                  fontWeight: 600, color: "var(--hero-text)", cursor: "pointer",
                  fontFamily: "var(--font-body)", transition: "background 0.15s",
                }}
              >
                My Dashboard
              </button>
            ) : (
              <button
                onClick={() => onNavigate("login")}
                style={{
                  background: "rgba(255,255,255,0.12)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  borderRadius: 8, padding: "7px 16px", fontSize: 13,
                  fontWeight: 600, color: "var(--hero-text)", cursor: "pointer",
                  fontFamily: "var(--font-body)", transition: "background 0.15s",
                }}
              >
                Sign In
              </button>
            )}
          </div>

          <h1
            style={{
              fontFamily: "var(--font-heading)", fontSize: 44, fontWeight: 700,
              color: "var(--hero-text)", lineHeight: 1.15, marginBottom: 18,
            }}
          >
            Make better decisions,{" "}
            <span style={{ color: "var(--brand-light-blue)" }}>together.</span>
          </h1>

          <p
            style={{
              fontSize: 17, color: "var(--hero-text-muted)", lineHeight: 1.7,
              maxWidth: 560, marginBottom: 0,
            }}
          >
            Free tools for structured decision-making. Create{" "}
            <strong style={{ color: "rgba(255,255,255,0.9)" }}>build vs. buy rubrics</strong> and{" "}
            <strong style={{ color: "rgba(255,255,255,0.9)" }}>prioritization frameworks</strong>
            . Collect multi-stakeholder input. See where your team agrees — and where they don&apos;t.
          </p>
        </div>
      </div>

      {/* ── How It Works ── */}
      <div style={{ background: "var(--bg-card)", borderBottom: "1px solid var(--border-light)" }}>
        <div style={{ maxWidth: 720, margin: "0 auto", padding: "36px 20px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24, textAlign: "center" }}>
            {[
              { num: "1", title: "Create", desc: "Build a rubric or prioritization framework" },
              { num: "2", title: "Collect", desc: "Share a code and gather stakeholder input" },
              { num: "3", title: "Decide", desc: "Review consensus, spot outliers, and export" },
            ].map((step) => (
              <div key={step.num}>
                <div
                  style={{
                    width: 36, height: 36, borderRadius: "50%",
                    background: "var(--brand-navy)", color: "var(--bg-card)",
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    fontSize: 14, fontWeight: 700, fontFamily: "var(--font-mono)", marginBottom: 10,
                  }}
                >
                  {step.num}
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-heading)", fontSize: 16, fontWeight: 600,
                    color: "var(--text-primary)", marginBottom: 4,
                  }}
                >
                  {step.title}
                </div>
                <div style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.5 }}>
                  {step.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div style={{ background: "var(--bg-page)", padding: "36px 20px 0" }}>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>

          {/* ── Two Tool Cards ── */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(275px, 1fr))", gap: 18, marginBottom: 18 }}>
            {/* Build vs Buy Rubric */}
            <div
              className="home-card"
              style={{
                background: "var(--brand-navy)", borderRadius: 18,
                padding: 30, color: "var(--bg-card)",
              }}
            >
              <div style={{ fontSize: 22, marginBottom: 14 }}>✦</div>
              <h2
                style={{
                  fontFamily: "var(--font-heading)", fontSize: 20,
                  fontWeight: 600, marginBottom: 10,
                }}
              >
                Build vs. Buy Rubric
              </h2>
              <p
                style={{
                  fontSize: 14, color: "var(--text-body)", lineHeight: 1.65,
                  marginBottom: 24,
                }}
              >
                Define dimensions, set a scoring scale, and collect input from stakeholders to decide whether to build internally or buy a solution.
              </p>
              <button
                className="btn-outline"
                style={{ background: "transparent", color: "#fff", borderColor: "rgba(255,255,255,0.3)" }}
                onClick={() => onNavigate("create")}
              >
                Create Rubric →
              </button>
            </div>

            {/* Prioritization Framework */}
            <div
              className="home-card"
              style={{
                background: "var(--bg-card)", borderRadius: 18,
                padding: 30, boxShadow: "var(--shadow-card)",
                border: "1px solid var(--border-default)",
              }}
            >
              <div style={{ fontSize: 22, marginBottom: 14 }}>⚖</div>
              <h2
                style={{
                  fontFamily: "var(--font-heading)", fontSize: 20,
                  fontWeight: 600, marginBottom: 10, color: "var(--text-primary)",
                }}
              >
                Prioritization Framework
              </h2>
              <p
                style={{
                  fontSize: 14, color: "var(--text-muted)", lineHeight: 1.65,
                  marginBottom: 24,
                }}
              >
                Choose from 7 frameworks — ICE, RICE, MoSCoW, Kano, Value vs. Effort, Eisenhower, or Cost of Delay — and prioritize as a team.
              </p>
              <button
                className="btn-primary"
                onClick={() => onNavigate("framework-create")}
              >
                Create Framework →
              </button>
            </div>
          </div>

          {/* ── Join an Evaluation ── */}
          <div
            className="home-card"
            style={{
              background: "var(--bg-card)", borderRadius: 18,
              padding: 30, boxShadow: "var(--shadow-card)",
              border: "1px solid var(--border-default)",
              marginBottom: 28,
            }}
          >
            <h2
              style={{
                fontFamily: "var(--font-heading)", fontSize: 18,
                fontWeight: 600, color: "var(--text-primary)", marginBottom: 6,
              }}
            >
              Join an Evaluation
            </h2>
            <p
              style={{
                fontSize: 14, color: "var(--text-muted)", lineHeight: 1.65,
                marginBottom: 16,
              }}
            >
              Received a code from a rubric or framework author? Enter it to submit your scores or view results.
            </p>
            <TextInput
              placeholder="6-character code  e.g. AB3X7K"
              value={joinCode}
              onChange={(e) => {
                setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6));
                setJoinError("");
              }}
              onKeyDown={(e) => e.key === "Enter" && joinCode.length >= 4 && handleJoin("eval")}
              style={{
                fontFamily: "var(--font-mono)", letterSpacing: 4,
                fontSize: 18, textAlign: "center", marginBottom: 10,
              }}
            />
            {joinError && (
              <p style={{ fontSize: 13, color: "var(--error-text)", marginBottom: 10 }}>
                {joinError}
              </p>
            )}
            <div style={{ display: "flex", gap: 8 }}>
              <button
                className="btn-primary"
                style={{ flex: 1 }}
                disabled={joinCode.length < 4 || loading}
                onClick={() => handleJoin("eval")}
              >
                {loading ? "Loading…" : "Score It"}
              </button>
              <button
                className="btn-ghost"
                style={{ flex: 1 }}
                disabled={joinCode.length < 4 || loading}
                onClick={() => handleJoin("results")}
              >
                View Results
              </button>
            </div>
          </div>

          {/* ── Features Grid ── */}
          <section
            style={{
              marginBottom: 36,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 16,
            }}
          >
            {[
              {
                icon: "📊",
                title: "7 Framework Types",
                desc: "ICE, RICE, MoSCoW, Kano, Value vs. Effort, Eisenhower, Cost of Delay",
              },
              {
                icon: "👥",
                title: "Multi-Stakeholder",
                desc: "Collect input across departments and see agreement by group",
              },
              {
                icon: "🔥",
                title: "Agreement Heat Maps",
                desc: "Spot consensus and outliers with visual score distributions",
              },
              {
                icon: "📈",
                title: "Fleiss Kappa & Std Dev",
                desc: "Statistical inter-rater reliability on every rubric",
              },
              {
                icon: "🔒",
                title: "Secure by Design",
                desc: "Password-protected results, PBKDF2 hashing, security headers",
              },
              {
                icon: "♿",
                title: "WCAG 2.2 AA",
                desc: "Accessible colors, keyboard navigation, screen reader support",
              },
            ].map((f) => (
              <div
                key={f.title}
                style={{
                  background: "var(--bg-card)", border: "1px solid var(--border-default)",
                  borderRadius: 14, padding: "22px 18px",
                }}
              >
                <div style={{ fontSize: 24, marginBottom: 10 }}>{f.icon}</div>
                <div
                  style={{
                    fontFamily: "var(--font-heading)", fontSize: 14,
                    fontWeight: 600, color: "var(--text-primary)", marginBottom: 6,
                  }}
                >
                  {f.title}
                </div>
                <div style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.55 }}>
                  {f.desc}
                </div>
              </div>
            ))}
          </section>

          {/* ── SEO content: What is build vs buy? ── */}
          <section
            style={{
              background: "var(--bg-card)", border: "1px solid var(--border-default)",
              borderRadius: 18, padding: "36px 30px",
            }}
          >
            <h2
              style={{
                fontFamily: "var(--font-heading)", fontSize: 24, fontWeight: 600,
                color: "var(--text-primary)", marginBottom: 14,
              }}
            >
              What is a build vs. buy decision?
            </h2>
            <p style={{ fontSize: 15, color: "var(--text-secondary)", lineHeight: 1.75, marginBottom: 14 }}>
              A <strong>build vs. buy decision</strong> (sometimes called a{" "}
              <strong>make or buy analysis</strong>) is the choice between developing a capability
              internally or purchasing a commercial off-the-shelf solution. Teams weigh cost,
              time-to-value, strategic differentiation, maintenance burden, integration complexity,
              and opportunity cost.
            </p>
            <p style={{ fontSize: 15, color: "var(--text-secondary)", lineHeight: 1.75, marginBottom: 0 }}>
              <strong>Build or Buy</strong> gives product, engineering, operations, finance, and
              leadership stakeholders structured tools to score each dimension of the decision.
              Scores aggregate across evaluators so you can see where alignment is strong, where
              it&apos;s split, and where the data pushes you toward building in-house or buying from
              a vendor.
            </p>

            <h2
              style={{
                fontFamily: "var(--font-heading)", fontSize: 22, fontWeight: 600,
                color: "var(--text-primary)", marginTop: 32, marginBottom: 14,
              }}
            >
              When to use these tools
            </h2>
            <ul
              style={{
                fontSize: 15, color: "var(--text-secondary)", lineHeight: 1.75,
                paddingLeft: 22, marginBottom: 0,
              }}
            >
              <li style={{ marginBottom: 6 }}>
                Evaluating whether to build custom software or license a SaaS platform
              </li>
              <li style={{ marginBottom: 6 }}>
                Prioritizing a product backlog with ICE, RICE, or MoSCoW
              </li>
              <li style={{ marginBottom: 6 }}>
                Running a procurement or technology selection review with multiple stakeholders
              </li>
              <li style={{ marginBottom: 6 }}>
                Separating must-haves from nice-to-haves with the Kano model
              </li>
              <li style={{ marginBottom: 6 }}>
                Documenting the rationale behind a decision for leadership or audit
              </li>
            </ul>

            <h2
              style={{
                fontFamily: "var(--font-heading)", fontSize: 22, fontWeight: 600,
                color: "var(--text-primary)", marginTop: 32, marginBottom: 14,
              }}
            >
              Frequently asked questions
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: "var(--text-primary)", marginBottom: 6 }}>
                  How do you decide whether to build or buy software?
                </h3>
                <p style={{ fontSize: 14, color: "var(--text-body)", lineHeight: 1.7 }}>
                  Score dimensions like strategic differentiation, total cost of ownership, speed
                  to value, internal capacity, integration complexity, and risk. Collect input from
                  every affected stakeholder group, then compare aggregated scores.
                </p>
              </div>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: "var(--text-primary)", marginBottom: 6 }}>
                  What prioritization frameworks are available?
                </h3>
                <p style={{ fontSize: 14, color: "var(--text-body)", lineHeight: 1.7 }}>
                  Seven types: Value vs. Effort (Impact Matrix), ICE (Impact, Confidence, Ease),
                  RICE (Reach, Impact, Confidence, Effort), MoSCoW, Eisenhower Matrix,
                  Kano Model, and Cost of Delay. Each has its own scoring model and visualization.
                </p>
              </div>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: "var(--text-primary)", marginBottom: 6 }}>
                  Is Build or Buy really free?
                </h3>
                <p style={{ fontSize: 14, color: "var(--text-body)", lineHeight: 1.7 }}>
                  Yes. Build or Buy is a free, ad-free web tool. Create unlimited rubrics and
                  frameworks, invite any number of evaluators, and export results — no credit card required.
                </p>
              </div>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: "var(--text-primary)", marginBottom: 6 }}>
                  Who should use these tools?
                </h3>
                <p style={{ fontSize: 14, color: "var(--text-body)", lineHeight: 1.7 }}>
                  Product managers, engineering leaders, operations, procurement, finance, HR,
                  analytics, and executive leadership. Any cross-functional group making a
                  decision benefits from structured, multi-stakeholder input.
                </p>
              </div>
            </div>
          </section>

          {/* ── Contact CTA ── */}
          <div
            style={{
              marginTop: 36, background: "var(--hero-bg)", borderRadius: 18,
              padding: "36px 30px", textAlign: "center", position: "relative", overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute", top: -20, right: -20,
                width: 120, height: 120, borderRadius: "50%",
                background: "var(--hero-circle-1)", pointerEvents: "none",
              }}
            />
            <h3
              style={{
                fontFamily: "var(--font-heading)", fontSize: 22, fontWeight: 600,
                color: "var(--hero-text)", marginBottom: 8, position: "relative",
              }}
            >
              Questions, feedback, or ideas?
            </h3>
            <p
              style={{
                fontSize: 15, color: "var(--hero-text-muted)", lineHeight: 1.65,
                maxWidth: 440, margin: "0 auto 20px", position: "relative",
              }}
            >
              We&apos;d love to hear how you&apos;re using Build or Buy, or how we can make it
              better for your team.
            </p>
            <button
              onClick={() => onNavigate("contact")}
              className="donate-btn"
              style={{
                background: "var(--brand-accent)", color: "#fff", border: "none",
                borderRadius: 10, padding: "13px 32px", fontSize: 15,
                fontWeight: 600, cursor: "pointer", transition: "background 0.15s, transform 0.1s",
                position: "relative",
              }}
            >
              Get in Touch →
            </button>
          </div>

          {/* ── Donation ── */}
          <div
            style={{
              marginTop: 32, display: "flex", flexDirection: "column",
              alignItems: "center", gap: 10,
            }}
          >
            <p style={{ fontSize: 14, color: "var(--text-dim)", textAlign: "center" }}>
              Find this useful? Help keep it free and ad-free.
            </p>
            <a
              href="https://donate.stripe.com/eVq3cxbrpbp732g8Ra0Ny00"
              target="_blank"
              rel="noopener noreferrer"
              className="donate-btn"
              style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                background: "var(--brand-accent)", color: "#fff", borderRadius: 10,
                padding: "11px 22px", fontSize: 14, fontWeight: 600,
                textDecoration: "none", transition: "background 0.15s",
              }}
            >
              ♥ Support Build or Buy
            </a>
          </div>

          <Footer onContact={() => onNavigate("contact")} onNavigate={onNavigate} />
        </div>
      </div>

      {/* Password prompt modal */}
      {passwordPrompt && (
        <div
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 1000, padding: 20,
          }}
          onClick={() => setPasswordPrompt(null)}
        >
          <div
            style={{
              background: "var(--bg-card)", borderRadius: 16, padding: 28,
              maxWidth: 400, width: "100%", boxShadow: "var(--shadow-hover)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              style={{
                fontFamily: "var(--font-heading)", fontSize: 20, fontWeight: 600,
                color: "var(--text-primary)", marginBottom: 6,
              }}
            >
              Password Required
            </h3>
            <p style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 16, lineHeight: 1.6 }}>
              Results for <strong style={{ color: "var(--text-secondary)" }}>{passwordPrompt.title}</strong>{" "}
              are password protected.
            </p>
            <TextInput
              type="password"
              placeholder="Enter rubric password"
              value={passwordInput}
              onChange={(e) => { setPasswordInput(e.target.value); setPasswordError(""); }}
              onKeyDown={(e) => e.key === "Enter" && passwordInput.trim() && handlePasswordSubmit()}
              style={{ marginBottom: passwordError ? 4 : 12 }}
            />
            {passwordError && (
              <p style={{ fontSize: 13, color: "var(--error-text)", marginBottom: 12 }}>
                {passwordError}
              </p>
            )}
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn-ghost" style={{ flex: 1 }} onClick={() => setPasswordPrompt(null)}>
                Cancel
              </button>
              <button
                className="btn-primary" style={{ flex: 1 }}
                disabled={!passwordInput.trim() || passwordLoading}
                onClick={handlePasswordSubmit}
              >
                {passwordLoading ? "Verifying…" : "Unlock Results"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
