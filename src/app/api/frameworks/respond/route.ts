import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSessionFromRequest } from "@/lib/user-auth";
import { hasResultsAccess } from "@/lib/results-access";

export async function GET(req: NextRequest) {
  const frameworkId = req.nextUrl.searchParams.get("frameworkId");
  if (!frameworkId) {
    return NextResponse.json({ error: "frameworkId required" }, { status: 400 });
  }

  // The owner is always let in. Everyone else needs the results password, if one is set.
  const owner = await sql`SELECT user_id, password_hash FROM frameworks WHERE id = ${frameworkId} LIMIT 1`;
  const hash = owner[0]?.password_hash as string | null | undefined;
  if (hash) {
    const session = getSessionFromRequest(req.headers.get("cookie"));
    if (session?.userId !== owner[0].user_id && !hasResultsAccess(req, "framework", frameworkId, hash)) {
      return NextResponse.json({ error: "Password required" }, { status: 401 });
    }
  }

  const rows = await sql`
    SELECT fr.*, fi.name AS item_name
    FROM framework_responses fr
    JOIN framework_items fi ON fi.id = fr.item_id
    WHERE fr.framework_id = ${frameworkId}
    ORDER BY fi.sort_order, fr.created_at
  `;

  return NextResponse.json({ responses: rows });
}

export async function POST(req: NextRequest) {
  const session = getSessionFromRequest(req.headers.get("cookie"));
  const body = await req.json();
  const { frameworkId, respondentName, respondentRole, itemScores } = body;

  if (!frameworkId || !itemScores || !Array.isArray(itemScores)) {
    return NextResponse.json({ error: "frameworkId and itemScores required" }, { status: 400 });
  }

  const name = respondentName?.trim() || session?.name || "Anonymous";
  const role = respondentRole?.trim() || null;
  const userId = session?.userId || null;

  await sql`
    DELETE FROM framework_responses
    WHERE framework_id = ${frameworkId}
      AND LOWER(respondent_name) = LOWER(${name})
  `;

  for (const entry of itemScores) {
    const { itemId, scores } = entry;
    if (!itemId || !scores) continue;

    await sql`
      INSERT INTO framework_responses (framework_id, item_id, respondent_name, respondent_role, user_id, scores)
      VALUES (${frameworkId}, ${itemId}, ${name}, ${role}, ${userId}, ${JSON.stringify(scores)})
    `;
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
