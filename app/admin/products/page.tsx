import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductRowActions } from "@/components/admin/product-row-actions";
import { getAdminProducts } from "@/lib/admin";
import { formatPrice } from "@/lib/format";

export const metadata = { title: "Products" };

export default async function AdminProductsPage() {
  const products = await getAdminProducts();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold">Products</h2>
          <p className="text-sm text-muted-foreground">
            {products.length} total
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/products/new">
            <Plus className="size-4" /> Add product
          </Link>
        </Button>
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl border border-border py-16 text-center">
          <p className="text-sm text-muted-foreground">No products yet.</p>
          <Button asChild className="mt-4">
            <Link href="/admin/products/new">Add your first product</Link>
          </Button>
        </div>
      ) : (
        <>
          {/* Mobile: cards */}
          <div className="space-y-3 lg:hidden">
            {products.map((p) => (
              <div
                key={p.id}
                className="flex gap-3 rounded-xl border border-border p-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.images[0] ?? ""}
                  alt=""
                  className="size-16 shrink-0 rounded-md border border-border object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{p.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {p.brand} · {p.category}
                      </p>
                    </div>
                    <ProductRowActions
                      id={p.id}
                      name={p.name}
                      isActive={p.isActive}
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span className="font-semibold tabular-nums">
                      {formatPrice(p.price)}
                    </span>
                    <span
                      className={
                        p.stock <= 5
                          ? "text-xs font-medium text-destructive"
                          : "text-xs text-muted-foreground"
                      }
                    >
                      {p.stock} in stock
                    </span>
                    <Badge variant={p.isActive ? "secondary" : "outline"}>
                      {p.isActive ? "Active" : "Hidden"}
                    </Badge>
                    {p.featured && <Badge variant="outline">Featured</Badge>}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop: table */}
          <div className="hidden overflow-x-auto rounded-xl border border-border lg:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="p-3 font-medium">Product</th>
                  <th className="p-3 font-medium">Category</th>
                  <th className="p-3 font-medium">Price</th>
                  <th className="p-3 font-medium">Stock</th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="p-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/40">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.images[0] ?? ""}
                          alt=""
                          className="size-10 shrink-0 rounded-md border border-border object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium">{p.name}</p>
                          <p className="truncate text-xs text-muted-foreground">
                            {p.brand}
                            {p.featured ? " · Featured" : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-muted-foreground">{p.category}</td>
                    <td className="p-3 tabular-nums">{formatPrice(p.price)}</td>
                    <td className="p-3">
                      <span
                        className={
                          p.stock <= 5
                            ? "font-medium text-destructive"
                            : "tabular-nums"
                        }
                      >
                        {p.stock}
                      </span>
                    </td>
                    <td className="p-3">
                      <Badge variant={p.isActive ? "secondary" : "outline"}>
                        {p.isActive ? "Active" : "Hidden"}
                      </Badge>
                    </td>
                    <td className="p-3 text-right">
                      <ProductRowActions
                        id={p.id}
                        name={p.name}
                        isActive={p.isActive}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
