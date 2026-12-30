import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { generateResetToken } from "@/lib/user-auth";
import { sendPasswordResetEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  const { email } = await req.json();

  if (!email?.trim()) {
    return NextResponse.json(
      { error: "Email is required" },
      { status: 400 }
    );
  }

  const [user] = await sql`
    SELECT id, name, email FROM users WHERE LOWER(email) = LOWER(${email.trim()})
  `;

  // Always return success to prevent email enumeration
  if (!user) {
    return NextResponse.json({ ok: true });
  }

  // Invalidate existing tokens
  await sql`
    UPDATE password_reset_tokens
    SET used_at = now()
    WHERE user_id = ${user.id} AND used_at IS NULL
  `;

  const { token, hash } = generateResetToken();
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await sql`
    INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
    VALUES (${user.id}, ${hash}, ${expiresAt.toISOString()})
  `;

  const origin = req.headers.get("origin") || req.nextUrl.origin;
  const resetUrl = `${origin}/#reset-password/${token}`;

  await sendPasswordResetEmail(user.email, user.name, resetUrl);

  return NextResponse.json({ ok: true });
}
