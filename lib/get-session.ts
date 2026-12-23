import { headers } from "next/headers";
import { auth } from "@/lib/auth";

/** Reads the current Better Auth session in a server component or route handler. */
export async function getServerSession() {
  return auth.api.getSession({ headers: await headers() });
}
