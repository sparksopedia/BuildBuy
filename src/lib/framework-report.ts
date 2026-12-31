import { FRAMEWORK_TYPES, type FrameworkType, computeScore } from "./framework-types";

export interface FrameworkItem {
  id: string;
  name: string;
  description?: string;
  sort_order: number;
}

export interface RawResponse {
  id: string;
  item_id: string;
  item_name: string;
  respondent_name: string;
  respondent_role?: string;
  scores: Record<string, number | string>;
}

export interface AggregatedItem {
  id: string;
  name: string;
  avgScores: Record<string, number>;
  compositeScore: number | null;
  responseCount: number;
  rawResponses: RawResponse[];
  category?: string;
}

export interface RespondentSummary {
  name: string;
  role?: string;
  responseCount: number;
  responses: RawResponse[];
}

export function avg(nums: number[]): number {
  if (!nums.length) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

export function stdDev(nums: number[]): number {
  if (nums.length < 2) return 0;
  const mean = avg(nums);
  const variance = nums.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (nums.length - 1);
  return Math.sqrt(variance);
}

export function aggregateItems(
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

export function getRespondents(responses: RawResponse[]): RespondentSummary[] {
  const map = new Map<string, RawResponse[]>();
  const roles = new Map<string, string>();
  for (const r of responses) {
    const existing = map.get(r.respondent_name) || [];
    existing.push(r);
    map.set(r.respondent_name, existing);
    if (r.respondent_role) roles.set(r.respondent_name, r.respondent_role);
  }
  return Array.from(map.entries()).map(([name, resps]) => ({
    name,
    role: roles.get(name),
    responseCount: resps.length,
    responses: resps,
  }));
}

// Spread thresholds (under 1, under 2) assume a 1-5 or 1-10 rating. Other scales, such as
// RICE reach or confidence %, are converted to 10-point terms so they can be compared.
export function spreadOnScale(sd: number, type: FrameworkType, key: string): number {
  const dim = FRAMEWORK_TYPES[type].dimensions.find((d) => d.id === key);
  if (!dim || !("min" in dim)) return sd;
  const range = dim.max - dim.min;
  return range === 4 || range === 9 ? sd : (sd * 9) / range;
}

export function computeAgreement(items: AggregatedItem[], type: FrameworkType, dimKeys: string[]): string {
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
      if (vals.length >= 2) allSDs.push(spreadOnScale(stdDev(vals), type, dk));
    }
  }
  if (allSDs.length === 0) return "N/A";
  const avgSD = avg(allSDs);
  if (avgSD < 1) return "High";
  if (avgSD < 2) return "Moderate";
  return "Low";
}

export function quadrantLabels(type: "value-effort" | "eisenhower") {
  return type === "value-effort"
    ? { tl: "Quick Wins", tr: "Major Projects", bl: "Fill-ins", br: "Time Sinks" }
    : { tl: "Schedule", tr: "Do", bl: "Delete", br: "Delegate" };
}

export function quadrantFor(type: "value-effort" | "eisenhower", x: number, y: number): string {
  const l = quadrantLabels(type);
  if (y >= 3 && x < 3) return l.tl;
  if (y >= 3 && x >= 3) return l.tr;
  if (y < 3 && x < 3) return l.bl;
  return l.br;
}
