import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSessionFromRequest } from "@/lib/user-auth";

interface ScoreStats {
  mean: number;
  stdDev: number;
  count: number;
}

function computeStats(values: number[]): ScoreStats {
  if (values.length === 0) return { mean: 0, stdDev: 0, count: 0 };
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance =
    values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / values.length;
  return { mean: +mean.toFixed(2), stdDev: +Math.sqrt(variance).toFixed(2), count: values.length };
}

function computeFleissKappa(
  responses: Record<string, number | string>[],
  dimensionIds: string[],
  scaleMin: number,
  scaleMax: number
): number | null {
  const n = responses.length;
  if (n < 2) return null;

  const categories: number[] = [];
  for (let i = scaleMin; i <= scaleMax; i++) categories.push(i);
  const k = categories.length;
  const N = dimensionIds.length;
  if (N === 0) return null;

  let pBar = 0;
  const pj = new Array(k).fill(0);

  for (const dimId of dimensionIds) {
    const counts = new Array(k).fill(0);
    let raters = 0;
    for (const resp of responses) {
      const score = resp[dimId];
      if (score === "na" || score === undefined || score === null) continue;
      const val = typeof score === "string" ? parseFloat(score) : score;
      const idx = Math.round(val) - scaleMin;
      if (idx >= 0 && idx < k) {
        counts[idx]++;
        raters++;
      }
    }
    if (raters < 2) continue;

    let pi = 0;
    for (let j = 0; j < k; j++) {
      pi += counts[j] * counts[j];
      pj[j] += counts[j];
    }
    pi = (pi - raters) / (raters * (raters - 1));
    pBar += pi;
  }

  pBar /= N;

  let peBar = 0;
  const totalRatings = N * n;
  for (let j = 0; j < k; j++) {
    const qj = pj[j] / totalRatings;
    peBar += qj * qj;
  }

  if (peBar >= 1) return null;
  return +((pBar - peBar) / (1 - peBar)).toFixed(3);
}

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req.headers.get("cookie"));
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rubrics = await sql`
    SELECT r.id, r.title, r.description, r.org, r.dimensions, r.scale,
           r.created_at, (r.password_hash IS NOT NULL) AS has_password,
           (SELECT COUNT(*)::int FROM responses WHERE rubric_id = r.id) AS response_count
    FROM rubrics r
    WHERE r.user_id = ${session.userId}
    ORDER BY r.created_at DESC
  `;

  const rubricStats = [];

  for (const r of rubrics) {
    const responses = await sql`
      SELECT scores FROM responses WHERE rubric_id = ${r.id}
    `;

    const dims = (typeof r.dimensions === "string" ? JSON.parse(r.dimensions) : r.dimensions) as { id: string }[];
    const scale = (typeof r.scale === "string" ? JSON.parse(r.scale) : r.scale) as { min: number; max: number };
    const dimIds = dims.map((d) => d.id);

    const allScores: number[] = [];
    const dimScores: Record<string, number[]> = {};
    for (const dimId of dimIds) dimScores[dimId] = [];

    for (const resp of responses) {
      const scores = typeof resp.scores === "string" ? JSON.parse(resp.scores) : resp.scores;
      for (const dimId of dimIds) {
        const val = scores[dimId];
        if (val !== undefined && val !== null && val !== "na") {
          const num = typeof val === "string" ? parseFloat(val) : val;
          if (!isNaN(num)) {
            allScores.push(num);
            dimScores[dimId].push(num);
          }
        }
      }
    }

    const overall = computeStats(allScores);
    const fleissKappa = computeFleissKappa(
      responses.map((r) => typeof r.scores === "string" ? JSON.parse(r.scores) : r.scores),
      dimIds,
      scale.min ?? 1,
      scale.max ?? 5
    );

    rubricStats.push({
      id: r.id,
      title: r.title,
      description: r.description,
      org: r.org,
      createdAt: r.created_at,
      responseCount: r.response_count,
      hasPassword: !!r.has_password,
      stats: {
        overall,
        fleissKappa,
        dimensions: Object.fromEntries(
          dimIds.map((id) => [id, computeStats(dimScores[id])])
        ),
      },
    });
  }

  return NextResponse.json({ rubrics: rubricStats }, {
    headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
  });
}
