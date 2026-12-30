import { createHmac, timingSafeEqual, randomBytes } from "crypto";

const SECRET =
  process.env.USER_SESSION_SECRET ||
  process.env.DATABASE_URL ||
  "fallback-dev-secret";
const TOKEN_TTL = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
}

export function createUserSessionToken(payload: SessionPayload): string {
  const expires = Date.now() + TOKEN_TTL;
  const data = `user:${payload.userId}:${payload.email}:${payload.name}:${expires}`;
  const sig = createHmac("sha256", SECRET).update(data).digest("hex");
  return Buffer.from(`${data}:${sig}`).toString("base64url");
}

export function verifyUserSessionToken(
  token: string
): SessionPayload | null {
  try {
    const decoded = Buffer.from(token, "base64url").toString();
    const parts = decoded.split(":");
    if (parts.length < 5) return null;

    const sig = parts[parts.length - 1];
    const expiresStr = parts[parts.length - 2];
    const name = parts.slice(3, parts.length - 2).join(":");
    const [role, userId, email] = parts;

    if (role !== "user") return null;

    const expires = parseInt(expiresStr, 10);
    if (Date.now() > expires) return null;

    const data = `user:${userId}:${email}:${name}:${expiresStr}`;
    const expectedSig = createHmac("sha256", SECRET)
      .update(data)
      .digest("hex");

    const a = Buffer.from(sig, "hex");
    const b = Buffer.from(expectedSig, "hex");
    if (a.length !== b.length) return null;
    if (!timingSafeEqual(a, b)) return null;

    return { userId, email, name };
  } catch {
    return null;
  }
}

export function getUserToken(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.match(/(?:^|;\s*)user_session=([^\s;]+)/);
  return match ? match[1] : null;
}

export function getSessionFromRequest(
  cookieHeader: string | null
): SessionPayload | null {
  const token = getUserToken(cookieHeader);
  if (!token) return null;
  return verifyUserSessionToken(token);
}

export function generateResetToken(): { token: string; hash: string } {
  const token = randomBytes(32).toString("hex");
  const hash = createHmac("sha256", SECRET).update(token).digest("hex");
  return { token, hash };
}

export function hashResetToken(token: string): string {
  return createHmac("sha256", SECRET).update(token).digest("hex");
}
