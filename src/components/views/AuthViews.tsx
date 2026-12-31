"use client";

import Logo from "@/components/Logo";
import { useState } from "react";
import { Card, FieldLabel, TextInput } from "@/components/Primitives";
import Showcase from "@/components/home/Showcase";
import showcaseStyles from "@/components/home/showcase.module.css";

const styles = {
  page: {
    display: "flex" as const,
    justifyContent: "center" as const,
    alignItems: "center" as const,
    minHeight: "100vh",
    padding: "24px 16px",
    fontFamily: "var(--font-body)",
  },
  container: { maxWidth: 420, width: "100%" },
  logo: {
    textAlign: "center" as const,
    marginBottom: 24,
  },
  title: {
    fontFamily: "var(--font-heading)",
    fontSize: 24,
    fontWeight: 600,
    color: "var(--text-primary)",
    margin: "0 0 4px",
    textAlign: "center" as const,
  },
  subtitle: {
    fontSize: 14,
    color: "var(--text-muted)",
    margin: "0 0 24px",
    textAlign: "center" as const,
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
  link: {
    color: "var(--brand-accent)",
    cursor: "pointer",
    background: "none",
    border: "none",
    padding: 0,
    fontSize: 14,
    fontWeight: 500 as const,
    textDecoration: "underline",
    fontFamily: "var(--font-body)",
  },
  footer: {
    textAlign: "center" as const,
    marginTop: 16,
    fontSize: 14,
    color: "var(--text-muted)",
  },
  reqList: {
    fontSize: 12,
    color: "var(--text-dim)",
    margin: "-8px 0 16px",
    paddingLeft: 16,
    lineHeight: 1.8,
  },
};

function PasswordRequirements({ password }: { password: string }) {
  const checks = [
    { label: "12+ characters", ok: password.length >= 12 },
    { label: "Uppercase letter", ok: /[A-Z]/.test(password) },
    { label: "Lowercase letter", ok: /[a-z]/.test(password) },
    { label: "Number", ok: /[0-9]/.test(password) },
    { label: "Special character", ok: /[^a-zA-Z0-9]/.test(password) },
  ];

  if (!password) return null;

  return (
    <ul style={styles.reqList}>
      {checks.map((c) => (
        <li key={c.label} style={{ color: c.ok ? "var(--success-text)" : "var(--text-dim)" }}>
          {c.ok ? "\u2713" : "\u2022"} {c.label}
        </li>
      ))}
    </ul>
  );
}

interface AuthViewProps {
  onNavigate: (view: string) => void;
  onLogin: (user: { id: string; email: string; name: string }) => void;
}

export function LoginView({ onNavigate, onLogin }: AuthViewProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        setLoading(false);
        return;
      }
      onLogin(data.user);
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.logo}>
          <Logo onClick={() => onNavigate("home")} size={15} />
        </div>
        <Card>
          <h1 style={styles.title}>Sign In</h1>
          <p style={styles.subtitle}>Welcome back to Build or Buy</p>

          {error && <div style={styles.error}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <FieldLabel>Email</FieldLabel>
            <TextInput
              type="email"
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              placeholder="you@company.com"
              autoComplete="email"
              autoFocus
              required
            />
            <FieldLabel>Password</FieldLabel>
            <TextInput
              type="password"
              value={password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
            <div style={{ textAlign: "right", marginTop: -8, marginBottom: 16 }}>
              <button
                type="button"
                style={styles.link}
                onClick={() => onNavigate("forgot-password")}
              >
                Forgot password?
              </button>
            </div>
            <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%" }}>
              {loading ? "Signing in\u2026" : "Sign In"}
            </button>
          </form>
        </Card>
        <div style={styles.footer}>
          Don&apos;t have an account?{" "}
          <button style={styles.link} onClick={() => onNavigate("register")}>
            Create one
          </button>
        </div>
      </div>
    </div>
  );
}

export function RegisterView({ onNavigate, onLogin, notice }: AuthViewProps & { notice?: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, marketingOptIn }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed");
        setLoading(false);
        return;
      }
      onLogin(data.user);
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", padding: "24px 16px 48px", fontFamily: "var(--font-body)" }}>
      <div style={styles.logo}>
        <Logo onClick={() => onNavigate("home")} size={15} />
      </div>
      <div className={showcaseStyles.layout}>
      <div className={showcaseStyles.form}>
        <Card>
          <h1 style={styles.title}>Create Account</h1>
          <p style={styles.subtitle}>Free. Save, share and report on every decision.</p>

          {error && <div style={styles.error}>{error}</div>}

          {notice && <p className="warn-box" style={{ marginBottom: 16 }}>{notice}</p>}

          <form onSubmit={handleSubmit}>
            <FieldLabel>Full Name</FieldLabel>
            <TextInput
              value={name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
              placeholder="Your name"
              autoComplete="name"
              autoFocus
              required
            />
            <FieldLabel>Email</FieldLabel>
            <TextInput
              type="email"
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              placeholder="you@company.com"
              autoComplete="email"
              required
            />
            <FieldLabel>Password</FieldLabel>
            <TextInput
              type="password"
              value={password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              autoComplete="new-password"
              required
            />
            <PasswordRequirements password={password} />
            <FieldLabel>Confirm Password</FieldLabel>
            <TextInput
              type="password"
              value={confirm}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirm(e.target.value)}
              placeholder="Confirm your password"
              autoComplete="new-password"
              required
            />
            <label
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 10,
                fontSize: 13,
                color: "var(--text-muted)",
                margin: "4px 0 20px",
                cursor: "pointer",
                lineHeight: 1.5,
              }}
            >
              <input
                type="checkbox"
                checked={marketingOptIn}
                onChange={(e) => setMarketingOptIn(e.target.checked)}
                style={{ marginTop: 3, accentColor: "var(--brand-accent)" }}
              />
              <span>
                I&apos;d like to receive product updates, tips, and occasional news from Build or Buy.
                You can unsubscribe anytime.
              </span>
            </label>
            <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%" }}>
              {loading ? "Creating account\u2026" : "Create Account"}
            </button>
          </form>
        </Card>
        <div style={styles.footer}>
          Already have an account?{" "}
          <button style={styles.link} onClick={() => onNavigate("login")}>
            Sign in
          </button>
        </div>
      </div>
      <Showcase />
      </div>
    </div>
  );
}

export function ForgotPasswordView({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Request failed");
        setLoading(false);
        return;
      }
      setSent(true);
    } catch {
      setError("Something went wrong.");
    }
    setLoading(false);
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.logo}>
          <Logo onClick={() => onNavigate("home")} size={15} />
        </div>
        <Card>
          <h1 style={styles.title}>Reset Password</h1>
          <p style={styles.subtitle}>
            Enter your email and we&apos;ll send you a reset link
          </p>

          {error && <div style={styles.error}>{error}</div>}
          {sent && (
            <div style={styles.success}>
              If an account exists with that email, you&apos;ll receive a password reset link shortly.
            </div>
          )}

          {!sent && (
            <form onSubmit={handleSubmit}>
              <FieldLabel>Email</FieldLabel>
              <TextInput
                type="email"
                value={email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                placeholder="you@company.com"
                autoComplete="email"
                autoFocus
                required
              />
              <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%" }}>
                {loading ? "Sending\u2026" : "Send Reset Link"}
              </button>
            </form>
          )}
        </Card>
        <div style={styles.footer}>
          <button style={styles.link} onClick={() => onNavigate("login")}>
            Back to sign in
          </button>
        </div>
      </div>
    </div>
  );
}

export function ResetPasswordView({
  token,
  onNavigate,
  onLogin,
}: {
  token: string;
  onNavigate: (view: string) => void;
  onLogin: (user: { id: string; email: string; name: string }) => void;
}) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Reset failed");
        setLoading(false);
        return;
      }
      onLogin(data.user);
    } catch {
      setError("Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.logo}>
          <Logo onClick={() => onNavigate("home")} size={15} />
        </div>
        <Card>
          <h1 style={styles.title}>Choose New Password</h1>
          <p style={styles.subtitle}>Enter your new password below</p>

          {error && <div style={styles.error}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <FieldLabel>New Password</FieldLabel>
            <TextInput
              type="password"
              value={password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              autoComplete="new-password"
              autoFocus
              required
            />
            <PasswordRequirements password={password} />
            <FieldLabel>Confirm New Password</FieldLabel>
            <TextInput
              type="password"
              value={confirm}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirm(e.target.value)}
              placeholder="Confirm your password"
              autoComplete="new-password"
              required
            />
            <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%" }}>
              {loading ? "Resetting\u2026" : "Reset Password"}
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
}
