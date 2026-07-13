import type { Metadata } from "next";
import { Suspense } from "react";
import { z } from "zod";
import { getProducts } from "@/lib/products";
import { productFilterSchema } from "@/lib/validations";
import { toProductDTO } from "@/lib/types";
import { ProductBrowser } from "@/components/product/product-browser";

export const metadata: Metadata = {
  title: "Shop all",
  description: "Browse the full collection of performance and lifestyle sneakers.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const parsed = productFilterSchema.safeParse({
    q: typeof sp.q === "string" ? sp.q : undefined,
    category: typeof sp.category === "string" ? sp.category : undefined,
    gender: typeof sp.gender === "string" ? sp.gender : undefined,
    sort: typeof sp.sort === "string" ? sp.sort : undefined,
  });
  const filters: z.infer<typeof productFilterSchema> = parsed.success
    ? parsed.data
    : { sort: "newest" };

  const products = await getProducts(filters);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Suspense>
        <ProductBrowser
          initialProducts={products.map(toProductDTO)}
          initialFilters={{
            q: filters.q ?? "",
            category: filters.category ?? "",
            gender: filters.gender ?? "",
            sort: filters.sort,
          }}
        />
      </Suspense>
    </div>
  );
}
