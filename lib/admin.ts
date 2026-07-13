import "server-only";
import { prisma } from "./prisma";

/** Aggregate KPIs for the admin dashboard. */
export async function getAdminStats() {
  const [
    orderAgg,
    orderCount,
    pendingCount,
    productCount,
    activeProductCount,
    customerCount,
    lowStockCount,
  ] = await Promise.all([
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: { not: "CANCELLED" } },
    }),
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.product.count(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.user.count({ where: { role: "USER" } }),
    prisma.product.count({ where: { stock: { lte: 5 } } }),
  ]);

  return {
    revenue: orderAgg._sum.total ?? 0,
    orderCount,
    pendingCount,
    productCount,
    activeProductCount,
    customerCount,
    lowStockCount,
  };
}

export async function getRecentOrders(limit = 6) {
  return prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { items: true },
  });
}

export async function getAdminProducts() {
  return prisma.product.findMany({ orderBy: { createdAt: "desc" } });
}

export async function getAdminProductById(id: string) {
  return prisma.product.findUnique({ where: { id } });
}

export async function getAdminOrders(status?: string) {
  return prisma.order.findMany({
    where:
      status && status !== "ALL"
        ? { status: status as never }
        : undefined,
    orderBy: { createdAt: "desc" },
    include: { items: true, user: { select: { email: true } } },
  });
}

export async function getAdminOrderByReference(reference: string) {
  return prisma.order.findUnique({
    where: { reference },
    include: { items: true, user: { select: { name: true, email: true } } },
  });
}

export async function getAdminCustomerById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
  });
}

export async function getAdminCustomers() {
  return prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
  });
}

export type AdminProduct = Awaited<
  ReturnType<typeof getAdminProducts>
>[number];
