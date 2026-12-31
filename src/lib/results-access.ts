// Server-side gate for password-protected results. Entering the right password sets a signed,
// HttpOnly cookie. The stored hash is part of the signature, so changing a password locks everyone out again.
import { createHmac, timingSafeEqual } from "crypto";
import type { NextRequest, NextResponse } from "next/server";

export type ResultsKind = "rubric" | "framework";

const TTL_SECONDS = 12 * 60 * 60;
const SECRET = process.env.USER_SESSION_SECRET || process.env.DATABASE_URL || "fallback-dev-secret";

const cookieName = (kind: ResultsKind, id: string) => `unlock_${kind}_${id.replace(/[^A-Za-z0-9_-]/g, "")}`;

const sign = (kind: ResultsKind, id: string, hash: string, expires: number) =>
  createHmac("sha256", SECRET).update(`unlock:${kind}:${id}:${hash}:${expires}`).digest("hex");

export function grantResultsAccess(res: NextResponse, kind: ResultsKind, id: string, passwordHash: string) {
  const expires = Date.now() + TTL_SECONDS * 1000;
  res.cookies.set(cookieName(kind, id), `${expires}.${sign(kind, id, passwordHash, expires)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api",
    maxAge: TTL_SECONDS,
  });
}

export function hasResultsAccess(req: NextRequest, kind: ResultsKind, id: string, passwordHash: string): boolean {
  const [expiresText, signature] = req.cookies.get(cookieName(kind, id))?.value.split(".") ?? [];
  const expires = Number(expiresText);
  if (!signature || !(expires > Date.now())) return false;
  const given = Buffer.from(signature, "hex");
  const expected = Buffer.from(sign(kind, id, passwordHash, expires), "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}
