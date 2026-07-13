import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import { decrypt, getSessionToken } from "./session";

/**
 * Reads and verifies the session from the cookie. Memoized per request so
 * repeated calls within one render don't re-verify the token.
 */
export const verifySession = cache(async () => {
  const token = await getSessionToken();
  const payload = await decrypt(token);
  if (!payload?.userId) return null;
  return { userId: payload.userId, role: payload.role };
});

/**
 * Returns the current user (safe fields only) or null. Memoized per request.
 */
export const getCurrentUser = cache(async () => {
  const session = await verifySession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      createdAt: true,
    },
  });
  return user;
});

/** Redirects to /login when there is no authenticated user. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/**
 * Requires an authenticated ADMIN. Unauthenticated users are sent to sign in
 * (and back), authenticated non-admins are bounced to the storefront. This is
 * the hard, server-side authorization check for the admin area.
 */
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?redirect=/admin");
  if (user.role !== "ADMIN") redirect("/");
  return user;
}
