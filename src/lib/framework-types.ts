export const FRAMEWORK_TYPES = {
  "value-effort": {
    name: "Value vs. Effort",
    shortName: "Impact Matrix",
    description: "Plot items on a 2x2 grid to spot quick wins (high value, low effort) and avoid time sinks.",
    dimensions: [
      { id: "value", name: "Value", min: 1, max: 5 },
      { id: "effort", name: "Effort", min: 1, max: 5 },
    ],
    scoring: "quadrant",
  },
  ice: {
    name: "ICE",
    shortName: "Impact, Confidence, Ease",
    description: "Quick scoring model: multiply Impact x Confidence x Ease for a composite score.",
    dimensions: [
      { id: "impact", name: "Impact", min: 1, max: 10 },
      { id: "confidence", name: "Confidence", min: 1, max: 10 },
      { id: "ease", name: "Ease", min: 1, max: 10 },
    ],
    scoring: "multiply",
  },
  rice: {
    name: "RICE",
    shortName: "Reach x Impact x Confidence / Effort",
    description: "Adds audience size and effort division so big-reach bets surface appropriately.",
    dimensions: [
      { id: "reach", name: "Reach (users/quarter)", min: 1, max: 10000, step: 100 },
      { id: "impact", name: "Impact", min: 0.25, max: 3, step: 0.25, labels: { 0.25: "Minimal", 0.5: "Low", 1: "Medium", 2: "High", 3: "Massive" } },
      { id: "confidence", name: "Confidence %", min: 10, max: 100, step: 10 },
      { id: "effort", name: "Effort (person-months)", min: 0.5, max: 24, step: 0.5 },
    ],
    scoring: "rice",
  },
  moscow: {
    name: "MoSCoW",
    shortName: "Must, Should, Could, Won't",
    description: "Groups scope into buckets rather than numeric scores. Best for release cutoffs.",
    dimensions: [
      { id: "priority", name: "Priority", options: ["Must", "Should", "Could", "Won't"] },
    ],
    scoring: "categorical",
  },
  eisenhower: {
    name: "Eisenhower Matrix",
    shortName: "Urgent vs. Important",
    description: "Splits work into Do, Schedule, Delegate, and Delete quadrants.",
    dimensions: [
      { id: "urgent", name: "Urgent", min: 1, max: 5 },
      { id: "important", name: "Important", min: 1, max: 5 },
    ],
    scoring: "quadrant",
  },
  kano: {
    name: "Kano Model",
    shortName: "Customer Satisfaction",
    description: "Separates basic expectations, performance features, and delighters using customer feedback.",
    dimensions: [
      { id: "functional", name: "With this feature, how do you feel?", options: ["Like", "Expect", "Neutral", "Tolerate", "Dislike"] },
      { id: "dysfunctional", name: "Without this feature, how do you feel?", options: ["Like", "Expect", "Neutral", "Tolerate", "Dislike"] },
    ],
    scoring: "kano",
  },
  "cost-of-delay": {
    name: "Cost of Delay",
    shortName: "Value Lost by Waiting",
    description: "Ranks work by how much value you lose by waiting. Best for deadlines and churn risks.",
    dimensions: [
      { id: "user_value", name: "User/Business Value", min: 1, max: 10 },
      { id: "time_criticality", name: "Time Criticality", min: 1, max: 10 },
      { id: "risk_reduction", name: "Risk Reduction / Opportunity Enablement", min: 1, max: 10 },
      { id: "duration", name: "Job Duration (weeks)", min: 1, max: 52, step: 1 },
    ],
    scoring: "wsjf",
  },
} as const;

export type FrameworkType = keyof typeof FRAMEWORK_TYPES;

export function generateFrameworkId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let id = "";
  for (let i = 0; i < 6; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

export function computeScore(type: FrameworkType, scores: Record<string, number | string>): number | string | null {
  switch (type) {
    case "value-effort":
    case "eisenhower":
      return null;
    case "ice":
      return ((scores.impact as number) || 0) * ((scores.confidence as number) || 0) * ((scores.ease as number) || 0);
    case "rice": {
      const effort = (scores.effort as number) || 1;
      return +((((scores.reach as number) || 0) * ((scores.impact as number) || 0) * (((scores.confidence as number) || 0) / 100)) / effort).toFixed(1);
    }
    case "moscow":
      return scores.priority as string;
    case "kano":
      return classifyKano(scores.functional as string, scores.dysfunctional as string);
    case "cost-of-delay": {
      const cod = ((scores.user_value as number) || 0) + ((scores.time_criticality as number) || 0) + ((scores.risk_reduction as number) || 0);
      const dur = (scores.duration as number) || 1;
      return +(cod / dur).toFixed(2);
    }
  }
}

function classifyKano(functional: string, dysfunctional: string): string {
  const kanoMatrix: Record<string, Record<string, string>> = {
    Like:      { Like: "Questionable", Expect: "Attractive",  Neutral: "Attractive",    Tolerate: "Attractive",   Dislike: "One-dimensional" },
    Expect:    { Like: "Reverse",      Expect: "Indifferent", Neutral: "Indifferent",   Tolerate: "Must-be",      Dislike: "Must-be" },
    Neutral:   { Like: "Reverse",      Expect: "Indifferent", Neutral: "Indifferent",   Tolerate: "Must-be",      Dislike: "Must-be" },
    Tolerate:  { Like: "Reverse",      Expect: "Indifferent", Neutral: "Indifferent",   Tolerate: "Indifferent",  Dislike: "Must-be" },
    Dislike:   { Like: "Reverse",      Expect: "Reverse",     Neutral: "Reverse",       Tolerate: "Reverse",      Dislike: "Questionable" },
  };
  return kanoMatrix[functional]?.[dysfunctional] ?? "Indifferent";
}
