import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSessionFromRequest } from "@/lib/user-auth";
import { USAGE_EVENTS } from "@/lib/track";

export async function POST(req: NextRequest) {
  const session = getSessionFromRequest(req.headers.get("cookie"));
  const { event } = await req.json().catch(() => ({}));
  if (session && USAGE_EVENTS.includes(event)) {
    await sql`INSERT INTO usage_events (user_id, event) VALUES (${session.userId}, ${event})`;
  }
  return new NextResponse(null, { status: 204 });
}
