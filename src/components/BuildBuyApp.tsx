"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import HomeView from "@/components/views/HomeView";
import CreateView from "@/components/views/CreateView";
import EvaluateView from "@/components/views/EvaluateView";
import ResultsView from "@/components/views/ResultsView";
import ContactView from "@/components/views/ContactView";
import { LoginView, RegisterView, ForgotPasswordView, ResetPasswordView } from "@/components/views/AuthViews";
import DashboardView from "@/components/views/DashboardView";
import FrameworkCreateView from "@/components/views/FrameworkCreateView";
import FrameworkEvaluateView from "@/components/views/FrameworkEvaluateView";
import FrameworkResultsView from "@/components/views/FrameworkResultsView";
import FrameworkManageView from "@/components/views/FrameworkManageView";
import PrivacyView from "@/components/views/PrivacyView";
import TermsView from "@/components/views/TermsView";
import SuperAdminView from "@/components/views/SuperAdminView";
import { TextInput } from "@/components/Primitives";
import { getRubric, getResponses, verifyRubricPassword } from "@/lib/data";
import type { Rubric, EvalResponse } from "@/lib/constants";

interface User {
  id: string;
  email: string;
  name: string;
}

type View = "home" | "create" | "evaluate" | "evaluate-as-author" | "results" | "contact"
  | "login" | "register" | "forgot-password" | "reset-password" | "dashboard"
  | "framework-create" | "framework-evaluate" | "framework-results" | "framework-manage"
  | "privacy" | "terms" | "superadmin";

function parseHash(hash: string): { view: View; code?: string; tab?: "join" | "mine"; token?: string } {
  const h = hash.replace(/^#\/?/, "");
  if (h.startsWith("evaluate/")) {
    const code = h.slice(9).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    return code ? { view: "evaluate", code } : { view: "home" };
  }
  if (h.startsWith("results/")) {
    const code = h.slice(8).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    return code ? { view: "results", code } : { view: "home" };
  }
  if (h.startsWith("reset-password/")) {
    const token = h.slice(15);
    return token ? { view: "reset-password", token } : { view: "home" };
  }
  if (h.startsWith("framework-evaluate/")) {
    const code = h.slice(19).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    return code ? { view: "framework-evaluate" as View, code } : { view: "home" };
  }
  if (h.startsWith("framework-results/")) {
    const code = h.slice(18).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    return code ? { view: "framework-results" as View, code } : { view: "home" };
  }
  if (h.startsWith("framework-manage/")) {
    const code = h.slice(17).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    return code ? { view: "framework-manage" as View, code } : { view: "home" };
  }
  if (h === "framework-create") return { view: "framework-create" };
  if (h === "privacy") return { view: "privacy" };
  if (h === "terms") return { view: "terms" };
  if (h === "create") return { view: "create" };
  if (h === "my-rubrics") return { view: "home", tab: "mine" };
  if (h === "contact") return { view: "contact" };
  if (h === "login") return { view: "login" };
  if (h === "register") return { view: "register" };
  if (h === "forgot-password") return { view: "forgot-password" };
  if (h === "dashboard") return { view: "dashboard" };
  if (h === "superadmin") return { view: "superadmin" };
  return { view: "home" };
}

function toHash(view: View, rubricId?: string): string {
  switch (view) {
    case "create":
      return "#create";
    case "evaluate":
    case "evaluate-as-author":
      return rubricId ? `#evaluate/${rubricId}` : "";
    case "results":
      return rubricId ? `#results/${rubricId}` : "";
    case "contact":
      return "#contact";
    case "login":
      return "#login";
    case "register":
      return "#register";
    case "forgot-password":
      return "#forgot-password";
    case "dashboard":
      return "#dashboard";
    case "superadmin":
      return "#superadmin";
    case "framework-create":
      return "#framework-create";
    case "framework-evaluate":
      return rubricId ? `#framework-evaluate/${rubricId}` : "";
    case "framework-results":
      return rubricId ? `#framework-results/${rubricId}` : "";
    case "framework-manage":
      return rubricId ? `#framework-manage/${rubricId}` : "";
    case "privacy":
      return "#privacy";
    case "terms":
      return "#terms";
    default:
      return "";
  }
}

export default function BuildBuyApp() {
  const [view, setView] = useState<View>("home");
  const [rubric, setRubric] = useState<Rubric | null>(null);
  const [responses, setResponses] = useState<EvalResponse[]>([]);
  const [authorName, setAuthorName] = useState("");
  const [initialTab, setInitialTab] = useState<"join" | "mine">("join");
  const [routeLoading, setRouteLoading] = useState(false);
  const [passwordPrompt, setPasswordPrompt] = useState<Rubric | null>(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [returnTo, setReturnTo] = useState<View | null>(null);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [resetToken, setResetToken] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [framework, setFramework] = useState<any>(null);
  const rubricIdRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    fetch("/api/auth/session", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => { if (data.user) setUser(data.user); })
      .catch(() => {})
      .finally(() => setSessionChecked(true));
  }, []);

  const navigateToRoute = useCallback(
    async (route: { view: View; code?: string; tab?: "join" | "mine"; token?: string }) => {
      if (route.view === "home") {
        setInitialTab(route.tab ?? "join");
        setView("home");
        setRubric(null);
        rubricIdRef.current = undefined;
        setResponses([]);
        setAuthorName("");
        return;
      }

      if (route.view === "login" || route.view === "register" || route.view === "forgot-password" || route.view === "dashboard" || route.view === "framework-create" || route.view === "privacy" || route.view === "terms" || route.view === "superadmin") {
        setView(route.view);
        return;
      }
      if (route.view === "reset-password" && route.token) {
        setResetToken(route.token);
        setView("reset-password");
        return;
      }

      if (route.code && (route.view === "framework-evaluate" || route.view === "framework-results" || route.view === "framework-manage")) {
        setRouteLoading(true);
        try {
          const res = await fetch(`/api/frameworks?id=${route.code}`);
          const fw = await res.json();
          if (fw) {
            setFramework(fw);
            setView(route.view);
          } else {
            setView("home");
          }
        } catch {
          setView("home");
        }
        setRouteLoading(false);
        return;
      }

      if (route.code && (route.view === "evaluate" || route.view === "results")) {
        setRouteLoading(true);
        const r = await getRubric(route.code);
        if (r) {
          setRubric(r);
          rubricIdRef.current = r.id;
          if (route.view === "results" && r.hasPassword) {
            setPasswordPrompt(r);
            setPasswordInput("");
            setPasswordError("");
            setRouteLoading(false);
            return;
          }
          if (route.view === "results") {
            const resp = await getResponses(route.code);
            setResponses(resp);
          }
          setView(route.view);
        } else {
          setView("home");
          setRubric(null);
          rubricIdRef.current = undefined;
          setResponses([]);
        }
        setRouteLoading(false);
        return;
      }

      setView(route.view);
    },
    []
  );

  // Parse initial URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code")?.toUpperCase();
    if (code) {
      window.history.replaceState(null, "", `#evaluate/${code}`);
      navigateToRoute({ view: "evaluate", code });
      return;
    }
    const route = parseHash(window.location.hash);
    if (route.view !== "home" || route.tab) {
      navigateToRoute(route);
    }
  }, [navigateToRoute]);

  // Handle browser back/forward
  useEffect(() => {
    const onPopState = () => navigateToRoute(parseHash(window.location.hash));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [navigateToRoute]);

  const handleNavigate = useCallback((target: string) => {
    if (target === "home") {
      setView("home");
      setRubric(null);
      rubricIdRef.current = undefined;
      setResponses([]);
      setAuthorName("");
      setInitialTab("join");
      window.history.pushState(null, "", window.location.pathname);
    } else if (target === "my-rubrics") {
      setView("home");
      setInitialTab("mine");
      window.history.pushState(null, "", "#my-rubrics");
    } else if (target.startsWith("results/")) {
      const code = target.slice(8);
      navigateToRoute({ view: "results", code });
      window.history.pushState(null, "", `#${target}`);
    } else if (target.startsWith("framework-evaluate/")) {
      const code = target.slice(19);
      navigateToRoute({ view: "framework-evaluate", code });
      window.history.pushState(null, "", `#${target}`);
    } else if (target.startsWith("framework-results/")) {
      const code = target.slice(18);
      navigateToRoute({ view: "framework-results", code });
      window.history.pushState(null, "", `#${target}`);
    } else if (target.startsWith("framework-manage/")) {
      const code = target.slice(17);
      navigateToRoute({ view: "framework-manage", code });
      window.history.pushState(null, "", `#${target}`);
    } else {
      setView(target as View);
      const hash = toHash(target as View, rubricIdRef.current);
      if (hash) window.history.pushState(null, "", hash);
    }
  }, [navigateToRoute]);

  const handleRubricLoaded = useCallback((r: Rubric, resp?: EvalResponse[]) => {
    setRubric(r);
    rubricIdRef.current = r.id;
    if (resp) setResponses(resp);
  }, []);

  const handleRubricCreated = useCallback((r: Rubric) => {
    setRubric(r);
    rubricIdRef.current = r.id;
    setAuthorName(r.authorName);
    setResponses([]);
  }, []);

  const handleResponsesLoaded = useCallback((resp: EvalResponse[]) => {
    setResponses(resp);
  }, []);

  const handlePasswordSubmit = useCallback(async () => {
    if (!passwordPrompt) return;
    setPasswordLoading(true);
    setPasswordError("");
    const valid = await verifyRubricPassword(passwordPrompt.id, passwordInput);
    if (valid) {
      const resp = await getResponses(passwordPrompt.id);
      setResponses(resp);
      setView("results");
      setPasswordPrompt(null);
      setPasswordInput("");
    } else {
      setPasswordError("Incorrect password");
    }
    setPasswordLoading(false);
  }, [passwordPrompt, passwordInput]);

  const handlePasswordCancel = useCallback(() => {
    setPasswordPrompt(null);
    setPasswordInput("");
    setPasswordError("");
    setView("home");
    setRubric(null);
    rubricIdRef.current = undefined;
    window.history.pushState(null, "", window.location.pathname);
  }, []);

  if (passwordPrompt) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          fontFamily: "var(--font-body)",
          background: "var(--bg-page)",
        }}
      >
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-default)",
            borderRadius: 12,
            padding: "32px 28px",
            maxWidth: 380,
            width: "100%",
            margin: "0 16px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 32, marginBottom: 8 }}>🔒</div>
          <h2
            style={{
              fontSize: 18,
              fontWeight: 600,
              color: "var(--text-primary)",
              margin: "0 0 4px",
            }}
          >
            Password Required
          </h2>
          <p
            style={{
              fontSize: 13,
              color: "var(--text-muted)",
              margin: "0 0 20px",
            }}
          >
            Enter the password to view results for{" "}
            <strong>{passwordPrompt.title}</strong>
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handlePasswordSubmit();
            }}
          >
            <TextInput
              value={passwordInput}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setPasswordInput(e.target.value);
                setPasswordError("");
              }}
              placeholder="Password"
              type="password"
              autoFocus
            />
            {passwordError && (
              <p
                style={{
                  color: "var(--error-text)",
                  fontSize: 13,
                  margin: "8px 0 0",
                }}
              >
                {passwordError}
              </p>
            )}
            <div
              style={{
                display: "flex",
                gap: 8,
                marginTop: 16,
                justifyContent: "center",
              }}
            >
              <button
                type="button"
                onClick={handlePasswordCancel}
                style={{
                  padding: "8px 20px",
                  borderRadius: 8,
                  border: "1px solid var(--border-default)",
                  background: "transparent",
                  color: "var(--text-muted)",
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!passwordInput.trim() || passwordLoading}
                style={{
                  padding: "8px 20px",
                  borderRadius: 8,
                  border: "none",
                  background: "var(--brand-navy)",
                  color: "var(--bg-card)",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: passwordInput.trim() && !passwordLoading ? "pointer" : "default",
                  opacity: !passwordInput.trim() || passwordLoading ? 0.5 : 1,
                }}
              >
                {passwordLoading ? "Verifying…" : "Unlock"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const handleLogin = useCallback((u: User) => {
    const target = returnTo ?? "dashboard";
    setUser(u);
    setReturnTo(null);
    setView(target);
    window.history.pushState(null, "", `#${target}`);
  }, [returnTo]);

  const needsAccount = sessionChecked && !user && (view === "create" || view === "framework-create");

  useEffect(() => {
    if (needsAccount) {
      setReturnTo(view);
      setView("register");
      // Replace, so Back does not bounce the visitor to registration again.
      window.history.replaceState(null, "", "#register");
    } else if (view === "home") {
      setReturnTo(null);
    }
  }, [needsAccount, view]);

  const handleLogout = useCallback(async () => {
    await fetch("/api/auth/session", { method: "DELETE", credentials: "include" });
    setUser(null);
    setView("home");
    window.history.pushState(null, "", window.location.pathname);
  }, []);

  if ((!sessionChecked && view !== "home") || needsAccount) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", fontFamily: "var(--font-body)", color: "var(--text-muted)", fontSize: 15 }}>
        Loading&hellip;
      </div>
    );
  }

  if (view === "login") {
    return <LoginView onNavigate={handleNavigate} onLogin={handleLogin} />;
  }
  if (view === "register") {
    return <RegisterView
      onNavigate={handleNavigate}
      onLogin={handleLogin}
      notice={returnTo ? "Create a free account to continue, or sign in if you have one." : undefined}
    />;
  }
  if (view === "forgot-password") {
    return <ForgotPasswordView onNavigate={handleNavigate} />;
  }
  if (view === "reset-password") {
    return <ResetPasswordView token={resetToken} onNavigate={handleNavigate} onLogin={handleLogin} />;
  }
  if (view === "dashboard" && user) {
    return (
      <DashboardView
        user={user}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        onUserUpdate={(u) => setUser(u)}
      />
    );
  }

  if (view === "superadmin" && user) {
    return <SuperAdminView onNavigate={handleNavigate} />;
  }

  if (view === "framework-create") {
    return (
      <FrameworkCreateView
        onNavigate={handleNavigate}
        onFrameworkCreated={(fw) => {
          setFramework(fw);
          setView("framework-results");
          window.history.pushState(null, "", `#framework-results/${fw.id}`);
        }}
      />
    );
  }
  if (view === "framework-evaluate" && framework) {
    return <FrameworkEvaluateView framework={framework} onNavigate={handleNavigate} />;
  }
  if (view === "framework-results" && framework) {
    return <FrameworkResultsView framework={framework} onNavigate={handleNavigate} />;
  }
  if (view === "framework-manage" && framework) {
    return (
      <FrameworkManageView
        framework={framework}
        onNavigate={handleNavigate}
        onFrameworkUpdated={(fw) => setFramework(fw)}
      />
    );
  }
  if (view === "privacy") {
    return <PrivacyView onNavigate={handleNavigate} />;
  }
  if (view === "terms") {
    return <TermsView onNavigate={handleNavigate} />;
  }

  if (routeLoading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          fontFamily: "var(--font-body)",
          color: "var(--text-muted)",
          fontSize: 15,
        }}
      >
        Loading…
      </div>
    );
  }

  if (view === "home") {
    return (
      <HomeView
        onNavigate={handleNavigate}
        onRubricLoaded={handleRubricLoaded}
        initialTab={initialTab}
        user={user}
      />
    );
  }

  if (view === "create") {
    return <CreateView onNavigate={handleNavigate} onRubricCreated={handleRubricCreated} />;
  }

  if ((view === "evaluate" || view === "evaluate-as-author") && rubric) {
    return (
      <EvaluateView
        rubric={rubric}
        initialName={view === "evaluate-as-author" ? authorName : ""}
        onNavigate={handleNavigate}
        onResponsesLoaded={handleResponsesLoaded}
      />
    );
  }

  if (view === "results" && rubric) {
    return (
      <ResultsView
        rubric={rubric}
        initialResponses={responses}
        onNavigate={handleNavigate}
      />
    );
  }

  if (view === "contact") {
    return <ContactView onNavigate={handleNavigate} />;
  }

  return (
    <HomeView
      onNavigate={handleNavigate}
      onRubricLoaded={handleRubricLoaded}
      initialTab={initialTab}
      user={user}
    />
  );
}
