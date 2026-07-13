"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Star, Check, ShoppingBag, Truck, RotateCcw, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { ProductDTO } from "@/lib/types";
import { formatPrice, discountPercent } from "@/lib/format";
import { STORE } from "@/lib/constants";
import { useCartStore } from "@/lib/cart-store";

export function ProductDetail({ product }: { product: ProductDTO }) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);

  const [activeImage, setActiveImage] = useState(0);
  const [color, setColor] = useState<string | null>(product.colors[0] ?? null);
  const [size, setSize] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);

  const discount = discountPercent(product.price, product.compareAt);
  const soldOut = product.stock <= 0;
  const needsSize = product.sizes.length > 0;

  function handleAdd(): boolean {
    if (soldOut) return false;
    if (needsSize && size === null) {
      toast.error("Please select a size");
      return false;
    }
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[activeImage] ?? product.images[0],
      price: product.price,
      quantity,
      size,
      color,
      maxStock: product.stock,
    });
    return true;
  }

  function onAddToCart() {
    if (handleAdd()) {
      toast.success("Added to cart", {
        description: `${product.name}${size ? ` · EU ${size}` : ""}`,
      });
    }
  }

  function onBuyNow() {
    if (handleAdd()) router.push("/checkout");
  }

  return (
    <div>
      <nav className="mb-6 flex items-center gap-1 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="size-3" />
        <Link href="/products" className="hover:text-foreground">
          Shop
        </Link>
        <ChevronRight className="size-3" />
        <Link
          href={`/products?category=${product.category}`}
          className="hover:text-foreground"
        >
          {product.category}
        </Link>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Gallery */}
        <div className="flex flex-col gap-4">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-muted">
            <Image
              src={product.images[activeImage]}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            {discount && (
              <Badge className="absolute left-4 top-4 bg-primary text-primary-foreground">
                -{discount}%
              </Badge>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={img}
                  onClick={() => setActiveImage(i)}
                  className={cn(
                    "relative size-20 overflow-hidden rounded-lg border-2 bg-muted transition-colors",
                    i === activeImage ? "border-primary" : "border-transparent"
                  )}
                  aria-label={`View image ${i + 1}`}
                >
                  <Image
                    src={img}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <span className="text-sm text-muted-foreground">{product.brand}</span>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            {product.name}
          </h1>

          <div className="mt-2 flex items-center gap-3">
            <span className="flex items-center gap-1 text-sm">
              <Star className="size-4 fill-foreground text-foreground" />
              {product.rating.toFixed(1)}
            </span>
            <span className="text-sm text-muted-foreground">
              ({product.reviewCount} reviews)
            </span>
            <Separator orientation="vertical" className="h-4" />
            <span className="text-sm text-muted-foreground">
              {product.gender}
            </span>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <span className="text-3xl font-semibold tabular-nums">
              {formatPrice(product.price)}
            </span>
            {product.compareAt && (
              <span className="text-lg text-muted-foreground line-through tabular-nums">
                {formatPrice(product.compareAt)}
              </span>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {product.description}
          </p>

          <Separator className="my-6" />

          {/* Colors */}
          {product.colors.length > 0 && (
            <div className="mb-6">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium">Color</span>
                <span className="text-sm text-muted-foreground">{color}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c, i) => (
                  <button
                    key={c}
                    onClick={() => {
                      setColor(c);
                      if (product.images[i]) setActiveImage(i);
                    }}
                    className={cn(
                      "rounded-full border px-4 py-1.5 text-sm transition-colors",
                      color === c
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border hover:bg-muted"
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sizes */}
          {needsSize && (
            <div className="mb-6">
              <span className="mb-2 block text-sm font-medium">Size (EU)</span>
              <div className="grid grid-cols-5 gap-2 sm:grid-cols-7">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={cn(
                      "flex h-11 items-center justify-center rounded-md border text-sm font-medium transition-colors",
                      size === s
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border hover:bg-muted"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + stock */}
          <div className="mb-6 flex items-center gap-4">
            <div className="flex items-center rounded-md border border-border">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex size-10 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="w-10 text-center tabular-nums">{quantity}</span>
              <button
                onClick={() =>
                  setQuantity((q) => Math.min(product.stock, q + 1))
                }
                className="flex size-10 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                disabled={quantity >= product.stock}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
            {!soldOut ? (
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <Check className="size-4" />
                {product.stock < 10
                  ? `Only ${product.stock} left`
                  : "In stock"}
              </span>
            ) : (
              <Badge variant="secondary">Sold out</Badge>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              className="flex-1"
              onClick={onAddToCart}
              disabled={soldOut}
            >
              <ShoppingBag className="size-4" /> Add to cart
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="flex-1"
              onClick={onBuyNow}
              disabled={soldOut}
            >
              Buy now
            </Button>
          </div>

          {/* Perks */}
          <div className="mt-6 grid gap-3 rounded-xl border border-border bg-muted/30 p-4 text-sm sm:grid-cols-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Truck className="size-4" />
              Free shipping over {formatPrice(STORE.freeShippingThreshold)}
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <RotateCcw className="size-4" />
              30-day easy returns
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
