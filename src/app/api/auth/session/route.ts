import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/user-auth";

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req.headers.get("cookie"));
  if (!session) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({
    user: { id: session.userId, email: session.email, name: session.name },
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
