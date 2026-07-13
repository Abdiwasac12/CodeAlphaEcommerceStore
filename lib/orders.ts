import "server-only";
import { prisma } from "./prisma";

export async function getOrderByReference(reference: string) {
  return prisma.order.findUnique({
    where: { reference },
    include: { items: true },
  });
}

export async function getUserOrders(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
}

export type OrderWithItems = NonNullable<
  Awaited<ReturnType<typeof getOrderByReference>>
>;
