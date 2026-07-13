"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Minus, Plus, X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CheckoutButton } from "@/components/cart/checkout-button";
import {
  useCartStore,
  lineKey,
  selectCount,
  selectSubtotal,
} from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { STORE } from "@/lib/constants";

export function CartSheet() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const items = useCartStore((s) => s.items);
  const count = useCartStore(selectCount);
  const subtotal = useCartStore(selectSubtotal);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  useEffect(() => setMounted(true), []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label="Open cart"
        >
          <ShoppingBag className="size-5" />
          {mounted && count > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
              {count}
            </span>
          )}
        </Button>
      </SheetTrigger>

      <SheetContent className="flex w-full flex-col gap-0 sm:max-w-md">
        <SheetHeader className="border-b border-border">
          <SheetTitle>Your cart {mounted && count > 0 && `(${count})`}</SheetTitle>
        </SheetHeader>

        {!mounted || items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <ShoppingBag className="size-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {mounted ? "Your cart is empty." : "Loading..."}
            </p>
            {mounted && (
              <Button asChild variant="outline" onClick={() => setOpen(false)}>
                <Link href="/products">Start shopping</Link>
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-4 py-4">
              <ul className="space-y-4">
                {items.map((item) => {
                  const key = lineKey(item);
                  return (
                    <li key={key} className="flex gap-3">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={() => setOpen(false)}
                        className="relative size-20 shrink-0 overflow-hidden rounded-md border border-border bg-muted"
                      >
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                              {item.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {[item.color, item.size ? `EU ${item.size}` : null]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          </div>
                          <button
                            onClick={() => removeItem(key)}
                            className="text-muted-foreground hover:text-foreground"
                            aria-label="Remove item"
                          >
                            <X className="size-4" />
                          </button>
                        </div>
                        <div className="mt-auto flex items-center justify-between">
                          <div className="flex items-center rounded-md border border-border">
                            <button
                              onClick={() =>
                                updateQuantity(key, item.quantity - 1)
                              }
                              className="flex size-7 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                              disabled={item.quantity <= 1}
                              aria-label="Decrease quantity"
                            >
                              <Minus className="size-3.5" />
                            </button>
                            <span className="w-7 text-center text-sm tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(key, item.quantity + 1)
                              }
                              className="flex size-7 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                              disabled={item.quantity >= item.maxStock}
                              aria-label="Increase quantity"
                            >
                              <Plus className="size-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-medium tabular-nums">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <SheetFooter className="border-t border-border">
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-semibold tabular-nums">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <p className="mb-3 text-xs text-muted-foreground">
                {subtotal >= STORE.freeShippingThreshold
                  ? "You've unlocked free shipping."
                  : `Add ${formatPrice(
                      STORE.freeShippingThreshold - subtotal
                    )} more for free shipping.`}
              </p>
              <Separator className="mb-3" />
              <CheckoutButton
                className="w-full"
                onNavigate={() => setOpen(false)}
              />
              <Button
                asChild
                variant="ghost"
                size="lg"
                className="mt-2"
                onClick={() => setOpen(false)}
              >
                <Link href="/cart">View full cart</Link>
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
