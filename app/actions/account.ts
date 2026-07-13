"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import {
  updateProfileSchema,
  changePasswordSchema,
  type UpdateProfileInput,
  type ChangePasswordInput,
} from "@/lib/validations";

export type AccountResult =
  | { ok: true; message: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

/** Updates the signed-in user's name, email and phone. */
export async function updateProfile(
  input: UpdateProfileInput
): Promise<AccountResult> {
  const user = await requireUser();

  const parsed = updateProfileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check your details and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }
  const { name, email, phone } = parsed.data;

  // Guard against taking another account's email.
  if (email !== user.email) {
    const taken = await prisma.user.findUnique({ where: { email } });
    if (taken) {
      return {
        ok: false,
        error: "That email is already in use.",
        fieldErrors: { email: ["That email is already in use."] },
      };
    }
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { name, email, phone: phone ? phone : null },
  });

  revalidatePath("/account");
  return { ok: true, message: "Profile updated." };
}

/** Changes the signed-in user's password after verifying the current one. */
export async function changePassword(
  input: ChangePasswordInput
): Promise<AccountResult> {
  const authUser = await requireUser();

  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check your details and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const record = await prisma.user.findUnique({
    where: { id: authUser.id },
    select: { password: true },
  });
  if (!record) {
    return { ok: false, error: "Account not found." };
  }

  const valid = await bcrypt.compare(parsed.data.currentPassword, record.password);
  if (!valid) {
    return {
      ok: false,
      error: "Your current password is incorrect.",
      fieldErrors: { currentPassword: ["Your current password is incorrect."] },
    };
  }

  const hashed = await bcrypt.hash(parsed.data.newPassword, 10);
  await prisma.user.update({
    where: { id: authUser.id },
    data: { password: hashed },
  });

  return { ok: true, message: "Password changed." };
}
