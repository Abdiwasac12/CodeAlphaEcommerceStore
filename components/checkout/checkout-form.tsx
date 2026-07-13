"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, MessageCircle, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { checkoutSchema } from "@/lib/validations";
import { useCartStore, selectSubtotal } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { STORE } from "@/lib/constants";
import { createOrder } from "@/app/actions/orders";

const formSchema = checkoutSchema.omit({ items: true });
type FormValues = z.infer<typeof formSchema>;

export type CheckoutUser = {
  name: string;
  email: string;
  phone: string | null;
};

export function CheckoutForm({ user }: { user: CheckoutUser }) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore(selectSubtotal);
  const clear = useCartStore((s) => s.clear);

  useEffect(() => setMounted(true), []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    // Cast bridges a types skew between the resolver's bundled Zod 4 types
    // and the installed zod version; runtime validation is unaffected.
    resolver: zodResolver(formSchema as never) as Resolver<FormValues>,
    defaultValues: {
      customerName: user.name,
      customerEmail: user.email,
      customerPhone: user.phone ?? "",
      address: "",
      city: "",
      notes: "",
    },
  });

  const shipping =
    subtotal >= STORE.freeShippingThreshold ? 0 : STORE.shippingFlat;
  const total = subtotal + shipping;

  async function onSubmit(values: FormValues) {
    const result = await createOrder({
      ...values,
      items: items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        size: i.size,
        color: i.color,
      })),
    });

    if (!result.ok) {
      // Session expired / not signed in — send them to sign in and back.
      if (result.requiresAuth) {
        toast.error(result.error);
        router.push("/login?redirect=/checkout");
        return;
      }
      toast.error(result.error);
      return;
    }

    clear();
    // Open WhatsApp in a new tab within the user gesture to avoid popup blocking.
    window.open(result.whatsappUrl, "_blank", "noopener,noreferrer");
    router.push(`/order/${result.reference}`);
  }

  if (!mounted) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-sm text-muted-foreground">Loading checkout...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-4 px-4 py-24 text-center sm:px-6 lg:px-8">
        <h1 className="text-2xl font-semibold tracking-tight">
          Your cart is empty
        </h1>
        <p className="text-sm text-muted-foreground">
          Add a few items before checking out.
        </p>
        <Button asChild size="lg">
          <Link href="/products">Browse products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-2xl font-semibold tracking-tight">Checkout</h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-8 lg:grid-cols-[1fr_380px]"
      >
        {/* Details */}
        <div className="space-y-6">
          <section className="rounded-xl border border-border p-5">
            <h2 className="mb-4 text-base font-semibold">Contact details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Full name"
                error={errors.customerName?.message}
                className="sm:col-span-2"
              >
                <Input {...register("customerName")} placeholder="Jane Doe" />
              </Field>
              <Field label="Email" error={errors.customerEmail?.message}>
                <Input
                  type="email"
                  {...register("customerEmail")}
                  placeholder="jane@example.com"
                />
              </Field>
              <Field label="Phone" error={errors.customerPhone?.message}>
                <Input
                  {...register("customerPhone")}
                  placeholder="+252 61 234 5678"
                />
              </Field>
            </div>
          </section>

          <section className="rounded-xl border border-border p-5">
            <h2 className="mb-4 text-base font-semibold">Delivery address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Street address"
                error={errors.address?.message}
                className="sm:col-span-2"
              >
                <Input
                  {...register("address")}
                  placeholder="123 Market Street"
                />
              </Field>
              <Field label="City" error={errors.city?.message}>
                <Input {...register("city")} placeholder="Mogadishu" />
              </Field>
              <Field
                label="Order notes (optional)"
                error={errors.notes?.message}
                className="sm:col-span-2"
              >
                <Textarea
                  {...register("notes")}
                  placeholder="Any delivery instructions?"
                  rows={3}
                />
              </Field>
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="h-fit rounded-xl border border-border p-5 lg:sticky lg:top-24">
          <h2 className="text-base font-semibold">Your order</h2>
          <Separator className="my-4" />
          <ul className="space-y-3">
            {items.map((item, i) => (
              <li key={i} className="flex gap-3">
                <div className="relative size-14 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                    {item.quantity}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-center">
                  <p className="line-clamp-1 text-sm font-medium">
                    {item.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {[item.color, item.size ? `EU ${item.size}` : null]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <span className="self-center text-sm font-medium tabular-nums">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <Separator className="my-4" />
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="tabular-nums">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span className="tabular-nums">
                {shipping === 0 ? "Free" : formatPrice(shipping)}
              </span>
            </div>
          </div>
          <Separator className="my-4" />
          <div className="flex justify-between text-base font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{formatPrice(total)}</span>
          </div>

          <Button
            type="submit"
            size="lg"
            className="mt-5 w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Placing order...
              </>
            ) : (
              <>
                <MessageCircle className="size-4" /> Place order via WhatsApp
              </>
            )}
          </Button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <Lock className="size-3" />
            You&apos;ll confirm your order in a WhatsApp chat.
          </p>
        </aside>
      </form>
    </div>
  );
}

function Field({
  label,
  error,
  children,
  className,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <Label className="mb-1.5">{label}</Label>
      {children}
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
