"use client";

import Link from "next/link";
import { useState } from "react";
import Logo from "@/components/Logo";
import Footer from "@/components/Footer";
import { RoleIcon } from "@/components/home/art";
import GuideCards from "@/components/home/GuideCards";
import { HeatShot, MatrixShot, VerdictShot } from "@/components/home/ProductShots";
import styles from "@/components/home/home.module.css";
import { articleCards, frameworkCards } from "@/lib/seo/cards";
import { ROLES } from "@/lib/seo";
import { HOME_FAQ } from "@/lib/seo/home-faq";
import { getRubric, getResponses } from "@/lib/data";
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

const STEPS = [
  { title: "Set it up", text: "Pick a rubric or a framework and add your options." },
  { title: "Share a code", text: "Your team scores on their own. No account needed." },
  { title: "Decide together", text: "See the ranking, the gaps and why they exist." },
];

export default function HomeView({ onNavigate, onRubricLoaded, user }: HomeViewProps) {
  const [joinCode, setJoinCode] = useState("");
  const [joinError, setJoinError] = useState("");
  const [loading, setLoading] = useState(false);

  // A code can belong to a rubric or to a prioritization framework.
  async function handleJoin(mode: "eval" | "results") {
    const code = joinCode.trim().toUpperCase();
    if (code.length < 4) return;
    setLoading(true);
    setJoinError("");
    try {
      const rubric = await getRubric(code);
      if (rubric) {
        onRubricLoaded(rubric, mode === "results" ? await getResponses(code) : undefined);
        onNavigate(mode === "results" ? "results" : "evaluate");
        return;
      }
      const res = await fetch(`/api/frameworks?id=${encodeURIComponent(code)}`);
      if (res.ok && (await res.json())) {
        onNavigate(`framework-${mode === "results" ? "results" : "evaluate"}/${code}`);
        return;
      }
      setJoinError("We couldn't find that code. Check it and try again.");
    } catch {
      setJoinError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const createButtons = (
    <div className={styles.actions}>
      <button className={styles.primary} onClick={() => onNavigate("create")}>Create Rubric</button>
      <button className={styles.secondary} onClick={() => onNavigate("framework-create")}>Create Framework</button>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", fontFamily: "var(--font-body)" }}>
      <section className={styles.hero}>
        <div className={styles.wrap}>
          <nav className={styles.nav} aria-label="Main">
            <span className={styles.brand}><Logo size={15} /><span className={styles.brandName}>Build or Buy</span></span>
            <div className={styles.navLinks}>
              <a href="#guides">Guides</a>
              <button onClick={() => onNavigate(user ? "dashboard" : "login")}>{user ? "My Dashboard" : "Sign In"}</button>
              {!user && <button className={styles.signup} onClick={() => onNavigate("register")}>Create account</button>}
            </div>
          </nav>

          <div className={styles.heroGrid}>
            <div>
              <h1 className={styles.h1}>Make better decisions, <em>together.</em></h1>
              <p className={styles.lead}>
                The free build vs. buy and prioritization tool. Score options as a team and see where you agree, and where you don&apos;t.
              </p>
              {createButtons}
              <p className={styles.note}>Free to use. Set up an account in seconds.</p>

              <form className={styles.join} onSubmit={(e) => { e.preventDefault(); handleJoin("eval"); }}>
                <label htmlFor="join-code">Have a code from your team?</label>
                <div className={styles.joinRow}>
                  <input
                    id="join-code"
                    value={joinCode}
                    maxLength={6}
                    autoComplete="off"
                    placeholder="ABC123"
                    onChange={(e) => { setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "")); setJoinError(""); }}
                  />
                  <button type="submit" disabled={loading || joinCode.length < 4}>Score It</button>
                  <button type="button" disabled={loading || joinCode.length < 4} onClick={() => handleJoin("results")}>View Results</button>
                </div>
                {joinError && <p className={styles.joinError} role="alert">{joinError}</p>}
              </form>
            </div>
            <VerdictShot />
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.compact}`} aria-labelledby="how">
        <div className={styles.wrap}>
          <h2 id="how" className="sr-only">How it works</h2>
          <ol className={styles.steps}>
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <span className={styles.num} aria-hidden="true">{i + 1}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`${styles.section} ${styles.alt}`} aria-label="What you get">
        <div className={styles.wrap}>
          <div className={styles.feature}>
            <div>
              <h2 className={styles.h3}>See where your team disagrees</h2>
              <p className={styles.sub}>Heat maps and department filters show which scores to talk about first.</p>
              <button className={styles.textButton} onClick={() => onNavigate("framework-create")}>Try it with your team →</button>
            </div>
            <HeatShot />
          </div>
          <div className={`${styles.feature} ${styles.flip}`}>
            <div>
              <h2 className={styles.h3}>Turn a long list into a clear plan</h2>
              <p className={styles.sub}>RICE, ICE, MoSCoW, Kano and more. Export a polished PDF or a CSV for your next review.</p>
              <a className={styles.textButton} href="#guides">Compare the frameworks →</a>
            </div>
            <MatrixShot />
          </div>
        </div>
      </section>

      <section id="guides" className={styles.section} aria-labelledby="guides-title">
        <div className={styles.wrap}>
          <div className={styles.center}>
            <h2 id="guides-title" className={styles.h2}>Pick the right method</h2>
            <p className={styles.sub}>Short, practical guides to every framework, and to the build vs. buy call.</p>
          </div>

          <h3 className={styles.groupTitle}>Prioritization frameworks</h3>
          <GuideCards cards={[...frameworkCards, { path: "/guides", art: "compare", title: "Not sure which?", text: "Compare them all and start with the one that fits your question.", more: "See all guides" }]} />

          <h3 className={styles.groupTitle}>Build vs. buy</h3>
          <GuideCards cards={articleCards} wide />

          <h3 className={styles.groupTitle}>Guides for your role</h3>
          <ul className={styles.roles} style={{ marginTop: 0 }}>
            {ROLES.map((role) => (
              <li key={role.slug}>
                <Link href={`/for/${role.slug}`}><RoleIcon slug={role.slug} />{role.nav}</Link>
              </li>
            ))}
          </ul>
          <Link href="/guides" className={styles.allGuides}>Browse all guides →</Link>
        </div>
      </section>

      <section className={`${styles.section} ${styles.alt}`} aria-labelledby="faq-title">
        <div className={styles.wrap}>
          <div className={styles.center}>
            <h2 id="faq-title" className={styles.h2}>What is a build vs. buy decision?</h2>
            <p className={styles.sub}>
              It is the choice between making a capability yourself and paying for one that exists. Cost, time, team capacity and strategy all count, so it helps to score them openly.
            </p>
          </div>
          <div className={styles.faq}>
            {HOME_FAQ.map((f) => (
              <details key={f.q} name="faq">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.closing}>
        <div className={styles.wrap}>
          <h2 className={styles.h2}>Bring your next decision</h2>
          {createButtons}
          <p>
            Questions? <button onClick={() => onNavigate("contact")}>Contact us</button> · Find it useful?{" "}
            <a href="https://donate.stripe.com/eVq3cxbrpbp732g8Ra0Ny00" target="_blank" rel="noopener noreferrer">Support the project</a>
          </p>
        </div>
      </section>

      <Footer onContact={() => onNavigate("contact")} onNavigate={onNavigate} />
    </div>
  );
}
