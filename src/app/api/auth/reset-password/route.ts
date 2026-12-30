import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { hashResetToken, createUserSessionToken } from "@/lib/user-auth";
import { validatePassword } from "@/lib/validation";

export async function POST(req: NextRequest) {
  const { token, password } = await req.json();

  if (!token || !password) {
    return NextResponse.json(
      { error: "Token and password are required" },
      { status: 400 }
    );
  }

  const pv = validatePassword(password);
  if (!pv.valid) {
    return NextResponse.json(
      { error: `Password requirements: ${pv.errors.join(", ")}` },
      { status: 400 }
    );
  }

  const tokenHash = hashResetToken(token);

  const [row] = await sql`
    SELECT prt.id AS token_id, prt.user_id, prt.expires_at, prt.used_at,
           u.email, u.name
    FROM password_reset_tokens prt
    JOIN users u ON u.id = prt.user_id
    WHERE prt.token_hash = ${tokenHash}
  `;

  if (!row) {
    return NextResponse.json(
      { error: "Invalid or expired reset link" },
      { status: 400 }
    );
  }

  if (row.used_at) {
    return NextResponse.json(
      { error: "This reset link has already been used" },
      { status: 400 }
    );
  }

  if (new Date(row.expires_at) < new Date()) {
    return NextResponse.json(
      { error: "This reset link has expired" },
      { status: 400 }
    );
  }

  const hash = hashPassword(password);

  await sql`UPDATE users SET password_hash = ${hash}, updated_at = now() WHERE id = ${row.user_id}`;
  await sql`UPDATE password_reset_tokens SET used_at = now() WHERE id = ${row.token_id}`;

  const sessionToken = createUserSessionToken({
    userId: row.user_id,
    email: row.email,
    name: row.name,
  });

  const res = NextResponse.json({
    user: { id: row.user_id, email: row.email, name: row.name },
  });
  res.cookies.set("user_session", sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
  return res;
}
