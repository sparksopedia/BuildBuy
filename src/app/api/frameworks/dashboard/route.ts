import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSessionFromRequest } from "@/lib/user-auth";

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req.headers.get("cookie"));
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const frameworks = await sql`
    SELECT f.id, f.type, f.title, f.description, f.org, f.created_at,
      (SELECT COUNT(DISTINCT fr.id)::int FROM framework_responses fr WHERE fr.framework_id = f.id) AS response_count,
      (SELECT COUNT(DISTINCT fi.id)::int FROM framework_items fi WHERE fi.framework_id = f.id) AS item_count,
      (SELECT COUNT(DISTINCT fr.respondent_name)::int FROM framework_responses fr WHERE fr.framework_id = f.id) AS respondent_count
    FROM frameworks f
    WHERE f.user_id = ${session.userId}
    ORDER BY f.created_at DESC
  `;

  return NextResponse.json({ frameworks }, {
    headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
  });
}
