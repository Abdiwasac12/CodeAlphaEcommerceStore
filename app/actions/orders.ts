"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import {
  checkoutSchema,
  orderContactSchema,
  type CheckoutInput,
  type OrderContactInput,
} from "@/lib/validations";
import { STORE } from "@/lib/constants";
import { buildWhatsAppUrlForOrder } from "@/lib/whatsapp";

export type CreateOrderResult =
  | { ok: true; reference: string; whatsappUrl: string }
  | { ok: false; error: string; requiresAuth?: boolean };

export type UpdateOrderResult =
  | { ok: true; whatsappUrl: string }
  | { ok: false; error: string };

function makeReference(): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SOLE-${rand}`;
}

export async function createOrder(
  input: CheckoutInput
): Promise<CreateOrderResult> {
  // Security boundary: orders can only be placed by authenticated users.
  // The proxy redirect is only an optimistic UX gate — this is the real check.
  const session = await verifySession();
  if (!session?.userId) {
    return {
      ok: false,
      error: "Please sign in to place your order.",
      requiresAuth: true,
    };
  }

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please check your details and try again." };
  }
  const data = parsed.data;

  // Never trust client-supplied prices: load authoritative product data.
  const ids = [...new Set(data.items.map((i) => i.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: ids }, isActive: true },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  const orderItems = [];
  let subtotal = 0;

  for (const item of data.items) {
    const product = byId.get(item.productId);
    if (!product) {
      return { ok: false, error: "One or more items are no longer available." };
    }
    if (product.stock < item.quantity) {
      return { ok: false, error: `${product.name} is out of stock.` };
    }
    subtotal += product.price * item.quantity;
    orderItems.push({
      productId: product.id,
      name: product.name,
      image: product.images[0] ?? "",
      price: product.price,
      quantity: item.quantity,
      size: item.size ?? null,
      color: item.color ?? null,
    });
  }

  const shipping =
    subtotal >= STORE.freeShippingThreshold ? 0 : STORE.shippingFlat;
  const total = subtotal + shipping;

  const reference = makeReference();

  const order = await prisma.order.create({
    data: {
      reference,
      userId: session.userId,
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      customerPhone: data.customerPhone,
      address: data.address,
      city: data.city,
      notes: data.notes || null,
      subtotal,
      shipping,
      total,
      items: { create: orderItems },
    },
    include: { items: true },
  });

  // Remember the latest contact details on the account so the next checkout
  // is pre-filled.
  await prisma.user.update({
    where: { id: session.userId },
    data: { phone: data.customerPhone, name: data.customerName },
  });
  revalidatePath("/account");

  const whatsappUrl = buildWhatsAppUrlForOrder(order);

  return { ok: true, reference: order.reference, whatsappUrl };
}

/**
 * Lets a customer correct the contact/delivery details on an order that has
 * not yet been confirmed, and returns a fresh WhatsApp link. The order
 * reference acts as the capability token (orders may be placed by guests).
 */
export async function updateOrderContact(
  input: OrderContactInput
): Promise<UpdateOrderResult> {
  const parsed = orderContactSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please check the details and try again." };
  }
  const data = parsed.data;

  const existing = await prisma.order.findUnique({
    where: { reference: data.reference },
    select: { id: true, status: true, userId: true },
  });
  if (!existing) {
    return { ok: false, error: "Order not found." };
  }
  if (existing.status !== "PENDING") {
    return {
      ok: false,
      error: "This order is already being processed and can no longer be edited.",
    };
  }

  const order = await prisma.order.update({
    where: { reference: data.reference },
    data: {
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      address: data.address,
      city: data.city,
      notes: data.notes || null,
    },
    include: { items: true },
  });

  // Keep the account's saved contact details in step with the correction.
  if (order.userId) {
    await prisma.user.update({
      where: { id: order.userId },
      data: { phone: data.customerPhone, name: data.customerName },
    });
    revalidatePath("/account");
    revalidatePath("/account/orders");
  }
  revalidatePath(`/order/${data.reference}`);

  return { ok: true, whatsappUrl: buildWhatsAppUrlForOrder(order) };
}
