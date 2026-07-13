import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductForm } from "@/components/admin/product-form";

export const metadata = { title: "New product" };

export default function NewProductPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon-sm">
          <Link href="/admin/products" aria-label="Back to products">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <h2 className="text-base font-semibold">Add product</h2>
      </div>
      <ProductForm />
    </div>
  );
}
