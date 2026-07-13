"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession, deleteSession } from "@/lib/session";
import { loginSchema, registerSchema } from "@/lib/validations";

export type AuthState = {
  errors?: Record<string, string[]>;
  message?: string;
} | undefined;

/**
 * Only allow redirects to internal, same-origin paths. Blocks open-redirect
 * vectors such as absolute URLs (`https://evil.com`), protocol-relative
 * (`//evil.com`) and backslash tricks, and refuses to bounce back to the
 * auth pages themselves.
 */
function safeRedirect(value: FormDataEntryValue | null): string {
  const fallback = "/account";
  if (typeof value !== "string" || value.length === 0) return fallback;
  if (!value.startsWith("/")) return fallback;
  if (value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (value.startsWith("/login") || value.startsWith("/register")) return fallback;
  return value;
}

export async function register(
  _prev: AuthState,
  formData: FormData
): Promise<AuthState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { message: "An account with this email already exists." };
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword },
    select: { id: true, role: true },
  });

  await createSession({ userId: user.id, role: user.role });
  redirect(safeRedirect(formData.get("redirect")));
}

export async function login(
  _prev: AuthState,
  formData: FormData
): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  // Always run a compare to reduce timing side-channels.
  const valid = user
    ? await bcrypt.compare(password, user.password)
    : await bcrypt.compare(password, "$2a$10$invalidinvalidinvalidinvalidinva");

  if (!user || !valid) {
    return { message: "Invalid email or password." };
  }

  await createSession({ userId: user.id, role: user.role });
  redirect(safeRedirect(formData.get("redirect")));
}

export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/");
}
