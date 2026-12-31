import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { createUserSessionToken } from "@/lib/user-auth";
import { validatePassword, validateEmail } from "@/lib/validation";
import { sendWelcomeEmail } from "@/lib/email";
import { recordVisit } from "@/lib/visits";

export async function POST(req: NextRequest) {
  const { name, email, password, marketingOptIn } = await req.json();

  if (!name?.trim() || !email?.trim() || !password) {
    return NextResponse.json(
      { error: "Name, email, and password are required" },
      { status: 400 }
    );
  }

  if (!validateEmail(email)) {
    return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
  }

  const pv = validatePassword(password);
  if (!pv.valid) {
    return NextResponse.json(
      { error: `Password requirements: ${pv.errors.join(", ")}` },
      { status: 400 }
    );
  }

  const existing = await sql`
    SELECT id FROM users WHERE LOWER(email) = LOWER(${email.trim()})
  `;
  if (existing.length > 0) {
    return NextResponse.json(
      { error: "An account with this email already exists" },
      { status: 409 }
    );
  }

  const hash = hashPassword(password);
  const [user] = await sql`
    INSERT INTO users (email, name, password_hash, marketing_opt_in)
    VALUES (${email.trim().toLowerCase()}, ${name.trim()}, ${hash}, ${!!marketingOptIn})
    RETURNING id, email, name
  `;

  await recordVisit(user.id, req.headers, true);

  const token = createUserSessionToken({
    userId: user.id,
    email: user.email,
    name: user.name,
  });

  sendWelcomeEmail(user.email, user.name).catch(() => {});

  const res = NextResponse.json({
    user: { id: user.id, email: user.email, name: user.name },
  });
  res.cookies.set("user_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
  return res;
}
