"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import {
  CheckCircle2,
  MessageCircle,
  Loader2,
  Pencil,
  X,
  PackageCheck,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { OrderStatusTimeline } from "@/components/order/order-status-timeline";
import { formatPrice, formatDate } from "@/lib/format";
import { statusVariant } from "@/lib/order-status";
import { orderContactSchema } from "@/lib/validations";
import { updateOrderContact } from "@/app/actions/orders";

const formSchema = orderContactSchema.omit({ reference: true });
type FormValues = z.infer<typeof formSchema>;

export type OrderViewData = {
  reference: string;
  status: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  address: string;
  city: string;
  notes: string | null;
  subtotal: number;
  shipping: number;
  total: number;
  items: {
    id: string;
    name: string;
    image: string;
    price: number;
    quantity: number;
    size: number | null;
    color: string | null;
  }[];
};

export function OrderView({
  order,
  initialWhatsappUrl,
}: {
  order: OrderViewData;
  initialWhatsappUrl: string;
}) {
  const [contact, setContact] = useState({
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    address: order.address,
    city: order.city,
    notes: order.notes ?? "",
  });
  const [whatsappUrl, setWhatsappUrl] = useState(initialWhatsappUrl);
  const [editing, setEditing] = useState(false);

  const editable = order.status === "PENDING";
  const delivered = order.status === "DELIVERED";
  const cancelled = order.status === "CANCELLED";

  const HeaderIcon = delivered
    ? PackageCheck
    : cancelled
      ? XCircle
      : CheckCircle2;
  const heading = delivered
    ? "Your order was delivered"
    : cancelled
      ? "Order cancelled"
      : "Thank you for your order!";
  const subheading = delivered
    ? "Thanks for shopping with us — we hope you love it!"
    : cancelled
      ? "This order was cancelled. Message us on WhatsApp if you have any questions."
      : "We've received your order. Confirm the details with us on WhatsApp to arrange payment and delivery.";

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center text-center">
        <div
          className={
            "flex size-14 items-center justify-center rounded-full " +
            (cancelled
              ? "bg-destructive/10 text-destructive"
              : delivered
                ? "bg-primary text-primary-foreground"
                : "bg-muted")
          }
        >
          <HeaderIcon className="size-7" />
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">{heading}</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Order{" "}
          <span className="font-medium text-foreground">{order.reference}</span>{" "}
          — {subheading}
        </p>
        <Button asChild size="lg" className="mt-6">
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            <MessageCircle className="size-4" /> Continue on WhatsApp
          </a>
        </Button>
      </div>

      {/* Live fulfilment progress */}
      <div className="mt-8">
        <OrderStatusTimeline status={order.status} />
      </div>

      <div className="mt-8 rounded-xl border border-border">
        <div className="flex items-center justify-between p-5">
          <div>
            <p className="text-sm font-medium">Order {order.reference}</p>
            <p className="text-xs text-muted-foreground">
              {formatDate(order.createdAt)}
            </p>
          </div>
          <Badge variant={statusVariant(order.status)}>{order.status}</Badge>
        </div>
        <Separator />
        <ul className="divide-y divide-border">
          {order.items.map((item) => (
            <li key={item.id} className="flex gap-4 p-5">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col justify-center">
                <p className="text-sm font-medium">{item.name}</p>
                <p className="text-xs text-muted-foreground">
                  {[item.color, item.size ? `EU ${item.size}` : null]
                    .filter(Boolean)
                    .join(" · ")}{" "}
                  · Qty {item.quantity}
                </p>
              </div>
              <span className="self-center text-sm font-medium tabular-nums">
                {formatPrice(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <Separator />
        <div className="space-y-2 p-5 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="tabular-nums">{formatPrice(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Shipping</span>
            <span className="tabular-nums">
              {order.shipping === 0 ? "Free" : formatPrice(order.shipping)}
            </span>
          </div>
          <Separator className="my-2" />
          <div className="flex justify-between text-base font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{formatPrice(order.total)}</span>
          </div>
        </div>
        <Separator />

        {/* Delivery details — editable while the order is still pending */}
        <div className="p-5 text-sm">
          <div className="flex items-center justify-between">
            <p className="font-medium">Delivery details</p>
            {editable && !editing && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditing(true)}
              >
                <Pencil className="size-3.5" /> Edit
              </Button>
            )}
          </div>

          {editing ? (
            <EditForm
              reference={order.reference}
              initial={contact}
              onCancel={() => setEditing(false)}
              onSaved={(next, url) => {
                setContact({ ...next, notes: next.notes ?? "" });
                setWhatsappUrl(url);
                setEditing(false);
              }}
            />
          ) : (
            <div className="mt-2 space-y-3">
              <p className="text-muted-foreground">
                {contact.customerName}
                <br />
                {contact.customerPhone}
                <br />
                {contact.address}, {contact.city}
                {contact.notes ? (
                  <>
                    <br />
                    <span className="italic">“{contact.notes}”</span>
                  </>
                ) : null}
              </p>
              {editable && (
                <p className="text-xs text-muted-foreground">
                  Need to fix your name, number or address? Use{" "}
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="font-medium text-foreground underline underline-offset-2"
                  >
                    Edit
                  </button>{" "}
                  before confirming on WhatsApp.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 text-center">
        <Button asChild variant="ghost">
          <Link href="/products">Continue shopping</Link>
        </Button>
      </div>
    </div>
  );
}

function EditForm({
  reference,
  initial,
  onCancel,
  onSaved,
}: {
  reference: string;
  initial: FormValues;
  onCancel: () => void;
  onSaved: (next: FormValues, whatsappUrl: string) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema as never) as Resolver<FormValues>,
    defaultValues: initial,
  });

  async function onSubmit(values: FormValues) {
    const result = await updateOrderContact({ ...values, reference });
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success("Delivery details updated.");
    onSaved(values, result.whatsappUrl);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-3 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label className="mb-1.5">Full name</Label>
          <Input {...register("customerName")} />
          {errors.customerName && (
            <p className="mt-1 text-xs text-destructive">
              {errors.customerName.message}
            </p>
          )}
        </div>
        <div>
          <Label className="mb-1.5">Phone</Label>
          <Input {...register("customerPhone")} />
          {errors.customerPhone && (
            <p className="mt-1 text-xs text-destructive">
              {errors.customerPhone.message}
            </p>
          )}
        </div>
        <div>
          <Label className="mb-1.5">City</Label>
          <Input {...register("city")} />
          {errors.city && (
            <p className="mt-1 text-xs text-destructive">
              {errors.city.message}
            </p>
          )}
        </div>
        <div className="sm:col-span-2">
          <Label className="mb-1.5">Street address</Label>
          <Input {...register("address")} />
          {errors.address && (
            <p className="mt-1 text-xs text-destructive">
              {errors.address.message}
            </p>
          )}
        </div>
        <div className="sm:col-span-2">
          <Label className="mb-1.5">Order notes (optional)</Label>
          <Textarea rows={2} {...register("notes")} />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          <X className="size-4" /> Cancel
        </Button>
        <Button type="submit" size="sm" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          Save details
        </Button>
      </div>
    </form>
  );
}
