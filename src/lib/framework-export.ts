import { FRAMEWORK_TYPES, computeScore, type FrameworkType } from "./framework-types";
import {
  aggregateItems, avg, computeAgreement, getRespondents, quadrantFor, quadrantLabels, spreadOnScale, stdDev,
  type AggregatedItem, type FrameworkItem, type RawResponse,
} from "./framework-report";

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
type RGB = [number, number, number];
const SLATE: RGB = [30, 41, 59], AMBER: RGB = [212, 145, 58], BLUE: RGB = [59, 130, 246], VIOLET: RGB = [129, 140, 248];
const SKY: RGB = [219, 234, 254], GRAY: RGB = [248, 250, 252], LINE: RGB = [226, 232, 240], MUTED: RGB = [90, 101, 120], WHITE: RGB = [255, 255, 255];
const GREEN: RGB = [21, 128, 61], GOLD: RGB = [161, 107, 29], RED: RGB = [220, 38, 38];
const CATEGORY: Record<string, RGB> = {
  Must: RED, Should: GOLD, Could: BLUE, "Won't": MUTED,
  "Must-be": RED, "One-dimensional": BLUE, Attractive: GREEN, Indifferent: MUTED, Reverse: GOLD, Questionable: VIOLET,
};

export async function buildFrameworkPDF(data: FrameworkExport) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const { framework } = data;
  const m = summarize(data);
  const W = 210, M = 16, COL = W - M * 2, BOTTOM = 280;
  let y = 0;

  const text = (t: string | string[], x: number, ty: number, size: number, color: RGB = SLATE, bold = false, align: "left" | "center" | "right" = "left") => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
    doc.text(t, x, ty, { align });
  };
  const box = (x: number, by: number, w: number, h: number, color: RGB, r = 2) => {
    doc.setFillColor(...color);
    doc.roundedRect(x, by, w, h, r, r, "F");
  };
  const fit = (t: string, w: number, size: number) => {
    doc.setFontSize(size);
    const lines: string[] = doc.splitTextToSize(t, w);
    return lines.length > 1 ? `${lines[0].slice(0, -1)}…` : t;
  };
  const room = (h: number) => {
    if (y + h <= BOTTOM) return false;
    doc.addPage();
    y = 18;
    return true;
  };
  const heading = (title: string, note: string, keep = 30) => {
    room(keep);
    box(M, y - 4, 1.6, 6, AMBER, 0.5);
    text(title, M + 4, y + 0.8, 13, SLATE, true);
    text(note, M + 4, y + 6, 8, MUTED);
    y += 12;
  };
  const spreadColor = (sd: number): RGB => (sd < 1 ? GREEN : sd < 2 ? GOLD : RED);

  // Cover band with the B/B mark
  doc.setFont("helvetica", "normal");
  doc.setFontSize(20);
  const titleLines: string[] = doc.splitTextToSize(framework.title, COL);
  const band = 40 + titleLines.length * 9;
  box(0, 0, W, band, SLATE, 0);
  box(0, band, W, 1.8, AMBER, 0);
  box(M, 10, 17, 10, [51, 65, 85], 2);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  const bWidth = doc.getTextWidth("B"), slashWidth = doc.getTextWidth("/");
  let mx = M + (17 - 2 * bWidth - slashWidth) / 2;
  for (const [glyph, color] of [["B", WHITE], ["/", BLUE], ["B", WHITE]] as [string, RGB][]) {
    text(glyph, mx, 17.2, 14, color, true);
    mx += doc.getTextWidth(glyph);
  }
  text("Build or Buy", M + 21, 16.8, 10, SKY, true);
  text(`${FRAMEWORK_TYPES[m.type].name} report`.toUpperCase(), W - M, 16.8, 8, SKY, true, "right");
  text(titleLines, M, 33, 20, WHITE, true);
  text([framework.org, data.department ? `${data.department} only` : null, new Date().toLocaleDateString("en-US", { dateStyle: "long" })].filter(Boolean).join("  ·  "), M, band - 6, 9, SKY);
  y = band + 10;

  // Headline numbers
  const tiles = [
    ["Items", String(m.items.length)],
    ["Respondents", String(m.respondents.length)],
    ["Ratings", String(data.responses.length)],
    [isCategorical(m.type) ? "Items with a majority" : "Agreement", m.agreement],
  ];
  const tw = (COL - 9) / 4;
  tiles.forEach(([label, value], i) => {
    const x = M + i * (tw + 3);
    box(x, y, tw, 20, GRAY);
    text(value, x + 4, y + 10, 16, SLATE, true);
    text(label.toUpperCase(), x + 4, y + 16, 6.5, MUTED, true);
  });
  y += 28;

  if (framework.description) {
    const lines: string[] = doc.setFontSize(9).splitTextToSize(framework.description, COL);
    room(lines.length * 4.4 + 4);
    text(lines, M, y, 9, MUTED);
    y += lines.length * 4.4 + 6;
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
      box(x, y - 2.5, 3, 3, CATEGORY[c], 0.5);
      text(c, x + 4.5, y, 8, MUTED);
      x += doc.getTextWidth(c) + 11;
    }
    y += 7;
  }
  const top = Math.max(...m.items.map((i) => i.compositeScore ?? 0), 0);
  m.ranked.forEach((item, i) => {
    room(15);
    box(M, y - 3, COL, 13, i % 2 ? WHITE : GRAY);
    box(M + 2, y - 0.5, 8, 8, i === 0 && !isCategorical(m.type) ? AMBER : SLATE, 4);
    text(String(i + 1), M + 6, y + 4.8, 8, WHITE, true, "center");
    text(fit(item.name, 66, 10), M + 13, y + 3, 10, SLATE, true);
    text(`${item.responseCount} rating${item.responseCount === 1 ? "" : "s"}`, M + 13, y + 7.5, 7, MUTED);
    const bx = M + 84, bw = 62;
    if (isCategorical(m.type)) {
      const v = votes(item, m.type);
      let x = bx;
      for (const c of m.type === "moscow" ? MOSCOW : KANO) {
        if (!v[c]) continue;
        const w = (v[c] / item.responseCount) * bw;
        box(x, y + 0.8, w, 5.5, CATEGORY[c], 0.3);
        if (w > 5) text(String(v[c]), x + w / 2, y + 4.8, 7, WHITE, true, "center");
        x += w;
      }
    } else if (!isQuadrant(m.type)) {
      box(bx, y + 1.5, bw, 4, LINE, 1);
      if (top > 0 && item.compositeScore) box(bx, y + 1.5, Math.max(2, (item.compositeScore / top) * bw), 4, BLUE, 1);
    } else {
      text(m.dims.map((d) => `${d.name} ${item.responseCount ? item.avgScores[d.id].toFixed(1) : "-"}`).join("   "), bx, y + 4.8, 8, MUTED);
    }
    text(m.result(item), W - M - 3, y + 5, isCategorical(m.type) || isQuadrant(m.type) ? 8.5 : 12,
      CATEGORY[m.result(item)] ?? SLATE, true, "right");
    y += 14;
  });
  y += 6;

  // Matrix for the two-axis frameworks
  if (isQuadrant(m.type)) {
    heading(m.type === "value-effort" ? "Value vs. effort matrix" : "Urgent vs. important matrix", "Numbers match the ranking above.", 130);
    const size = 104, x0 = M + (COL - size) / 2, half = size / 2;
    const l = quadrantLabels(m.type);
    const tints: [string, number, number, RGB][] = [[l.tl, 0, 0, SKY], [l.tr, half, 0, [251, 240, 223]], [l.bl, 0, half, GRAY], [l.br, half, half, [238, 242, 255]]];
    for (const [label, dx, dy, color] of tints) {
      box(x0 + dx + 0.5, y + dy + 0.5, half - 1, half - 1, color, 2);
      text(label.toUpperCase(), x0 + dx + half / 2, y + dy + 6, 8, MUTED, true, "center");
    }
    const [xKey, yKey] = m.type === "value-effort" ? ["effort", "value"] : ["urgent", "important"];
    const placed: { x: number; y: number }[] = [];
    m.ranked.forEach((item, i) => {
      if (!item.responseCount) return;
      const cx = x0 + 6 + ((item.avgScores[xKey] - 1) / 4) * (size - 12);
      const cy = y + size - 6 - ((item.avgScores[yKey] - 1) / 4) * (size - 12);
      // Items with the same scores sit in rings around the true point. The list of spots is finite, so this always ends.
      const spots = [[0, 0]];
      for (let ring = 1; ring <= 4; ring++) {
        for (let k = 0; k < ring * 6; k++) {
          const a = (k / (ring * 6)) * 2 * Math.PI;
          spots.push([Math.cos(a) * ring * 5.8, Math.sin(a) * ring * 5.8]);
        }
      }
      const free = spots.map(([dx, dy]) => ({ x: cx + dx, y: cy + dy })).find((s) =>
        s.x > x0 + 3 && s.x < x0 + size - 3 && s.y > y + 3 && s.y < y + size - 3 && !placed.some((p) => Math.hypot(p.x - s.x, p.y - s.y) < 5.6));
      const { x: px, y: py } = free ?? { x: cx, y: cy };
      placed.push({ x: px, y: py });
      doc.setFillColor(...SLATE);
      doc.circle(px, py, 2.8, "F");
      text(String(i + 1), px, py + 1.1, 7, WHITE, true, "center");
    });
    text(`${m.type === "value-effort" ? "Effort" : "Urgency"} (low to high)`, x0 + half, y + size + 5, 8, MUTED, false, "center");
    doc.setFontSize(8);
    doc.text(`${m.type === "value-effort" ? "Value" : "Importance"} (low to high)`, x0 - 3, y + size - 4, { angle: 90 });
    y += size + 14;
  }

  // Agreement heat map
  if (!isCategorical(m.type) && m.respondents.length >= 2) {
    heading("Where the team agrees", "Standard deviation per dimension; lower means closer agreement. Colors allow for each scale's size.");
    const nameW = 58, cw = (COL - nameW) / m.dims.length;
    const columns = () => {
      m.dims.forEach((d, i) => text(fit(d.name, cw - 2, 7), M + nameW + i * cw + cw / 2, y, 7, MUTED, true, "center"));
      y += 4;
    };
    columns();
    for (const item of m.ranked) {
      if (room(9)) columns();
      text(fit(item.name, nameW - 3, 8.5), M, y + 4.5, 8.5);
      m.spread(item).forEach((sd, i) => {
        box(M + nameW + i * cw + 0.5, y, cw - 1, 7, sd === null ? LINE : spreadColor(spreadOnScale(sd, m.type, m.dims[i].id)), 1);
        text(sd === null ? "-" : sd.toFixed(1), M + nameW + i * cw + cw / 2, y + 4.8, 8, sd === null ? MUTED : WHITE, true, "center");
      });
      y += 8;
    }
    y += 8;
  }

  // Department comparison, then who took part
  const departments = [...new Set(m.respondents.map((r) => r.role).filter((r): r is string => !!r))];
  if (departments.length > 1 && !isCategorical(m.type) && !isQuadrant(m.type)) {
    heading("Departments compared", "Average composite score each department gives an item.");
    for (const item of m.ranked) {
      room(6 + departments.length * 5);
      text(fit(item.name, COL, 9), M, y, 9, SLATE, true);
      y += 4.5;
      const scores = departments.map((dept) => {
        const mine = item.rawResponses.filter((r) => r.respondent_role === dept);
        if (!mine.length) return null;
        const means = Object.fromEntries(m.dims.map((d) => [d.id, avg(mine.map((r) => Number(r.scores[d.id])).filter((v) => !isNaN(v)))]));
        return Number(computeScore(m.type, means));
      });
      const max = Math.max(...scores.map((s) => s ?? 0), 0);
      departments.forEach((dept, i) => {
        const s = scores[i];
        text(fit(dept, 44, 8), M + 3, y + 1, 8, MUTED);
        if (s !== null && max > 0) box(M + 50, y - 1.8, Math.max(1, (s / max) * 100), 3.2, VIOLET, 1);
        text(s === null ? "-" : s.toLocaleString("en-US", { maximumFractionDigits: 2 }), W - M, y + 1, 8, SLATE, true, "right");
        y += 4.8;
      });
      y += 3;
    }
    y += 5;
  }

  heading("Who took part", `${m.respondents.length} respondent${m.respondents.length === 1 ? "" : "s"}.`);
  for (const r of m.respondents) {
    room(7);
    text(fit(r.name, 90, 9), M, y + 2, 9);
    text(r.role || "No department given", W - M, y + 2, 8, MUTED, false, "right");
    doc.setDrawColor(...LINE);
    doc.line(M, y + 4, W - M, y + 4);
    y += 7;
  }

  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    text("Made with Build or Buy  ·  buildorbuy.app", M, 290, 7.5, MUTED);
    text(`Page ${p} of ${pages}`, W - M, 290, 7.5, MUTED, false, "right");
  }
  return doc;
}

export async function exportFrameworkPDF(data: FrameworkExport) {
  const doc = await buildFrameworkPDF(data);
  doc.save(fileName(data.framework.title, data.framework.id, "pdf"));
}
