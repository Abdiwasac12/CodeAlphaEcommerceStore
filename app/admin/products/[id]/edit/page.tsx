import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductForm } from "@/components/admin/product-form";
import { getAdminProductById } from "@/lib/admin";

export const metadata = { title: "Edit product" };

type Params = Promise<{ id: string }>;

export default async function EditProductPage({ params }: { params: Params }) {
  const { id } = await params;
  const product = await getAdminProductById(id);
  if (!product) notFound();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon-sm">
          <Link href="/admin/products" aria-label="Back to products">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <h2 className="text-base font-semibold">Edit product</h2>
      </div>
      <ProductForm
        initial={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          brand: product.brand,
          category: product.category,
          gender: product.gender,
          price: product.price,
          compareAt: product.compareAt,
          stock: product.stock,
          rating: product.rating,
          reviewCount: product.reviewCount,
          featured: product.featured,
          isActive: product.isActive,
          description: product.description,
          images: product.images,
          colors: product.colors,
          sizes: product.sizes,
        }}
      />
    </div>
  );
}
