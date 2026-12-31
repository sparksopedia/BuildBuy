import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { isSuperAdmin } from "@/lib/superadmin";
import { buildReport, type EventRow, type FrameworkRow, type ResponseRow, type RubricRow, type UserRow } from "@/lib/superadmin-report";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(req: NextRequest) {
  if (!(await isSuperAdmin(req.headers.get("cookie")))) {
    return NextResponse.json({ error: "Not found" }, { status: 404, headers });
  }

  const [users, rubrics, frameworks, rubricResponses, frameworkResponses, events] = await Promise.all([
    sql`SELECT id, name, email, created_at, marketing_opt_in, signup_location, last_location, last_device, last_seen_at, visit_count
        FROM users ORDER BY created_at DESC`,
    sql`SELECT id, user_id, org, dimensions, scale, password_hash IS NOT NULL AS has_password, title, author_name, created_at FROM rubrics`,
    sql`SELECT id, user_id, org, type, title, author_name, created_at FROM frameworks`,
    sql`SELECT rubric_id AS parent_id, evaluator_name AS respondent, role FROM responses`,
    sql`SELECT framework_id AS parent_id, respondent_name AS respondent, MAX(respondent_role) AS role
        FROM framework_responses GROUP BY framework_id, respondent_name`,
    sql`SELECT user_id, event, COUNT(*)::int AS count FROM usage_events GROUP BY user_id, event`,
  ]);

  return NextResponse.json(
    buildReport(
      users as UserRow[],
      rubrics as RubricRow[],
      frameworks as FrameworkRow[],
      rubricResponses as ResponseRow[],
      frameworkResponses as ResponseRow[],
      events as EventRow[]
    ),
    { headers }
  );
}
