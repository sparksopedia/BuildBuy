import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { grantResultsAccess } from "@/lib/results-access";

export async function POST(req: NextRequest) {
  const { id, password } = await req.json().catch(() => ({}));
  if (!id || typeof password !== "string" || !password) {
    return NextResponse.json({ error: "id and password required" }, { status: 400 });
  }

  const rows = await sql`SELECT password_hash FROM frameworks WHERE id = ${id} LIMIT 1`;
  if (rows.length === 0) return NextResponse.json({ error: "Framework not found" }, { status: 404 });

  const hash = rows[0].password_hash as string | null;
  if (!hash) return NextResponse.json({ valid: true });

  const valid = verifyPassword(password, hash);
  const res = NextResponse.json({ valid });
  if (valid) grantResultsAccess(res, "framework", id, hash);
  return res;
}
