// Short descriptions for the guide cards. The full descriptions live with each guide.
import { FRAMEWORK_GUIDES, ARTICLES, ROLES } from "./index";

const FRAMEWORK_TEXT: Record<string, string> = {
  rice: "Rank roadmap bets by reach, impact, confidence and effort.",
  ice: "Triage ideas fast with impact, confidence and ease.",
  moscow: "Sort a release into Must, Should, Could and Won't.",
  "kano-model": "Tell basic expectations apart from delighters.",
  "value-vs-effort": "Find quick wins and avoid time sinks on a 2×2.",
  "eisenhower-matrix": "Separate what is urgent from what is important.",
  "cost-of-delay": "See what waiting really costs, and do that first.",
};

const ARTICLE_TEXT: Record<string, string> = {
  "/build-vs-buy-framework": "The dimensions that matter and how to score them.",
  "/build-vs-buy-template": "A ready-made structure for your next evaluation.",
  "/make-or-buy-decision": "Cost, capacity and strategy, weighed properly.",
};

export const frameworkCards = FRAMEWORK_GUIDES.map((g) => ({ path: `/frameworks/${g.slug}`, art: g.slug, title: g.nav, text: FRAMEWORK_TEXT[g.slug] ?? g.description }));
export const articleCards = ARTICLES.map((a) => ({ path: a.path, art: a.path.slice(1), title: a.label, text: ARTICLE_TEXT[a.path] ?? "" }));

const ROLE_TEXT: Record<string, string> = {
  "product-managers": "Rank a backlog with your stakeholders' input.",
  "program-managers": "Align teams and record why you decided.",
  "vp-engineering": "Weigh capacity, platform work and vendors.",
  cto: "Make build vs. buy calls you can defend.",
  "chief-product-officers": "Compare bets across the portfolio.",
};

export const roleCards = ROLES.map((g) => ({ path: `/for/${g.slug}`, art: g.slug, title: g.nav, text: ROLE_TEXT[g.slug] ?? g.description }));
export const allCards = [...frameworkCards, ...articleCards, ...roleCards];
