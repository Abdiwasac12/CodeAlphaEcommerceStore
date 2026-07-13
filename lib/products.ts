import "server-only";
import { prisma } from "./prisma";
import type { Prisma } from "@/generated/prisma/client";

export type ProductListParams = {
  q?: string;
  category?: string;
  gender?: string;
  sort?: "newest" | "price-asc" | "price-desc" | "rating";
};

function buildOrderBy(
  sort?: ProductListParams["sort"]
): Prisma.ProductOrderByWithRelationInput {
  switch (sort) {
    case "price-asc":
      return { price: "asc" };
    case "price-desc":
      return { price: "desc" };
    case "rating":
      return { rating: "desc" };
    default:
      return { createdAt: "desc" };
  }
}

export async function getProducts(params: ProductListParams = {}) {
  const where: Prisma.ProductWhereInput = { isActive: true };

  if (params.q) {
    where.OR = [
      { name: { contains: params.q, mode: "insensitive" } },
      { brand: { contains: params.q, mode: "insensitive" } },
      { description: { contains: params.q, mode: "insensitive" } },
    ];
  }
  if (params.category) where.category = params.category;
  if (params.gender) where.gender = params.gender;

  return prisma.product.findMany({
    where,
    orderBy: buildOrderBy(params.sort),
  });
}

export async function getFeaturedProducts(limit = 4) {
  return prisma.product.findMany({
    where: { isActive: true, featured: true },
    orderBy: { rating: "desc" },
    take: limit,
  });
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findFirst({
    where: { slug, isActive: true },
  });
}

export async function getRelatedProducts(
  category: string,
  excludeId: string,
  limit = 4
) {
  return prisma.product.findMany({
    where: { isActive: true, category, NOT: { id: excludeId } },
    orderBy: { rating: "desc" },
    take: limit,
  });
}

export type ProductWithId = Awaited<ReturnType<typeof getProducts>>[number];
