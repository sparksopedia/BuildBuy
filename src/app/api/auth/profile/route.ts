import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSessionFromRequest, createUserSessionToken } from "@/lib/user-auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { validatePassword } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req.headers.get("cookie"));
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const [row] = await sql`SELECT marketing_opt_in FROM users WHERE id = ${session.userId}`;
  return NextResponse.json({ marketingOptIn: row?.marketing_opt_in ?? false });
}

export async function PUT(req: NextRequest) {
  const session = getSessionFromRequest(req.headers.get("cookie"));
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name, currentPassword, newPassword, marketingOptIn } = await req.json();

  if (newPassword) {
    if (!currentPassword) {
      return NextResponse.json(
        { error: "Current password is required to set a new one" },
        { status: 400 }
      );
    }

    const [user] = await sql`
      SELECT password_hash FROM users WHERE id = ${session.userId}
    `;
    if (!user || !verifyPassword(currentPassword, user.password_hash)) {
      return NextResponse.json(
        { error: "Current password is incorrect" },
        { status: 403 }
      );
    }

    const pv = validatePassword(newPassword);
    if (!pv.valid) {
      return NextResponse.json(
        { error: `Password requirements: ${pv.errors.join(", ")}` },
        { status: 400 }
      );
    }

    const hash = hashPassword(newPassword);
    await sql`UPDATE users SET password_hash = ${hash}, updated_at = now() WHERE id = ${session.userId}`;
  }

  if (typeof marketingOptIn === "boolean") {
    await sql`UPDATE users SET marketing_opt_in = ${marketingOptIn}, updated_at = now() WHERE id = ${session.userId}`;
  }

  let updatedName = session.name;
  if (name?.trim() && name.trim() !== session.name) {
    updatedName = name.trim();
    await sql`UPDATE users SET name = ${updatedName}, updated_at = now() WHERE id = ${session.userId}`;
  }

  const token = createUserSessionToken({
    userId: session.userId,
    email: session.email,
    name: updatedName,
  });

  const res = NextResponse.json({
    user: { id: session.userId, email: session.email, name: updatedName },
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
