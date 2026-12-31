import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/user-auth";
import { recordVisit } from "@/lib/visits";
import { isSuperAdmin } from "@/lib/superadmin";

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req.headers.get("cookie"));
  if (!session) {
    return NextResponse.json({ user: null });
  }
  await recordVisit(session.userId, req.headers);
  const admin = await isSuperAdmin(req.headers.get("cookie")).catch(() => false);
  return NextResponse.json({
    user: { id: session.userId, email: session.email, name: session.name },
    isSuperAdmin: admin,
  });
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set("user_session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
