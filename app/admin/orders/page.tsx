import { Suspense } from "react";
import Link from "next/link";
import { Eye, Receipt, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OrderStatusFilter } from "@/components/admin/order-status-filter";
import { getAdminOrders } from "@/lib/admin";
import { formatPrice, formatDate } from "@/lib/format";
import { statusVariant } from "@/lib/order-status";

export const metadata = { title: "Orders" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "ALL";
  const orders = await getAdminOrders(status);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold">Orders</h2>
        <p className="text-sm text-muted-foreground">
          {orders.length} order{orders.length === 1 ? "" : "s"}
          {status !== "ALL" ? ` · ${status.toLowerCase()}` : ""}
        </p>
      </div>

      <Suspense>
        <OrderStatusFilter />
      </Suspense>

      {orders.length === 0 ? (
        <div className="rounded-xl border border-border py-16 text-center">
          <Receipt className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">No orders found.</p>
        </div>
      ) : (
        <>
          {/* Mobile: cards */}
          <div className="space-y-3 lg:hidden">
            {orders.map((order) => {
              const count = order.items.reduce((n, i) => n + i.quantity, 0);
              return (
                <Link
                  key={order.id}
                  href={`/admin/orders/${order.reference}`}
                  className="flex items-center gap-3 rounded-xl border border-border p-4 transition-colors active:bg-muted/60"
                >
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
                    <Receipt className="size-5 text-muted-foreground" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium">{order.reference}</p>
                      <Badge variant={statusVariant(order.status)}>
                        {order.status}
                      </Badge>
                    </div>
                    <p className="truncate text-sm text-muted-foreground">
                      {order.customerName}
                    </p>
                    <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {formatDate(order.createdAt)} · {count} item
                        {count === 1 ? "" : "s"}
                      </span>
                      <span className="font-semibold tabular-nums text-foreground">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </Link>
              );
            })}
          </div>

          {/* Desktop: table */}
          <div className="hidden overflow-hidden rounded-xl border border-border lg:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-center">Items</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((order) => {
                  const count = order.items.reduce((n, i) => n + i.quantity, 0);
                  const href = `/admin/orders/${order.reference}`;
                  return (
                    <tr
                      key={order.id}
                      className="group transition-colors hover:bg-muted/40"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted">
                            <Receipt className="size-4 text-muted-foreground" />
                          </div>
                          <Link
                            href={href}
                            className="font-medium hover:underline"
                          >
                            {order.reference}
                          </Link>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="truncate font-medium">
                          {order.customerName}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {order.customerPhone}
                        </p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-center tabular-nums">
                        {count}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums">
                        {formatPrice(order.total)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={statusVariant(order.status)}>
                          {order.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          asChild
                          variant="outline"
                          size="icon-sm"
                          className="opacity-70 transition-opacity group-hover:opacity-100"
                        >
                          <Link href={href} aria-label={`View order ${order.reference}`}>
                            <Eye className="size-4" />
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
