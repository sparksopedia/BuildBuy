import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSessionFromRequest } from "@/lib/user-auth";

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req.headers.get("cookie"));
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const claimable = await sql`
    SELECT id, title, author_name, created_at,
           (SELECT COUNT(*)::int FROM responses WHERE rubric_id = rubrics.id) AS response_count
    FROM rubrics
    WHERE LOWER(author_name) = LOWER(${session.name})
      AND user_id IS NULL
    ORDER BY created_at DESC
  `;

  return NextResponse.json({ rubrics: claimable }, {
    headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
  });
}

export async function POST(req: NextRequest) {
  const session = getSessionFromRequest(req.headers.get("cookie"));
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { rubricIds } = await req.json();

  if (!Array.isArray(rubricIds) || rubricIds.length === 0) {
    return NextResponse.json({ error: "No rubrics selected" }, { status: 400 });
  }

  const result = await sql`
    UPDATE rubrics
    SET user_id = ${session.userId}
    WHERE id = ANY(${rubricIds})
      AND LOWER(author_name) = LOWER(${session.name})
      AND user_id IS NULL
    RETURNING id
  `;

  return NextResponse.json({ claimed: result.length });
}
