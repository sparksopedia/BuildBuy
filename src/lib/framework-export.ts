import { FRAMEWORK_TYPES, computeScore, type FrameworkType } from "./framework-types";
import {
  aggregateItems, avg, computeAgreement, getRespondents, quadrantFor, quadrantLabels, spreadOnScale, stdDev,
  type AggregatedItem, type FrameworkItem, type RawResponse,
} from "./framework-report";
import { BLUE, COL, INDIGO, GRAY, GREEN, LINE, M, MUTED, RED, SKY, SLATE, VIOLET, W, WHITE, createReport, type RGB } from "./pdf-kit";

export interface FrameworkExport {
  framework: { id: string; type: FrameworkType; title: string; description?: string; org?: string; items: FrameworkItem[] };
  responses: RawResponse[];
  department?: string; // set when the screen is filtered to one department
}

const MOSCOW = ["Must", "Should", "Could", "Won't"];
const KANO = ["Must-be", "One-dimensional", "Attractive", "Indifferent", "Reverse", "Questionable"];

const isCategorical = (t: FrameworkType) => t === "moscow" || t === "kano";
const isQuadrant = (t: FrameworkType): t is "value-effort" | "eisenhower" => t === "value-effort" || t === "eisenhower";

function numbers(item: AggregatedItem, key: string): number[] {
  return item.rawResponses.map((r) => Number(r.scores[key])).filter((v) => !isNaN(v));
}

function votes(item: AggregatedItem, type: FrameworkType): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of item.rawResponses) {
    const key = type === "moscow" ? String(r.scores.priority ?? "") : String(computeScore("kano", r.scores));
    if (key) out[key] = (out[key] || 0) + 1;
  }
  return out;
}

function summarize({ framework, responses }: FrameworkExport) {
  const type = framework.type;
  const dims = FRAMEWORK_TYPES[type].dimensions;
  const items = aggregateItems(framework.items, responses, type);
  const order = type === "moscow" ? MOSCOW : KANO;
  const ranked = [...items].sort((a, b) => {
    if (isCategorical(type)) return order.indexOf(a.category!) - order.indexOf(b.category!);
    if (type === "value-effort") return b.avgScores.value - b.avgScores.effort - (a.avgScores.value - a.avgScores.effort);
    if (type === "eisenhower") return b.avgScores.important + b.avgScores.urgent - (a.avgScores.important + a.avgScores.urgent);
    return (b.compositeScore ?? 0) - (a.compositeScore ?? 0);
  });
  const result = (item: AggregatedItem): string => {
    if (!item.responseCount) return "No ratings";
    if (isCategorical(type)) {
      const [first, second] = Object.values(votes(item, type)).sort((a, b) => b - a);
      return first === second ? "Split" : item.category!;
    }
    if (isQuadrant(type)) {
      const [x, y] = type === "value-effort" ? ["effort", "value"] : ["urgent", "important"];
      return quadrantFor(type, item.avgScores[x] || 1, item.avgScores[y] || 1);
    }
    return (item.compositeScore ?? 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
  };
  const spread = (item: AggregatedItem) => dims.map((d) => numbers(item, d.id)).map((v) => (v.length >= 2 ? stdDev(v) : null));
  return {
    type, dims, items, ranked, result, spread,
    respondents: getRespondents(responses),
    agreement: computeAgreement(items.filter((i) => i.responseCount), type, dims.map((d) => d.id)),
  };
}

const fileName = (title: string, id: string, ext: string) => `${title.replace(/[^a-z0-9]+/gi, "_")}_${id}.${ext}`;

// ── CSV ──────────────────────────────────────────────────────────────
export function buildFrameworkCSV(data: FrameworkExport): string {
  const { framework } = data;
  const m = summarize(data);
  // Text typed by users must not run as a spreadsheet formula.
  const cell = (v: unknown) => {
    let t = String(v ?? "");
    if (typeof v === "string" && /^[=+\-@\t\r]/.test(t)) t = `'${t}`;
    return `"${t.replace(/"/g, '""')}"`;
  };
  const rows: unknown[][] = [
    [`${FRAMEWORK_TYPES[m.type].name} report`],
    ["Title", framework.title],
    ...(framework.org ? [["Organization", framework.org]] : []),
    ...(framework.description ? [["Context", framework.description]] : []),
    ["Department", data.department ?? "All"],
    ["Respondents", m.respondents.length],
    ["Agreement", m.agreement],
    ["Exported", new Date().toLocaleString()],
    [],
    ["SUMMARY"],
    ["Rank", "Item", "Result", "Ratings", ...(isCategorical(m.type) ? (m.type === "moscow" ? MOSCOW : KANO) : m.dims.flatMap((d) => [`${d.name} (avg)`, `${d.name} (std dev)`]))],
    ...m.ranked.map((item, i) => [
      i + 1, item.name, m.result(item), item.responseCount,
      ...(isCategorical(m.type)
        ? (m.type === "moscow" ? MOSCOW : KANO).map((c) => votes(item, m.type)[c] ?? 0)
        : m.dims.flatMap((d, j) => [item.responseCount ? item.avgScores[d.id] : "", m.spread(item)[j]?.toFixed(2) ?? ""])),
    ]),
    [],
    ["INDIVIDUAL RATINGS"],
    ["Respondent", "Department", "Item", ...m.dims.map((d) => d.name)],
    ...data.responses.map((r) => [r.respondent_name, r.respondent_role ?? "", r.item_name, ...m.dims.map((d) => r.scores[d.id] ?? "")]),
  ];
  return rows.map((r) => r.map(cell).join(",")).join("\r\n");
}

export function exportFrameworkCSV(data: FrameworkExport) {
  // The byte-order mark makes Excel read accented names correctly.
  const url = URL.createObjectURL(new Blob(["\uFEFF" + buildFrameworkCSV(data)], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName(data.framework.title, data.framework.id, "csv");
  a.click();
  URL.revokeObjectURL(url);
}

// ── Styled PDF report ────────────────────────────────────────────────
const CATEGORY: Record<string, RGB> = {
  Must: RED, Should: INDIGO, Could: BLUE, "Won't": MUTED,
  "Must-be": RED, "One-dimensional": BLUE, Attractive: GREEN, Indifferent: MUTED, Reverse: INDIGO, Questionable: SLATE,
};

export async function buildFrameworkPDF(data: FrameworkExport) {
  const { doc, cursor, text, box, fit, wrap, room, heading, cover, tiles, footer } = await createReport();
  const { framework } = data;
  const m = summarize(data);
  const spreadColor = (sd: number): RGB => (sd < 1 ? GREEN : sd < 2 ? INDIGO : RED);

  cover(`${FRAMEWORK_TYPES[m.type].name} report`, framework.title,
    [framework.org, data.department ? `${data.department} only` : null, new Date().toLocaleDateString("en-US", { dateStyle: "long" })].filter(Boolean).join("  ·  "));
  tiles([
    ["Items", String(m.items.length)],
    ["Respondents", String(m.respondents.length)],
    ["Ratings", String(data.responses.length)],
    [isCategorical(m.type) ? "Items with a majority" : "Agreement", m.agreement],
  ]);

  if (framework.description) {
    const lines = wrap(framework.description, COL, 9);
    room(lines.length * 4.4 + 4);
    text(lines, M, cursor.y, 9, MUTED);
    cursor.y += lines.length * 4.4 + 6;
  }

  // Ranked results
  heading(isCategorical(m.type) ? "Results by item" : "Ranked results",
    isCategorical(m.type) ? "How the team voted on each item. The label shows the leading category."
      : m.type === "value-effort" ? "Quadrants come from average scores. Ordered by value minus effort."
      : m.type === "eisenhower" ? "Quadrants come from average scores. Ordered by urgency plus importance." : "Ordered by composite score.");
  if (isCategorical(m.type)) {
    room(8);
    let x = M;
    for (const c of m.type === "moscow" ? MOSCOW : KANO) {
      box(x, cursor.y - 2.5, 3, 3, CATEGORY[c], 0.5);
      text(c, x + 4.5, cursor.y, 8, MUTED);
      x += doc.getTextWidth(c) + 11;
    }
    cursor.y += 7;
  }
  const top = Math.max(...m.items.map((i) => i.compositeScore ?? 0), 0);
  m.ranked.forEach((item, i) => {
    room(15);
    box(M, cursor.y - 3, COL, 13, i % 2 ? WHITE : GRAY);
    box(M + 2, cursor.y - 0.5, 8, 8, i === 0 && !isCategorical(m.type) ? VIOLET : SLATE, 4);
    text(String(i + 1), M + 6, cursor.y + 4.8, 8, WHITE, true, "center");
    text(fit(item.name, 66, 10), M + 13, cursor.y + 3, 10, SLATE, true);
    text(`${item.responseCount} rating${item.responseCount === 1 ? "" : "s"}`, M + 13, cursor.y + 7.5, 7, MUTED);
    const bx = M + 84, bw = 62;
    if (isCategorical(m.type)) {
      const v = votes(item, m.type);
      let x = bx;
      for (const c of m.type === "moscow" ? MOSCOW : KANO) {
        if (!v[c]) continue;
        const w = (v[c] / item.responseCount) * bw;
        box(x, cursor.y + 0.8, w, 5.5, CATEGORY[c], 0.3);
        if (w > 5) text(String(v[c]), x + w / 2, cursor.y + 4.8, 7, WHITE, true, "center");
        x += w;
      }
    } else if (!isQuadrant(m.type)) {
      box(bx, cursor.y + 1.5, bw, 4, LINE, 1);
      if (top > 0 && item.compositeScore) box(bx, cursor.y + 1.5, Math.max(2, (item.compositeScore / top) * bw), 4, BLUE, 1);
    } else {
      text(m.dims.map((d) => `${d.name} ${item.responseCount ? item.avgScores[d.id].toFixed(1) : "-"}`).join("   "), bx, cursor.y + 4.8, 8, MUTED);
    }
    text(m.result(item), W - M - 3, cursor.y + 5, isCategorical(m.type) || isQuadrant(m.type) ? 8.5 : 12,
      CATEGORY[m.result(item)] ?? SLATE, true, "right");
    cursor.y += 14;
  });
  cursor.y += 6;

  // Matrix for the two-axis frameworks
  if (isQuadrant(m.type)) {
    heading(m.type === "value-effort" ? "Value vs. effort matrix" : "Urgent vs. important matrix", "Numbers match the ranking above.", 130);
    const size = 104, x0 = M + (COL - size) / 2, half = size / 2;
    const l = quadrantLabels(m.type);
    const tints: [string, number, number, RGB][] = [[l.tl, 0, 0, SKY], [l.tr, half, 0, [237, 233, 254]], [l.bl, 0, half, GRAY], [l.br, half, half, [241, 245, 249]]];
    for (const [label, dx, dy, color] of tints) {
      box(x0 + dx + 0.5, cursor.y + dy + 0.5, half - 1, half - 1, color, 2);
      text(label.toUpperCase(), x0 + dx + half / 2, cursor.y + dy + 6, 8, MUTED, true, "center");
    }
    const [xKey, yKey] = m.type === "value-effort" ? ["effort", "value"] : ["urgent", "important"];
    const placed: { x: number; y: number }[] = [];
    m.ranked.forEach((item, i) => {
      if (!item.responseCount) return;
      const cx = x0 + 6 + ((item.avgScores[xKey] - 1) / 4) * (size - 12);
      const cy = cursor.y + size - 6 - ((item.avgScores[yKey] - 1) / 4) * (size - 12);
      // Items with the same scores sit in rings around the true point. The list of spots is finite, so this always ends.
      const spots = [[0, 0]];
      for (let ring = 1; ring <= 4; ring++) {
        for (let k = 0; k < ring * 6; k++) {
          const a = (k / (ring * 6)) * 2 * Math.PI;
          spots.push([Math.cos(a) * ring * 5.8, Math.sin(a) * ring * 5.8]);
        }
      }
      const free = spots.map(([dx, dy]) => ({ x: cx + dx, y: cy + dy })).find((s) =>
        s.x > x0 + 3 && s.x < x0 + size - 3 && s.y > cursor.y + 3 && s.y < cursor.y + size - 3 && !placed.some((p) => Math.hypot(p.x - s.x, p.y - s.y) < 5.6));
      const { x: px, y: py } = free ?? { x: cx, y: cy };
      placed.push({ x: px, y: py });
      doc.setFillColor(...SLATE);
      doc.circle(px, py, 2.8, "F");
      text(String(i + 1), px, py + 1.1, 7, WHITE, true, "center");
    });
    text(`${m.type === "value-effort" ? "Effort" : "Urgency"} (low to high)`, x0 + half, cursor.y + size + 5, 8, MUTED, false, "center");
    doc.setFontSize(8);
    doc.text(`${m.type === "value-effort" ? "Value" : "Importance"} (low to high)`, x0 - 3, cursor.y + size - 4, { angle: 90 });
    cursor.y += size + 14;
  }

  // Agreement heat map
  if (!isCategorical(m.type) && m.respondents.length >= 2) {
    heading("Where the team agrees", "Standard deviation per dimension; lower means closer agreement. Colors allow for each scale's size.");
    const nameW = 58, cw = (COL - nameW) / m.dims.length;
    const columns = () => {
      m.dims.forEach((d, i) => text(fit(d.name, cw - 2, 7), M + nameW + i * cw + cw / 2, cursor.y, 7, MUTED, true, "center"));
      cursor.y += 4;
    };
    columns();
    for (const item of m.ranked) {
      if (room(9)) columns();
      text(fit(item.name, nameW - 3, 8.5), M, cursor.y + 4.5, 8.5);
      m.spread(item).forEach((sd, i) => {
        box(M + nameW + i * cw + 0.5, cursor.y, cw - 1, 7, sd === null ? LINE : spreadColor(spreadOnScale(sd, m.type, m.dims[i].id)), 1);
        text(sd === null ? "-" : sd.toFixed(1), M + nameW + i * cw + cw / 2, cursor.y + 4.8, 8, sd === null ? MUTED : WHITE, true, "center");
      });
      cursor.y += 8;
    }
    cursor.y += 8;
  }

  // Department comparison, then who took part
  const departments = [...new Set(m.respondents.map((r) => r.role).filter((r): r is string => !!r))];
  if (departments.length > 1 && !isCategorical(m.type) && !isQuadrant(m.type)) {
    heading("Departments compared", "Average composite score each department gives an item.");
    for (const item of m.ranked) {
      room(6 + departments.length * 5);
      text(fit(item.name, COL, 9), M, cursor.y, 9, SLATE, true);
      cursor.y += 4.5;
      const scores = departments.map((dept) => {
        const mine = item.rawResponses.filter((r) => r.respondent_role === dept);
        if (!mine.length) return null;
        const means = Object.fromEntries(m.dims.map((d) => [d.id, avg(mine.map((r) => Number(r.scores[d.id])).filter((v) => !isNaN(v)))]));
        return Number(computeScore(m.type, means));
      });
      const max = Math.max(...scores.map((s) => s ?? 0), 0);
      departments.forEach((dept, i) => {
        const s = scores[i];
        text(fit(dept, 44, 8), M + 3, cursor.y + 1, 8, MUTED);
        if (s !== null && max > 0) box(M + 50, cursor.y - 1.8, Math.max(1, (s / max) * 100), 3.2, VIOLET, 1);
        text(s === null ? "-" : s.toLocaleString("en-US", { maximumFractionDigits: 2 }), W - M, cursor.y + 1, 8, SLATE, true, "right");
        cursor.y += 4.8;
      });
      cursor.y += 3;
    }
    cursor.y += 5;
  }

  heading("Who took part", `${m.respondents.length} respondent${m.respondents.length === 1 ? "" : "s"}.`);
  for (const r of m.respondents) {
    room(7);
    text(fit(r.name, 90, 9), M, cursor.y + 2, 9);
    text(r.role || "No department given", W - M, cursor.y + 2, 8, MUTED, false, "right");
    doc.setDrawColor(...LINE);
    doc.line(M, cursor.y + 4, W - M, cursor.y + 4);
    cursor.y += 7;
  }

  footer();
  return doc;
}

export async function exportFrameworkPDF(data: FrameworkExport) {
  const doc = await buildFrameworkPDF(data);
  doc.save(fileName(data.framework.title, data.framework.id, "pdf"));
}
