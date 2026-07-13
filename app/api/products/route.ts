import { NextRequest } from "next/server";
import { getProducts } from "@/lib/products";
import { productFilterSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const parsed = productFilterSchema.safeParse({
    q: sp.get("q") || undefined,
    category: sp.get("category") || undefined,
    gender: sp.get("gender") || undefined,
    sort: sp.get("sort") || undefined,
  });

  if (!parsed.success) {
    return Response.json({ error: "Invalid filters" }, { status: 400 });
  }

  const products = await getProducts(parsed.data);
  return Response.json({ products });
}
