"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/dal";
import {
  productSchema,
  updateOrderStatusSchema,
  adminOrderSchema,
  createCustomerSchema,
  updateCustomerSchema,
  type ProductInput,
  type UpdateOrderStatusInput,
  type AdminOrderInput,
  type CreateCustomerInput,
  type UpdateCustomerInput,
} from "@/lib/validations";

export type AdminActionResult =
  | { ok: true; message?: string; id?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

function revalidateProduct(slug?: string) {
  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/");
  if (slug) revalidatePath(`/products/${slug}`);
}

export async function createProduct(
  input: ProductInput
): Promise<AdminActionResult> {
  await requireAdmin();

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }
  const data = parsed.data;

  const existing = await prisma.product.findUnique({
    where: { slug: data.slug },
    select: { id: true },
  });
  if (existing) {
    return {
      ok: false,
      error: "That slug is already in use.",
      fieldErrors: { slug: ["That slug is already in use."] },
    };
  }

  const product = await prisma.product.create({
    data: {
      ...data,
      compareAt: data.compareAt ? data.compareAt : null,
    },
    select: { id: true, slug: true },
  });

  revalidateProduct(product.slug);
  return { ok: true, message: "Product created.", id: product.id };
}

export async function updateProduct(
  id: string,
  input: ProductInput
): Promise<AdminActionResult> {
  await requireAdmin();

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }
  const data = parsed.data;

  const current = await prisma.product.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!current) {
    return { ok: false, error: "Product not found." };
  }

  const slugOwner = await prisma.product.findUnique({
    where: { slug: data.slug },
    select: { id: true },
  });
  if (slugOwner && slugOwner.id !== id) {
    return {
      ok: false,
      error: "That slug is already in use.",
      fieldErrors: { slug: ["That slug is already in use."] },
    };
  }

  const product = await prisma.product.update({
    where: { id },
    data: {
      ...data,
      compareAt: data.compareAt ? data.compareAt : null,
    },
    select: { slug: true },
  });

  revalidateProduct(product.slug);
  return { ok: true, message: "Product updated." };
}

export async function setProductActive(
  id: string,
  isActive: boolean
): Promise<AdminActionResult> {
  await requireAdmin();
  const product = await prisma.product.update({
    where: { id },
    data: { isActive },
    select: { slug: true },
  });
  revalidateProduct(product.slug);
  return { ok: true, message: isActive ? "Product published." : "Product hidden." };
}

export async function deleteProduct(id: string): Promise<AdminActionResult> {
  await requireAdmin();
  // OrderItem.productId is nullable with onDelete: SetNull, so historical
  // orders keep their snapshot and are not affected.
  await prisma.product.delete({ where: { id } });
  revalidateProduct();
  return { ok: true, message: "Product deleted." };
}

export async function updateOrderStatus(
  input: UpdateOrderStatusInput
): Promise<AdminActionResult> {
  await requireAdmin();

  const parsed = updateOrderStatusSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid status." };
  }

  const order = await prisma.order.update({
    where: { reference: parsed.data.reference },
    data: { status: parsed.data.status },
    select: { reference: true, userId: true },
  });

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${order.reference}`);
  revalidatePath(`/order/${order.reference}`);
  if (order.userId) revalidatePath("/account/orders");
  return { ok: true, message: "Order status updated." };
}

/** Admin edits any contact/delivery field on an order (plus status). */
export async function adminUpdateOrder(
  reference: string,
  input: AdminOrderInput
): Promise<AdminActionResult> {
  await requireAdmin();

  const parsed = adminOrderSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }
  const d = parsed.data;

  const existing = await prisma.order.findUnique({
    where: { reference },
    select: { id: true },
  });
  if (!existing) return { ok: false, error: "Order not found." };

  const order = await prisma.order.update({
    where: { reference },
    data: {
      customerName: d.customerName,
      customerEmail: d.customerEmail,
      customerPhone: d.customerPhone,
      address: d.address,
      city: d.city,
      notes: d.notes || null,
      status: d.status,
    },
    select: { reference: true, userId: true },
  });

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${order.reference}`);
  revalidatePath(`/order/${order.reference}`);
  if (order.userId) revalidatePath("/account/orders");
  return { ok: true, message: "Order updated." };
}

export async function deleteOrder(
  reference: string
): Promise<AdminActionResult> {
  await requireAdmin();
  // OrderItems are removed via onDelete: Cascade.
  await prisma.order.delete({ where: { reference } });
  revalidatePath("/admin/orders");
  return { ok: true, message: "Order deleted." };
}

// ---- Customers ----

export async function createCustomer(
  input: CreateCustomerInput
): Promise<AdminActionResult> {
  await requireAdmin();

  const parsed = createCustomerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }
  const d = parsed.data;

  const existing = await prisma.user.findUnique({
    where: { email: d.email },
    select: { id: true },
  });
  if (existing) {
    return {
      ok: false,
      error: "That email is already in use.",
      fieldErrors: { email: ["That email is already in use."] },
    };
  }

  const hashed = await bcrypt.hash(d.password, 10);
  const user = await prisma.user.create({
    data: {
      name: d.name,
      email: d.email,
      password: hashed,
      phone: d.phone ? d.phone : null,
      role: d.role,
    },
    select: { id: true },
  });

  revalidatePath("/admin/customers");
  return { ok: true, message: "Customer created.", id: user.id };
}

export async function updateCustomer(
  id: string,
  input: UpdateCustomerInput
): Promise<AdminActionResult> {
  const admin = await requireAdmin();

  const parsed = updateCustomerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }
  const d = parsed.data;

  const target = await prisma.user.findUnique({
    where: { id },
    select: { id: true, role: true },
  });
  if (!target) return { ok: false, error: "Customer not found." };

  // Safety: never let the last admin be demoted (would lock everyone out),
  // and prevent an admin from demoting their own account by accident.
  if (target.role === "ADMIN" && d.role !== "ADMIN") {
    if (target.id === admin.id) {
      return { ok: false, error: "You can't remove your own admin access." };
    }
    const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
    if (adminCount <= 1) {
      return { ok: false, error: "There must be at least one admin." };
    }
  }

  // Guard email uniqueness against other accounts.
  const emailOwner = await prisma.user.findUnique({
    where: { email: d.email },
    select: { id: true },
  });
  if (emailOwner && emailOwner.id !== id) {
    return {
      ok: false,
      error: "That email is already in use.",
      fieldErrors: { email: ["That email is already in use."] },
    };
  }

  await prisma.user.update({
    where: { id },
    data: {
      name: d.name,
      email: d.email,
      phone: d.phone ? d.phone : null,
      role: d.role,
      ...(d.newPassword
        ? { password: await bcrypt.hash(d.newPassword, 10) }
        : {}),
    },
  });

  revalidatePath("/admin/customers");
  return { ok: true, message: "Customer updated." };
}

export async function deleteCustomer(id: string): Promise<AdminActionResult> {
  const admin = await requireAdmin();

  if (id === admin.id) {
    return { ok: false, error: "You can't delete your own account." };
  }

  const target = await prisma.user.findUnique({
    where: { id },
    select: { id: true, role: true },
  });
  if (!target) return { ok: false, error: "Customer not found." };

  if (target.role === "ADMIN") {
    const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
    if (adminCount <= 1) {
      return { ok: false, error: "There must be at least one admin." };
    }
  }

  // Orders keep their history (Order.userId is nullable, onDelete: SetNull).
  await prisma.user.delete({ where: { id } });
  revalidatePath("/admin/customers");
  return { ok: true, message: "Customer deleted." };
}
