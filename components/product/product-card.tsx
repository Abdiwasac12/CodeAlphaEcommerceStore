"use client";

import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ProductDTO } from "@/lib/types";
import { formatPrice, discountPercent } from "@/lib/format";

export function ProductCard({ product }: { product: ProductDTO }) {
  const discount = discountPercent(product.price, product.compareAt);
  const soldOut = product.stock <= 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-col gap-1">
          {discount && (
            <Badge className="bg-primary text-primary-foreground">
              -{discount}%
            </Badge>
          )}
          {soldOut && <Badge variant="secondary">Sold out</Badge>}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">{product.brand}</span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="size-3 fill-foreground text-foreground" />
            {product.rating.toFixed(1)}
          </span>
        </div>
        <h3 className="line-clamp-1 text-sm font-medium">{product.name}</h3>
        <div className="mt-1 flex items-center gap-2">
          <span className="text-sm font-semibold tabular-nums">
            {formatPrice(product.price)}
          </span>
          {product.compareAt && (
            <span className="text-xs text-muted-foreground line-through tabular-nums">
              {formatPrice(product.compareAt)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
