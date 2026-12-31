"use client";

// What an account gets you, plus a "which method fits?" picker built on the guides.
// It rotates on its own until the visitor hovers, focuses, pauses or picks a question.
import { useEffect, useState } from "react";
import Art from "./art";
import styles from "./showcase.module.css";
import { articleCards, frameworkCards } from "@/lib/seo/cards";

const BENEFITS = [
  "Keep every rubric and framework in one place",
  "Invite your team with a code. They don't need accounts",
  "See where people agree, and where they don't",
  "Export PDF and CSV reports, and protect results with a password",
];

const QUESTIONS: [string, string][] = [
  ["Should we build it or buy it?", "/build-vs-buy-framework"],
  ["Which roadmap bets deserve this quarter?", "/frameworks/rice"],
  ["What has to ship in this release?", "/frameworks/moscow"],
  ["Where are the quick wins?", "/frameworks/value-vs-effort"],
  ["Which features will customers notice?", "/frameworks/kano-model"],
  ["What does waiting cost us?", "/frameworks/cost-of-delay"],
  ["Which early ideas are worth a look?", "/frameworks/ice"],
  ["What needs attention today?", "/frameworks/eisenhower-matrix"],
];

const SLIDES = QUESTIONS.map(([question, path]) => ({ question, ...[...articleCards, ...frameworkCards].find((c) => c.path === path)! }));

const ROTATE_MS = 5000;

export default function Showcase() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [held, setHeld] = useState(false);

  // Rotate only for visitors who haven't asked for less motion.
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!playing || held) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), ROTATE_MS);
    return () => clearInterval(timer);
  }, [playing, held]);

  const slide = SLIDES[index];

  return (
    <aside className={styles.panel} aria-labelledby="showcase-title">
      <h2 id="showcase-title" className={styles.title}>What you get, free</h2>
      <ul className={styles.benefits}>
        {BENEFITS.map((b) => (
          <li key={b}><span aria-hidden="true">✓</span>{b}</li>
        ))}
      </ul>

      <div
        onMouseEnter={() => setHeld(true)}
        onMouseLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false); }}
      >
        <div className={styles.pickerHead}>
          <h3>What are you deciding?</h3>
          <button type="button" onClick={() => setPlaying(!playing)}>{playing ? "❚❚ Pause" : "▶ Play"}</button>
        </div>

        <div className={styles.slide} aria-live={playing ? "off" : "polite"}>
          <div className={styles.art}><Art name={slide.art} /></div>
          <div className={styles.slideText}>
            <p className={styles.method}>{slide.title}</p>
            <p>{slide.text}</p>
            <a href={slide.path} target="_blank" rel="noopener">
              Read the guide <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>

        <ul className={styles.questions}>
          {SLIDES.map((s, i) => (
            <li key={s.path}>
              <button type="button" aria-pressed={i === index} onClick={() => { setIndex(i); setPlaying(false); }}>
                {s.question}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
