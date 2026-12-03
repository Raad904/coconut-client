import { headers } from "next/headers";
import { auth, ensureSchema } from "@/lib/auth";

// Returns the signed-in user from the Better Auth session cookie, or null.
export async function getUser() {
  await ensureSchema();
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
}
