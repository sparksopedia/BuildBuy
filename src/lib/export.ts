import type { Rubric, EvalResponse } from "./constants";
import { COL, GRAY, GREEN, LINE, M, MUTED, SKY, SLATE, VIOLET, W, WHITE, createReport, type RGB } from "./pdf-kit";

interface DimAvg {
  id: string;
  name: string;
  custom?: boolean;
  avg: number | null;
  ratio: number | null;
  naCount: number;
  ratedCount: number;
  verdict: string;
}

interface ExportData {
  dimAvgs: DimAvg[];
  overallAvg: number | null;
  overallRatio: number | null;
  overallVerdict: string;
}

export function buildExportData(rubric: Rubric, responses: EvalResponse[]): ExportData {
  const dimAvgs: DimAvg[] = rubric.dimensions.map((d) => {
    const rated = responses
      .map((r) => r.scores[d.id])
      .filter((v): v is number => v !== undefined && v !== "na");
    const avg = rated.length ? rated.reduce((a, b) => a + b, 0) / rated.length : null;
    const ratio =
      avg !== null ? (avg - rubric.scale.min) / (rubric.scale.max - rubric.scale.min) : null;
    const naCount = responses.filter((r) => r.scores[d.id] === "na").length;
    const verdict =
      ratio === null
        ? "N/A"
        : ratio < 0.3
          ? "Strong Build"
          : ratio < 0.5
            ? "Lean Build"
            : ratio < 0.7
              ? "Lean Buy"
              : "Strong Buy";
    return { ...d, avg, ratio, naCount, ratedCount: rated.length, verdict };
  });
  const validAvgs = dimAvgs.filter((d) => d.avg !== null).map((d) => d.avg!);
  const overallAvg = validAvgs.length
    ? validAvgs.reduce((a, b) => a + b, 0) / validAvgs.length
    : null;
  const overallRatio =
    overallAvg !== null
      ? (overallAvg - rubric.scale.min) / (rubric.scale.max - rubric.scale.min)
      : null;
  const overallVerdict =
    overallRatio === null
      ? "N/A"
      : overallRatio < 0.3
        ? "Strong Build"
        : overallRatio < 0.5
          ? "Lean Build"
          : overallRatio < 0.7
            ? "Lean Buy"
            : "Strong Buy";
  return { dimAvgs, overallAvg, overallRatio, overallVerdict };
}

export function exportCSV(rubric: Rubric, responses: EvalResponse[]) {
  const { dimAvgs, overallAvg, overallVerdict } = buildExportData(rubric, responses);
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows: unknown[][] = [];

  rows.push(["BUILD VS. BUY EVALUATION REPORT"]);
  if (rubric.org) rows.push([`Organization: ${rubric.org}`]);
  rows.push([`Capability: ${rubric.title}`]);
  if (rubric.description) rows.push([`Context: ${rubric.description}`]);
  rows.push([`Author: ${rubric.authorName}`]);
  rows.push([
    `Scale: ${rubric.scale.label}  (${rubric.scale.min} = Build internally · ${rubric.scale.max} = Buy commercially · N/A = cannot assess)`,
  ]);
  rows.push([`Total Evaluators: ${responses.length}`]);
  rows.push([`Exported: ${new Date().toLocaleString()}`]);
  rows.push([]);

  rows.push(["AGGREGATE RESULT"]);
  rows.push(["Overall Average", "Verdict"]);
  rows.push([overallAvg !== null ? overallAvg.toFixed(2) : "N/A", overallVerdict]);
  rows.push([]);

  rows.push(["DIMENSION AVERAGES"]);
  rows.push(["Dimension", "Type", "Average", "Verdict", "Rated By", "N/A Count"]);
  dimAvgs.forEach((d) => {
    rows.push([
      d.name,
      d.custom ? "Custom" : "Library",
      d.avg !== null ? d.avg.toFixed(2) : "N/A",
      d.verdict,
      `${d.ratedCount} of ${responses.length}`,
      d.naCount,
    ]);
  });
  rows.push([]);

  rows.push(["INDIVIDUAL SCORES"]);
  rows.push([
    "Evaluator",
    "Role",
    ...rubric.dimensions.map((d) => d.name),
    "Average",
    "Verdict",
    "Submitted",
  ]);
  responses.forEach((r) => {
    const rated = rubric.dimensions
      .map((d) => r.scores[d.id])
      .filter((v): v is number => v !== undefined && v !== "na");
    const avg = rated.length ? rated.reduce((a, b) => a + b, 0) / rated.length : null;
    const ratio =
      avg !== null ? (avg - rubric.scale.min) / (rubric.scale.max - rubric.scale.min) : null;
    const verdict =
      ratio === null
        ? ""
        : ratio < 0.3
          ? "Strong Build"
          : ratio < 0.5
            ? "Lean Build"
            : ratio < 0.7
              ? "Lean Buy"
              : "Strong Buy";
    rows.push([
      r.evaluatorName,
      r.role || "",
      ...rubric.dimensions.map((d) =>
        r.scores[d.id] === "na" ? "N/A" : (r.scores[d.id] ?? "")
      ),
      avg !== null ? avg.toFixed(2) : "",
      verdict,
      new Date(r.submittedAt).toLocaleString(),
    ]);
  });

  const withComments = responses.filter((r) => r.comment?.trim());
  if (withComments.length > 0) {
    rows.push([]);
    rows.push(["EVALUATOR COMMENTS"]);
    rows.push(["Evaluator", "Role", "Average", "Verdict", "Comment"]);
    withComments.forEach((r) => {
      const rated = rubric.dimensions
        .map((d) => r.scores[d.id])
        .filter((v): v is number => v !== undefined && v !== "na");
      const avg = rated.length ? rated.reduce((a, b) => a + b, 0) / rated.length : null;
      const ratio =
        avg !== null ? (avg - rubric.scale.min) / (rubric.scale.max - rubric.scale.min) : null;
      const verdict =
        ratio === null
          ? ""
          : ratio < 0.3
            ? "Strong Build"
            : ratio < 0.5
              ? "Lean Build"
              : ratio < 0.7
                ? "Lean Buy"
                : "Strong Buy";
      rows.push([r.evaluatorName, r.role || "", avg !== null ? avg.toFixed(2) : "", verdict, r.comment]);
    });
  }

  const csv = rows.map((row) => row.map(esc).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${rubric.title.replace(/[^a-z0-9]/gi, "_")}_buildbuy_${rubric.id}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const BUILD: RGB = [29, 78, 216];
const ratioColor = (ratio: number | null): RGB =>
  ratio === null ? MUTED : ratio < 0.3 ? BUILD : ratio < 0.5 ? [37, 99, 235] : ratio < 0.7 ? [22, 128, 61] : [17, 94, 46];

export async function exportPDF(rubric: Rubric, responses: EvalResponse[]) {
  const { doc, cursor, text, box, wrap, fit, room, heading, cover, tiles, footer } = await createReport();
  const { dimAvgs, overallAvg, overallRatio, overallVerdict } = buildExportData(rubric, responses);
  const { min, max } = rubric.scale;
  const toRatio = (v: number) => (v - min) / (max - min);
  const averageOf = (r: EvalResponse) => {
    const rated = rubric.dimensions.map((d) => r.scores[d.id]).filter((v): v is number => v !== undefined && v !== "na");
    return rated.length ? rated.reduce((a, b) => a + b, 0) / rated.length : null;
  };

  cover("Build vs. Buy report", rubric.title,
    [rubric.org, `by ${rubric.authorName}`, new Date().toLocaleDateString("en-US", { dateStyle: "long" })].filter(Boolean).join("  ·  "));
  tiles([
    ["Verdict", overallVerdict],
    [`Average (scale ${min}-${max})`, overallAvg !== null ? overallAvg.toFixed(2) : "N/A"],
    ["Evaluators", String(responses.length)],
    ["Dimensions", String(rubric.dimensions.length)],
  ]);

  if (rubric.description) {
    const lines = wrap(rubric.description, COL, 9);
    for (const line of lines) {
      room(5);
      text(line, M, cursor.y, 9, MUTED);
      cursor.y += 4.4;
    }
    cursor.y += 6;
  }

  // Where the answer sits between building and buying
  if (overallRatio !== null) {
    room(28);
    box(M, cursor.y - 3, COL, 24, GRAY, 3);
    const bx = M + 8, bw = COL - 16, by = cursor.y + 5;
    box(bx, by, bw / 2, 4, SKY, 1);
    box(bx + bw / 2, by, bw / 2, 4, [220, 252, 231], 1);
    const px = bx + Math.max(0, Math.min(1, overallRatio)) * bw;
    doc.setFillColor(...ratioColor(overallRatio));
    doc.circle(px, by + 2, 3.6, "F");
    text(overallVerdict, Math.max(bx + 12, Math.min(bx + bw - 12, px)), by - 3, 9, ratioColor(overallRatio), true, "center");
    text(`${min} = Build internally`, bx, by + 11, 8, BUILD, true);
    text(`Buy commercially = ${max}`, bx + bw, by + 11, 8, GREEN, true, "right");
    cursor.y += 30;
  }

  heading("Dimension breakdown", "Average score per dimension. N/A ratings are left out of the average.");
  dimAvgs.forEach((d, i) => {
    room(14);
    box(M, cursor.y - 3, COL, 12, i % 2 ? WHITE : GRAY);
    box(M + 2, cursor.y - 1, 8, 8, SLATE, 4);
    text(String(i + 1), M + 6, cursor.y + 4.3, 8, WHITE, true, "center");
    text(fit(d.name + (d.custom ? " (custom)" : ""), 66, 9.5, true), M + 13, cursor.y + 2.5, 9.5, SLATE, true);
    text(`${d.ratedCount} of ${responses.length} rated`, M + 13, cursor.y + 6.8, 7, MUTED);
    box(M + 84, cursor.y + 1, 56, 4, LINE, 1);
    if (d.ratio !== null) box(M + 84, cursor.y + 1, Math.max(2, d.ratio * 56), 4, ratioColor(d.ratio), 1);
    text(d.avg !== null ? d.avg.toFixed(2) : "N/A", M + 156, cursor.y + 4.5, 11, SLATE, true, "right");
    text(d.ratio === null ? "" : d.verdict, W - M - 2, cursor.y + 4.5, 8, ratioColor(d.ratio), true, "right");
    cursor.y += 13;
  });
  cursor.y += 6;

  heading("Scores by evaluator", "Column numbers match the dimensions above. Blue leans build, green leans buy, gray is the midpoint.", 55);
  const nameW = 50, avgW = 16, cw = (COL - nameW - avgW) / Math.max(1, rubric.dimensions.length);
  const size = cw < 6 ? 6 : 8;
  const columns = () => {
    rubric.dimensions.forEach((_, i) => text(String(i + 1), M + nameW + i * cw + cw / 2, cursor.y, size, MUTED, true, "center"));
    text("AVG", W - M - 2, cursor.y, 7, MUTED, true, "right");
    cursor.y += 3;
  };
  columns();
  for (const r of responses) {
    if (room(11)) columns();
    text(fit(r.evaluatorName, nameW - 3, 9, true), M, cursor.y + 3.8, 9, SLATE, true);
    if (r.role) text(fit(r.role, nameW - 3, 7), M, cursor.y + 7.4, 7, MUTED);
    rubric.dimensions.forEach((d, i) => {
      const v = r.scores[d.id];
      const rated = v !== undefined && v !== "na";
      box(M + nameW + i * cw + 0.4, cursor.y, cw - 0.8, 8, rated ? (toRatio(v) === 0.5 ? MUTED : ratioColor(toRatio(v))) : LINE, 1);
      text(rated ? String(v) : v === "na" ? "N/A" : "-", M + nameW + i * cw + cw / 2, cursor.y + 5.2, rated ? size : 6, rated ? WHITE : MUTED, true, "center");
    });
    const avg = averageOf(r);
    text(avg !== null ? avg.toFixed(2) : "-", W - M - 2, cursor.y + 5.4, 10, avg !== null ? ratioColor(toRatio(avg)) : MUTED, true, "right");
    cursor.y += 10;
  }
  cursor.y += 6;

  const withComments = responses.filter((r) => r.comment?.trim());
  if (withComments.length > 0) {
    heading("Comments", `${withComments.length} evaluator${withComments.length === 1 ? "" : "s"} left a note.`);
    for (const r of withComments) {
      const lines = wrap(r.comment, COL - 8, 9);
      room(16);
      text(fit([r.evaluatorName, r.role].filter(Boolean).join("  ·  "), COL - 8, 9, true), M + 5, cursor.y + 2, 9, SLATE, true);
      box(M, cursor.y - 1, 1.4, 5, VIOLET, 0.5);
      cursor.y += 7;
      for (const line of lines) {
        room(5);
        box(M, cursor.y - 3.5, 1.4, 5, VIOLET, 0);
        text(line, M + 5, cursor.y, 9, [51, 65, 85]);
        cursor.y += 4.6;
      }
      cursor.y += 4;
    }
  }

  footer(`Made with Build or Buy  ·  buildorbuy.app  ·  Code ${rubric.id}`);
  doc.save(`${rubric.title.replace(/[^a-z0-9]/gi, "_")}_buildbuy_${rubric.id}.pdf`);
}
