import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { AdminOrderStatus } from "@/components/admin/admin-order-status";
import { AdminOrderEdit } from "@/components/admin/admin-order-edit";
import { getAdminOrderByReference } from "@/lib/admin";
import { formatPrice, formatDate } from "@/lib/format";

export const metadata = { title: "Order" };

type Params = Promise<{ reference: string }>;

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Params;
}) {
  const { reference } = await params;
  const order = await getAdminOrderByReference(reference);
  if (!order) notFound();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon-sm">
            <Link href="/admin/orders" aria-label="Back to orders">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div>
            <h2 className="text-base font-semibold">{order.reference}</h2>
            <p className="text-xs text-muted-foreground">
              {formatDate(order.createdAt)}
            </p>
          </div>
        </div>
      </div>

      {/* Fulfilment — one-click status control */}
      <AdminOrderStatus reference={order.reference} status={order.status} />

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        {/* Items + totals */}
        <div className="rounded-xl border border-border">
          <ul className="divide-y divide-border">
            {order.items.map((item) => (
              <li key={item.id} className="flex gap-4 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt=""
                  className="size-14 shrink-0 rounded-md border border-border object-cover"
                />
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
          <div className="space-y-2 p-4 text-sm">
            <Row label="Subtotal" value={formatPrice(order.subtotal)} />
            <Row
              label="Shipping"
              value={order.shipping === 0 ? "Free" : formatPrice(order.shipping)}
            />
            <Separator className="my-2" />
            <div className="flex justify-between text-base font-semibold">
              <span>Total</span>
              <span className="tabular-nums">{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Customer + management (edit / status / delete) */}
        <div className="h-fit">
          <AdminOrderEdit
            order={{
              reference: order.reference,
              status: order.status,
              customerName: order.customerName,
              customerEmail: order.customerEmail,
              customerPhone: order.customerPhone,
              address: order.address,
              city: order.city,
              notes: order.notes,
              isRegistered: Boolean(order.user),
            }}
          />
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
