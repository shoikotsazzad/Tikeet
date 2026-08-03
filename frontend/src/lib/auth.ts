import "server-only";
import { cookies } from "next/headers";
import type { CurrentUser } from "./types";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:4000";

/** Server-only: reads the httpOnly auth cookie and resolves the current
 * user against the backend. Returns null if not logged in / cookie invalid. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) return null;

  const res = await fetch(`${BACKEND_URL}/auth/me`, {
    headers: { Cookie: `access_token=${token}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json();
}
