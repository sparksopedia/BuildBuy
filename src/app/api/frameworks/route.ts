import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSessionFromRequest } from "@/lib/user-auth";
import { generateFrameworkId, FRAMEWORK_TYPES, type FrameworkType } from "@/lib/framework-types";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const id = searchParams.get("id");

  if (id) {
    const rows = await sql`
      SELECT f.*,
        (SELECT json_agg(fi ORDER BY fi.sort_order) FROM framework_items fi WHERE fi.framework_id = f.id) AS items
      FROM frameworks f WHERE f.id = ${id} LIMIT 1
    `;
    if (rows.length === 0) return NextResponse.json(null);
    const row = rows[0];
    return NextResponse.json({
      ...row,
      password_hash: undefined,
      items: row.items || [],
    });
  }

  return NextResponse.json({ error: "id param required" }, { status: 400 });
}

export async function POST(req: NextRequest) {
  const session = getSessionFromRequest(req.headers.get("cookie"));
  const body = await req.json();
  const { type, title, description, org, author_name, items } = body;

  if (!type || !FRAMEWORK_TYPES[type as FrameworkType]) {
    return NextResponse.json({ error: "Invalid framework type" }, { status: 400 });
  }
  if (!title?.trim()) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  if (!items?.length) {
    return NextResponse.json({ error: "At least one item is required" }, { status: 400 });
  }

  const id = generateFrameworkId();
  const userId = session?.userId || null;
  const authorName = author_name || session?.name || "Anonymous";

  await sql`
    INSERT INTO frameworks (id, type, title, description, org, author_name, user_id)
    VALUES (${id}, ${type}, ${title.trim()}, ${description?.trim() || null}, ${org?.trim() || null}, ${authorName}, ${userId})
  `;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    await sql`
      INSERT INTO framework_items (framework_id, name, description, sort_order)
      VALUES (${id}, ${item.name.trim()}, ${item.description?.trim() || null}, ${i})
    `;
  }

  const full = await sql`
    SELECT f.*,
      (SELECT json_agg(fi ORDER BY fi.sort_order) FROM framework_items fi WHERE fi.framework_id = f.id) AS items
    FROM frameworks f WHERE f.id = ${id}
  `;

  return NextResponse.json({ framework: { ...full[0], password_hash: undefined, items: full[0].items || [] } }, { status: 201 });
}
