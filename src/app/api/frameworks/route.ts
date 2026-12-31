import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSessionFromRequest } from "@/lib/user-auth";
import { hashPassword } from "@/lib/password";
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
      has_password: !!row.password_hash,
      is_owner: getSessionFromRequest(req.headers.get("cookie"))?.userId === row.user_id,
      items: row.items || [],
    });
  }

  return NextResponse.json({ error: "id param required" }, { status: 400 });
}

export async function POST(req: NextRequest) {
  const session = getSessionFromRequest(req.headers.get("cookie"));
  if (!session) {
    return NextResponse.json({ error: "Sign in to create a framework." }, { status: 401 });
  }
  const body = await req.json();
  const { type, title, description, org, author_name, items, password } = body;
  const passwordHash = typeof password === "string" && password.trim() ? hashPassword(password.trim()) : null;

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
  const userId = session.userId;
  const authorName = author_name || session.name;

  await sql`
    INSERT INTO frameworks (id, type, title, description, org, author_name, user_id, password_hash, has_password)
    VALUES (${id}, ${type}, ${title.trim()}, ${description?.trim() || null}, ${org?.trim() || null}, ${authorName}, ${userId}, ${passwordHash}, ${passwordHash !== null})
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

  return NextResponse.json({ framework: { ...full[0], password_hash: undefined, has_password: !!full[0].password_hash, is_owner: true, items: full[0].items || [] } }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const session = getSessionFromRequest(req.headers.get("cookie"));
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { id, title, description, org, items, password } = body;

  if (!id) {
    return NextResponse.json({ error: "Framework id required" }, { status: 400 });
  }

  const existing = await sql`SELECT * FROM frameworks WHERE id = ${id} AND user_id = ${session.userId}`;
  if (existing.length === 0) {
    return NextResponse.json({ error: "Framework not found or not owned by you" }, { status: 404 });
  }

  if (title !== undefined) {
    if (!title.trim()) return NextResponse.json({ error: "Title cannot be empty" }, { status: 400 });
    await sql`UPDATE frameworks SET title = ${title.trim()} WHERE id = ${id}`;
  }
  if (description !== undefined) {
    await sql`UPDATE frameworks SET description = ${description.trim() || null} WHERE id = ${id}`;
  }
  if (org !== undefined) {
    await sql`UPDATE frameworks SET org = ${org.trim() || null} WHERE id = ${id}`;
  }

  // A new string sets the password, null removes it, and leaving it out changes nothing.
  if (password === null || (typeof password === "string" && password.trim())) {
    const passwordHash = password === null ? null : hashPassword(password.trim());
    await sql`UPDATE frameworks SET password_hash = ${passwordHash}, has_password = ${passwordHash !== null} WHERE id = ${id}`;
  }

  if (items !== undefined) {
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "At least one item is required" }, { status: 400 });
    }

    const existingItems = await sql`SELECT id FROM framework_items WHERE framework_id = ${id}`;
    const existingIds = new Set(existingItems.map((r: Record<string, unknown>) => r.id));
    const keptIds = new Set<string>();

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.id && existingIds.has(item.id)) {
        await sql`
          UPDATE framework_items SET name = ${item.name.trim()}, description = ${item.description?.trim() || null}, sort_order = ${i}
          WHERE id = ${item.id} AND framework_id = ${id}
        `;
        keptIds.add(item.id);
      } else {
        await sql`
          INSERT INTO framework_items (framework_id, name, description, sort_order)
          VALUES (${id}, ${item.name.trim()}, ${item.description?.trim() || null}, ${i})
        `;
      }
    }

    for (const eid of existingIds) {
      if (!keptIds.has(eid as string)) {
        await sql`DELETE FROM framework_items WHERE id = ${eid} AND framework_id = ${id}`;
      }
    }
  }

  const full = await sql`
    SELECT f.*,
      (SELECT json_agg(fi ORDER BY fi.sort_order) FROM framework_items fi WHERE fi.framework_id = f.id) AS items
    FROM frameworks f WHERE f.id = ${id}
  `;

  return NextResponse.json({ framework: { ...full[0], password_hash: undefined, has_password: !!full[0].password_hash, is_owner: true, items: full[0].items || [] } });
}

export async function DELETE(req: NextRequest) {
  const session = getSessionFromRequest(req.headers.get("cookie"));
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = req.nextUrl;
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Framework id required" }, { status: 400 });
  }

  const existing = await sql`SELECT * FROM frameworks WHERE id = ${id} AND user_id = ${session.userId}`;
  if (existing.length === 0) {
    return NextResponse.json({ error: "Framework not found or not owned by you" }, { status: 404 });
  }

  await sql`DELETE FROM frameworks WHERE id = ${id}`;
  return NextResponse.json({ deleted: true });
}
