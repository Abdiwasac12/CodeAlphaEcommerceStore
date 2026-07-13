import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { requireUser } from "@/lib/dal";
import { getUserOrders } from "@/lib/orders";
import { formatPrice, formatDate } from "@/lib/format";
import { statusVariant } from "@/lib/order-status";

export const metadata: Metadata = { title: "Order history" };

export default async function OrderHistoryPage() {
  const user = await requireUser();
  const orders = await getUserOrders(user.id);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-3">
        <Button asChild variant="ghost" size="icon-sm">
          <Link href="/account" aria-label="Back to account">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight">Order history</h1>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-xl border border-border py-16 text-center">
          <p className="text-sm text-muted-foreground">
            You haven&apos;t placed any orders yet.
          </p>
          <Button asChild variant="outline" className="mt-4">
            <Link href="/products">Browse products</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="rounded-xl border border-border">
              <div className="flex flex-wrap items-center justify-between gap-2 p-4">
                <div>
                  <Link
                    href={`/order/${order.reference}`}
                    className="text-sm font-medium hover:underline"
                  >
                    {order.reference}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={statusVariant(order.status)}>
                    {order.status}
                  </Badge>
                  <span className="text-sm font-semibold tabular-nums">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </div>
              <Separator />
              <div className="flex items-center gap-2 p-4">
                <div className="flex -space-x-3">
                  {order.items.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      className="relative size-12 overflow-hidden rounded-md border border-border bg-muted"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">
                  {order.items.reduce((n, i) => n + i.quantity, 0)} item
                  {order.items.reduce((n, i) => n + i.quantity, 0) === 1
                    ? ""
                    : "s"}
                </span>
                <Button asChild variant="outline" size="sm" className="ml-auto">
                  <Link href={`/order/${order.reference}`}>
                    {order.status === "PENDING" ? "View / edit" : "View"}
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
