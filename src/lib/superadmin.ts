import { sql } from "@/lib/db";
import { getSessionFromRequest } from "@/lib/user-auth";

// Access comes from the database flag, never from anything the browser sends.
export async function isSuperAdmin(cookieHeader: string | null): Promise<boolean> {
  const session = getSessionFromRequest(cookieHeader);
  if (!session) return false;
  const [row] = await sql`SELECT is_super_admin FROM users WHERE id = ${session.userId}`;
  return row?.is_super_admin === true;
}
